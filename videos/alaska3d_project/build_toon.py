import bpy, json, math, random, os
from mathutils import Vector, Euler
D = os.path.dirname(os.path.abspath(__file__))
random.seed(7)
FPS = 24
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
TM = json.load(open(os.path.join(D, 'timing.json')))
SEGS = TM['segs']
def F(t): return int(round(t * FPS))
# shot boundaries (frames)
SHOT = {}
for i, s in enumerate(SEGS):
    a = 0 if i == 0 else F(s['t0'] - .12)
    b = F(SEGS[i + 1]['t0'] - .12) if i < len(SEGS) - 1 else F(TM['dur'])
    SHOT[s['id']] = (a, b)
def WT(sid, word):  # frame of a word in a segment
    s = [x for x in SEGS if x['id'] == sid][0]
    for w in s['words']:
        if w['w'].upper().strip('.,?!"').startswith(word.upper()): return F(w['t'])
    return F(s['t0'])
END = F(TM['dur'])
sc.frame_start, sc.frame_end = 0, END - 1
sc.render.fps = FPS
prefs = bpy.context.preferences.edit
def key(obj, path, f, val=None, interp='BEZIER', index=-1):
    prefs.keyframe_new_interpolation_type = interp
    if val is not None:
        cur = obj.path_resolve(path)
        if hasattr(cur, '__len__') and not isinstance(val, (int, float, bool)):
            for i, v in enumerate(val): cur[i] = v
        else:
            # set attribute
            if '.' in path or '[' in path:
                exec(f"obj.{path} = val") if not path.startswith('[') else None
            else: setattr(obj, path, val)
    obj.keyframe_insert(data_path=path, frame=f, index=index)
def vis(obj, f, show):
    for o in [obj] + list(obj.children_recursive):
        o.hide_render = not show; o.hide_viewport = not show
        prefs.keyframe_new_interpolation_type = 'CONSTANT'
        o.keyframe_insert('hide_render', frame=f); o.keyframe_insert('hide_viewport', frame=f)

# ---------------- materials ----------------
MATS = {}
def mat(name, col, rough=.5, metal=0., emit=0., coat=0., tex=None, alpha=False):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough if metal > .5 else max(rough, .75)
    b.inputs['Metallic'].default_value = metal
    try: b.inputs['Specular IOR Level'].default_value = .2 if metal < .5 else .5
    except Exception: pass
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if tex:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(D, tex))
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
        if alpha: nt.links.new(im.outputs['Alpha'], b.inputs['Alpha'])
    MATS[name] = m; return m
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def M(h, rough=.5, **k): return mat(h + str(rough) + str(k.get('metal', 0)) + str(k.get('emit', 0)), hexc(h), rough, **k)
def bump_mat(name, h, kind='noise', scale=8, strength=.3, rough=.6, col2=None, metal=0.):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*hexc(h), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tx = nt.nodes.new({'noise': 'ShaderNodeTexNoise', 'voronoi': 'ShaderNodeTexVoronoi', 'wave': 'ShaderNodeTexWave', 'checker': 'ShaderNodeTexChecker'}[kind])
    tx.inputs['Scale'].default_value = scale
    if kind == 'checker':
        tx.inputs['Color1'].default_value = (*hexc(h), 1); tx.inputs['Color2'].default_value = (*hexc(col2), 1)
        nt.links.new(tx.outputs['Color'], b.inputs['Base Color']); return m
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength
    out = tx.outputs['Distance'] if kind == 'voronoi' else tx.outputs['Fac']
    nt.links.new(out, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    if col2:
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mx.inputs[6].default_value = (*hexc(h), 1); mx.inputs[7].default_value = (*hexc(col2), 1)
        nt.links.new(out, mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m

# ---------------- primitives ----------------
COL = bpy.data.collections.new('World3D'); sc.collection.children.link(COL)
def link(o):
    for c in o.users_collection: c.objects.unlink(o)
    COL.objects.link(o); return o
def obj_from_op(op, m=None, smooth=True, **kw):
    op(**kw); o = bpy.context.active_object; link(o)
    if m: o.data.materials.append(m)
    if smooth and o.type == 'MESH': o.data.shade_smooth()
    return o
def sphere(r, loc, m, scale=(1, 1, 1), seg=48, parent=None):
    o = obj_from_op(bpy.ops.mesh.primitive_uv_sphere_add, m, radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o.scale = scale; o.parent = parent; return o
def cyl(r, d, loc, m, rot=(0, 0, 0), verts=32, parent=None, smooth=True):
    o = obj_from_op(bpy.ops.mesh.primitive_cylinder_add, m, smooth=False, radius=r, depth=d, location=loc, rotation=rot, vertices=verts)
    if smooth:
        o.data.shade_smooth()
        try: o.data.shade_smooth_by_angle(angle=math.radians(40))
        except Exception: pass
    o.parent = parent; return o
def cone(r1, r2, d, loc, m, verts=24, parent=None, rot=(0, 0, 0)):
    o = obj_from_op(bpy.ops.mesh.primitive_cone_add, m, smooth=False, radius1=r1, radius2=r2, depth=d, location=loc, vertices=verts, rotation=rot)
    o.parent = parent; return o
def box(size, loc, m, bevel=0., rot=(0, 0, 0), parent=None, segs=4):
    o = obj_from_op(bpy.ops.mesh.primitive_cube_add, m, smooth=False, size=1, location=loc, rotation=rot)
    o.scale = size
    if bevel:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'NONE'
        o.data.shade_smooth()
        try: o.data.shade_smooth_by_angle(angle=math.radians(35))
        except Exception: pass
    o.parent = parent; return o
def torus(R, r, loc, m, rot=(0, 0, 0), parent=None):
    o = obj_from_op(bpy.ops.mesh.primitive_torus_add, m, major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48, minor_segments=16)
    o.parent = parent; return o
def empty(loc=(0, 0, 0), parent=None, name='E'):
    o = bpy.data.objects.new(name, None); COL.objects.link(o); o.location = loc; o.parent = parent; return o
FONT = bpy.data.fonts.load(os.path.join(D, 'lilita.ttf'))
FONTM = bpy.data.fonts.load(os.path.join(D, 'mont900.ttf'))
def text(s, loc, size, m, extrude=.02, rot=(math.pi / 2, 0, 0), parent=None, font=None, bevel=.004):
    cu = bpy.data.curves.new('T', 'FONT'); cu.body = s; cu.font = font or FONT; cu.size = size; cu.extrude = extrude
    cu.bevel_depth = bevel; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    o = bpy.data.objects.new('T', cu); COL.objects.link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(m); o.parent = parent; return o
def tube(points, r, m, parent=None, closed=False):
    cu = bpy.data.curves.new('C', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for p, c in zip(sp.bezier_points, points):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new('C', cu); COL.objects.link(o); o.data.materials.append(m); o.parent = parent; return o
def shape2d(points, m, extrude=.02, bevel=0., parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    cu = bpy.data.curves.new('S', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = extrude; cu.bevel_depth = bevel
    sp = cu.splines.new('POLY'); sp.points.add(len(points) - 1)
    for p, (x, y) in zip(sp.points, points): p.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    o = bpy.data.objects.new('S', cu); COL.objects.link(o); o.data.materials.append(m); o.parent = parent; o.location = loc; o.rotation_euler = rot; return o
def plane(size, loc, m, rot=(0, 0, 0), parent=None):
    o = obj_from_op(bpy.ops.mesh.primitive_plane_add, m, smooth=False, size=1, location=loc, rotation=rot); o.scale = (*size, 1); o.parent = parent; return o
def area(loc, target, energy, size, col=(1, 1, 1)):
    l = bpy.data.lights.new('A', 'AREA'); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new('A', l); COL.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def point(loc, energy, col=(1, 1, 1), r=.1):
    l = bpy.data.lights.new('P', 'POINT'); l.energy = energy; l.color = col; l.shadow_soft_size = r
    o = bpy.data.objects.new('P', l); COL.objects.link(o); o.location = loc; return o

# ---------------- character ----------------
SKIN = mat('skin', (.93, .9, .85), .45, coat=.15)
BLACK = mat('black', (.012, .012, .012), .25)
WHITE_E = mat('whiteE', (1, 1, 1), .3, emit=2.)
DARK = mat('dark', (.03, .03, .03), .6)
MOUTHR = mat('mouthr', (.18, .02, .02), .5)
TONGUE = mat('tongue', (.8, .25, .25), .5)
TEETH = mat('teeth', (.95, .95, .92), .3)
GOLD = mat('gold', (1., .7, .2), .22, metal=1.)
BROWN = mat('brownS', (.18, .09, .04), .7)
R = .55
def on_head(head, x, z, parent):
    """pivot empty on head surface at (x,z) facing outward"""
    y = -math.sqrt(max(R * R - x * x - z * z, .001))
    n = Vector((x, y, z)).normalized()
    pv = empty(n * (R + .004), parent, 'pv')
    yaw = math.atan2(n.x, -n.y); pitch = math.atan2(n.z, math.sqrt(n.x ** 2 + n.y ** 2))
    pv.rotation_euler = (-pitch, 0, yaw); return pv
def arc_pts(w, h, n=9, z0=0):
    return [((-w / 2 + w * i / (n - 1)), 0, z0 + h * (1 - ((i / (n - 1)) * 2 - 1) ** 2)) for i in range(n)]
def make_char(name, loc, body='#3a6fb0', hat=None, stache=False, tsar=False, shirt=False, miner=False, scale=1., rotz=0.):
    root = empty(loc, None, name); root.scale = (scale,) * 3; root.rotation_euler = (0, 0, rotz)
    c = {'root': root}
    bm = mat('body' + body, hexc(body), .55, coat=.1)
    # legs + shoes
    for sx in (-1, 1):
        cyl(.035, .52, (sx * .13, 0, .27), DARK, parent=root)
        sphere(.09, (sx * .15, -.05, .04), DARK, scale=(1, 1.5, .55), parent=root)
    c['body'] = b = box((.66, .46, .78), (0, 0, .9), bm, bevel=.2, parent=root, segs=6)
    if shirt:
        shape2d([(-.12, 0), (.12, 0), (0, -.32)], TEETH, .01, parent=root, loc=(0, -.235, 1.27), rot=(math.pi / 2, 0, 0))
        shape2d([(-.035, 0), (.035, 0), (.05, -.22), (0, -.3), (-.05, -.22)], mat('tie', (.6, .05, .04), .4), .012, parent=root, loc=(0, -.245, 1.25), rot=(math.pi / 2, 0, 0))
    if tsar:
        box((.09, .5, .9), (0, -.01, .95), mat('sash', (.6, .04, .04), .5), rot=(0, .75, 0), parent=root, bevel=.03)
        for sx in (-1, 1): sphere(.12, (sx * .33, 0, 1.24), GOLD, scale=(1, 1, .45), parent=root)
        for i in range(3): sphere(.03, (-.12, -.235, 1.15 - i * .14), GOLD, parent=root)
    if miner:
        box((.68, .48, .08), (0, 0, .78), mat('belt', (.8, .55, .1), .4), parent=root, bevel=.03)
    # arms (pivot at shoulder)
    for side, sx in (('L', -1), ('R', 1)):
        pv = empty((sx * .36, 0, 1.17), root, 'arm' + side)
        cyl(.032, .62, (0, 0, -.31), DARK, parent=pv)
        sphere(.075, (0, 0, -.64), SKIN, parent=pv)
        c['arm' + side] = pv
    # head
    hd = empty((0, 0, 1.72), root, 'head'); c['head'] = hd
    sphere(R, (0, 0, 0), SKIN, seg=64, parent=hd)
    face = empty((0, 0, 0), hd, 'face'); c['face'] = face
    # eyes open
    eo = empty((0, 0, 0), face, 'eyesO'); c['eyes_open'] = eo
    for sx in (-1, 1):
        pv = on_head(hd, sx * .17, .07, eo)
        sphere(.06, (0, 0, 0), BLACK, scale=(1, .45, 1.15), parent=pv)
        sphere(.017, (-.018, -.03, .03), WHITE_E, parent=pv)
    # eyes big (shock)
    eb = empty((0, 0, 0), face, 'eyesB'); c['eyes_big'] = eb
    for sx in (-1, 1):
        pv = on_head(hd, sx * .17, .08, eb)
        sphere(.11, (0, 0, 0), TEETH, scale=(1, .35, 1.1), parent=pv)
        sphere(.06, (0, -.03, 0), BLACK, scale=(1, .45, 1.1), parent=pv)
        sphere(.017, (-.02, -.06, .03), WHITE_E, parent=pv)
    # eyes closed (laugh) ^ ^
    ec = empty((0, 0, 0), face, 'eyesC'); c['eyes_closed'] = ec
    for sx in (-1, 1):
        pv = on_head(hd, sx * .17, .07, ec)
        tube([(-.07, -.005, -.02), (0, -.005, .045), (.07, -.005, -.02)], .016, BLACK, parent=pv)
    # eyes shut (facepalm / blink) - -
    es = empty((0, 0, 0), face, 'eyesS'); c['eyes_shut'] = es
    for sx in (-1, 1):
        pv = on_head(hd, sx * .17, .06, es)
        tube([(-.065, -.005, 0), (0, -.005, -.02), (.065, -.005, 0)], .014, BLACK, parent=pv)
    # brows: neutral, worried, angry
    for nm, ang, dz in (('neutral', 0, 0), ('worry', .35, .02), ('angry', -.4, -.01), ('up', 0, .06)):
        bw = empty((0, 0, 0), face, 'brow' + nm); c['brow_' + nm] = bw
        for sx in (-1, 1):
            pv = on_head(hd, sx * .18, .25 + dz, bw)
            br = empty((0, 0, 0), pv, 'b'); br.rotation_euler = (0, sx * ang, 0)
            tube([(-.075, -.004, 0), (0, -.004, .012), (.075, -.004, 0)], .016, BLACK, parent=br)
    # mustache
    mz = -.12 if stache else -.17
    if stache:
        for sx in (-1, 1):
            pv = on_head(hd, sx * .08, -.08, face)
            sphere(.1, (0, 0, 0), mat('stache', (.2, .09, .035), .7), scale=(1, .35, .42), parent=pv).rotation_euler = (0, -sx * .3, 0)
    # mouths
    mz = -.22 if stache else -.17
    ms = {}
    m = empty((0, 0, 0), face, 'm_smile'); pv = on_head(hd, 0, mz, m)
    tube([(x, -.004, -z * .9 + .02) for x, _, z in arc_pts(.2, .07)], .016, BLACK, parent=pv); ms['smile'] = m
    m = empty((0, 0, 0), face, 'm_sad'); pv = on_head(hd, 0, mz - .02, m)
    tube([(x, -.004, z) for x, _, z in arc_pts(.18, .06)], .016, BLACK, parent=pv); ms['sad'] = m
    m = empty((0, 0, 0), face, 'm_worry'); pv = on_head(hd, 0, mz, m)
    tube([(-.1 + i * .025, -.004, .012 * (1 if i % 2 else -1)) for i in range(9)], .013, BLACK, parent=pv); ms['worry'] = m
    m = empty((0, 0, 0), face, 'm_shock'); pv = on_head(hd, 0, mz - .02, m)
    sphere(.06, (0, 0, 0), MOUTHR, scale=(1, .35, 1.3), parent=pv); ms['shock'] = m
    m = empty((0, 0, 0), face, 'm_laugh'); pv = on_head(hd, 0, mz - .03, m)
    pts = [(math.cos(a) * .13, math.sin(a) * .13 * 1.1) for a in [math.pi + i * math.pi / 16 for i in range(17)]]
    shape2d(pts, MOUTHR, .012, parent=pv, rot=(math.pi / 2, 0, 0), loc=(0, -.003, .05))
    box((.2, .02, .035), (0, -.02, .035), TEETH, parent=pv, bevel=.008)
    sphere(.05, (0, -.012, -.06), TONGUE, scale=(1.2, .3, .6), parent=pv); ms['laugh'] = m
    m = empty((0, 0, 0), face, 'm_grit'); pv = on_head(hd, 0, mz - .02, m)
    box((.24, .03, .1), (0, 0, 0), TEETH, parent=pv, bevel=.02)
    box((.24, .035, .008), (0, -.003, 0), BLACK, parent=pv)
    for i in range(1, 4): box((.008, .035, .1), (-.12 + i * .06, -.003, 0), BLACK, parent=pv)
    ms['grit'] = m
    m = empty((0, 0, 0), face, 'm_line'); pv = on_head(hd, 0, mz, m)
    tube([(-.08, -.004, 0), (0, -.004, 0), (.08, -.004, 0)], .014, BLACK, parent=pv); ms['line'] = m
    c['mouths'] = ms
    # hats
    if hat == 'crown':
        h = empty((0, 0, .45), hd, 'crown')
        cyl(.34, .2, (0, 0, .05), GOLD, parent=h)
        for i in range(8):
            a = i / 8 * math.pi * 2
            cone(.07, 0, .2, (math.cos(a) * .3, math.sin(a) * .3, .24), GOLD, parent=h)
            sphere(.035, (math.cos(a) * .3, math.sin(a) * .3, .35), GOLD, parent=h)
        sphere(.05, (0, -.34, .06), mat('ruby', (.8, .02, .06), .1, coat=1), parent=h)
        for sx in (-1, 1): sphere(.035, (sx * .22, -.26, .06), mat('saph', (.03, .2, .8), .1, coat=1), parent=h)
        c['crown'] = h
    if hat == 'top':
        h = empty((0, 0, .45), hd, 'top'); hm = mat('hat', (.015, .015, .02), .35, coat=.3)
        cyl(.5, .04, (0, 0, 0), hm, parent=h); cyl(.3, .6, (0, 0, .3), hm, parent=h)
        cyl(.305, .09, (0, 0, .07), mat('band', (.45, .03, .03), .4), parent=h)
    if hat == 'helmet':
        h = empty((0, 0, .3), hd, 'helmet'); hm = mat('helm', (.95, .62, .06), .3, coat=.5)
        s = sphere(.6, (0, 0, 0), hm, scale=(1, 1, .75), parent=h)
        cyl(.68, .05, (0, 0, 0), hm, parent=h)
        cyl(.1, .08, (0, -.52, .22), GOLD, rot=(math.pi / 2, 0, 0), parent=h)
        sphere(.08, (0, -.56, .22), mat('lamp', (1, .95, .7), .2, emit=8), scale=(1, .5, 1), parent=h)
    return c
EYES = ['eyes_open', 'eyes_big', 'eyes_closed', 'eyes_shut']
BROWS = ['brow_neutral', 'brow_worry', 'brow_angry', 'brow_up']
EXPR = {  # mouth, eyes, brows
    'smile': ('smile', 'eyes_open', 'brow_neutral'), 'laugh': ('laugh', 'eyes_closed', 'brow_up'),
    'worry': ('worry', 'eyes_open', 'brow_worry'), 'shock': ('shock', 'eyes_big', 'brow_up'),
    'sad': ('sad', 'eyes_open', 'brow_worry'), 'grit': ('grit', 'eyes_open', 'brow_angry'),
    'facepalm': ('sad', 'eyes_shut', 'brow_worry'), 'neutral': ('line', 'eyes_open', 'brow_neutral')}
def expr(c, e, f):
    mo, ey, br = EXPR[e]
    for k, o in c['mouths'].items(): vis(o, f, k == mo)
    for k in EYES: vis(c[k], f, k == ey)
    for k in BROWS: vis(c[k], f, k == br)
def arm(c, side, f, rot, interp='BEZIER'):
    key(c['arm' + side], 'rotation_euler', f, rot, interp)
def hide_char(c, f, show):
    vis(c['root'], f, show)

# ---------------- world (keyed per shot) ----------------
W = bpy.data.worlds.new('W'); sc.world = W
try: W.use_nodes = True
except Exception: pass
BG = W.node_tree.nodes['Background']
def world(f, col, strength):
    BG.inputs[0].default_value = (*col, 1); BG.inputs[1].default_value = strength
    prefs.keyframe_new_interpolation_type = 'CONSTANT'
    BG.inputs[0].keyframe_insert('default_value', frame=f); BG.inputs[1].keyframe_insert('default_value', frame=f)

# ---------------- camera ----------------
cd = bpy.data.cameras.new('Cam'); cam = bpy.data.objects.new('Cam', cd); COL.objects.link(cam); sc.camera = cam
cd.lens = 38; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.2
def cam_key(f, loc, tgt, lens=38, interp='BEZIER', whip=0., fstop=None):
    cam.location = loc
    q = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    q.z += whip; cam.rotation_euler = q
    cd.lens = lens; cd.dof.focus_distance = (Vector(tgt) - Vector(loc)).length
    if fstop: cd.dof.aperture_fstop = fstop
    for p in ('location', 'rotation_euler'): key(cam, p, f, None, interp)
    prefs.keyframe_new_interpolation_type = interp
    cd.keyframe_insert('lens', frame=f); cd.dof.keyframe_insert('focus_distance', frame=f); cd.dof.keyframe_insert('aperture_fstop', frame=f)
def shot_cam(sid, a_loc, a_tgt, b_loc, b_tgt, lens_a=38, lens_b=38, fstop=2.2, mid=None):
    s, e = SHOT[sid]; W_ = .35
    first = s == 0
    if first: cam_key(s, a_loc, a_tgt, lens_a, fstop=fstop)
    else:
        cam_key(s, a_loc, a_tgt, lens_a, whip=-W_, fstop=fstop)
        cam_key(s + 4, a_loc, a_tgt, lens_a, fstop=fstop)
    if mid: cam_key(mid[0], mid[1], mid[2], mid[3], fstop=fstop)
    last = e == END
    cam_key(e - 4 if not last else e - 1, b_loc, b_tgt, lens_b, fstop=fstop)
    if not last: cam_key(e - 1, b_loc, b_tgt, lens_b, interp='CONSTANT', whip=W_, fstop=fstop)

# ---------------- reusable set pieces ----------------
SNOW = bump_mat('snow', '#f2f6fb', 'noise', 3, .25, .75, col2='#dde8f3')
def snow_ground(ox, tint='#f2f6fb'):
    bpy.ops.mesh.primitive_plane_add(size=50, location=(ox, 18, 0)); g = link(bpy.context.active_object)
    sub = g.modifiers.new('sub', 'SUBSURF'); sub.levels = sub.render_levels = 4; sub.subdivision_type = 'SIMPLE'
    t = bpy.data.textures.new('cl' + str(ox), 'CLOUDS'); t.noise_scale = 4
    d = g.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .5; d.mid_level = .6
    g.data.materials.append(SNOW); g.data.shade_smooth(); return g
def mountains(ox, y=38, tint='#c9d8e8'):
    mm = bump_mat('mount' + str(ox), tint, 'noise', 2, .6, .8, col2='#ffffff')
    for i in range(9):
        x = ox - 40 + i * 10 + random.uniform(-3, 3); h = random.uniform(9, 17)
        c = cone(random.uniform(6, 9), 0, h, (x, y + random.uniform(-4, 6), h / 2 - 1), mm, verts=7)
        c.rotation_euler = (0, 0, random.uniform(0, 3))
def pine(x, y, s=1., z0=0.):
    pm = mat('pine', (.04, .2, .1), .7); sm = SNOW
    cyl(.08 * s, .5 * s, (x, y, z0 + .25 * s), mat('trunk', (.2, .1, .04), .8))
    for k in range(3):
        cone((.6 - k * .14) * s, 0, (.9 - k * .1) * s, (x, y, z0 + (.6 + k * .45) * s), pm, verts=12)
        cone((.42 - k * .1) * s, 0, (.45) * s, (x, y, z0 + (.85 + k * .45) * s), sm, verts=12)
FLAKE = mat('flake', (1, 1, 1), .3, emit=.6)
def snowfall(ox, f0, f1, n=110, wind=0., center_y=2, spread=7):
    for i in range(n):
        x = ox + random.uniform(-spread, spread); y = center_y + random.uniform(-3, 6); z0 = random.uniform(3, 9)
        o = sphere(random.uniform(.015, .045), (x, y, z0), FLAKE, seg=8)
        sp = random.uniform(.8, 1.6); dur = (f1 - f0) / FPS
        key(o, 'location', f0, (x, y, z0), 'LINEAR')
        key(o, 'location', f1, (x + wind * dur * sp, y, z0 - sp * dur * 1.2), 'LINEAR')
def house_row(ox, y, n=10):
    cols = ['#e8a03a', '#d9583e', '#3f7fb3', '#e5c44a', '#8cbf6e', '#c44b5a', '#5aa0a8']
    win = mat('win', (1, .92, .7), .3, emit=1.2)
    for i in range(n):
        x = ox - n * .9 + i * 1.8; h = random.uniform(3.5, 5.5); c = cols[i % 7]
        bm = mat('house' + c, hexc(c), .7)
        box((1.76, 1.6, h), (x, y, h / 2), bm, bevel=.03)
        r = cyl(1.05, 1.6, (x, y, h + .3), mat('roof' + c, tuple(v * .45 for v in hexc(c)), .6), rot=(math.pi / 2, 0, 0), verts=3, smooth=False)
        r.rotation_euler = (math.pi / 2, 0, math.pi / 2); r.scale = (.6, 1, 1); r.rotation_euler = (0, math.pi / 2, math.pi / 2)
        r.rotation_euler = (math.pi / 2, math.pi / 2, 0)
        for rr in range(int(h // 1.1)):
            for k in (-1, 1): box((.36, .06, .55), (x + k * .4, y - .81, .9 + rr * 1.1), win, bevel=.02)
COBBLE = bump_mat('cobble', '#a59d92', 'voronoi', 9, .7, .8, col2='#d6d0c6')

# =====================================================================
# SET 0  HOOK : ocean + Alaska slab + price tag            (x = 0)
# =====================================================================
OX = 0
sea = bump_mat('sea', '#1f6fb0', 'wave', 3, .25, .08, col2='#3a9ad6')
plane((50, 50), (OX, 5, 0), sea)
AK = [(.18, .18), (.62, .08), (.70, .1), (.72, .6), (.8, .64), (.97, .8), (.94, .86), (.8, .76), (.7, .71), (.58, .67), (.47, .71), (.36, .79), (.25, .87), (.12, .93), (.0, .98), (.09, .88), (.22, .78), (.2, .7), (.1, .66), (.12, .56), (.05, .48), (.14, .4), (.09, .3)]
slab = shape2d([((a - .5) * 7, (.5 - b) * 5) for a, b in AK], SNOW, .3, .06, loc=(OX, 2, .25))
slabside = shape2d([((a - .5) * 7, (.5 - b) * 5) for a, b in AK], mat('ice', (.55, .72, .9), .2, coat=.6), .45, .02, loc=(OX, 2, -.05))
for i in range(14):
    a, b = random.uniform(.2, .6), random.uniform(.25, .6)
    pine(OX + (a - .5) * 7, 2 + (.5 - b) * 5, .4, .55)
# flag pole + price tag
cyl(.04, 3, (OX + 1.6, 1.0, 1.8), mat('pole', (.3, .3, .32), .3, metal=1))
tag = empty((OX + 1.6, .95, 3.1), None, 'tag')
TAGM = mat('tag', (1, .72, .08), .35, coat=.6)
shape2d([(-.9, .0), (-.6, .32), (.95, .32), (.95, -1.4), (-.6, -1.4), (-.9, -1.1)], TAGM, .05, .02, parent=tag, rot=(math.pi / 2, 0, 0), loc=(.9, 0, -.1))
text('2¢', (1.05, -.07, -.7), 1.05, mat('red', (.75, .05, .04), .35), .05, parent=tag)
text('PER ACRE', (1.05, -.07, -1.22), .27, mat('brownT', (.25, .12, .01), .5), .02, parent=tag)
tube([(0, 0, 0), (.15, 0, -.05), (.35, -.03, -.1)], .012, DARK, parent=tag)
s0, e0 = SHOT['hook']
key(tag, 'scale', 0, (0, 0, 0)); key(tag, 'scale', 8, (0, 0, 0))
key(tag, 'scale', 15, (1.15, 1.15, 1.15)); key(tag, 'scale', 20, (1, 1, 1))
for i, f in enumerate(range(20, e0 + 1, 12)): key(tag, 'rotation_euler', f, (0, (.08 if i % 2 else -.08), 0))
area((OX - 6, -6, 10), (OX, 1, 0), 2500, 8, (1, .97, .92))
area((OX + 8, -2, 5), (OX, 1, 1), 600, 5, (.8, .9, 1))
world(0, (.55, .75, .95), 1.0)
shot_cam('hook', (OX + .6, -7.5, 12.5), (OX + .6, 1.6, 0), (OX + 2.3, -4.2, 3.2), (OX + 2.2, .95, 2.3), 34, 40, fstop=5)

# =====================================================================
# SET 1  STREET (hook2 laughers at x=60, crowd at x=72)
# =====================================================================
OX = 60
plane((60, 40), (OX + 6, 10, 0), COBBLE)
house_row(OX + 6, 10, 14)
area((OX - 2, -6, 9), (OX, 2, 1), 2600, 8, (1, .93, .85))
area((OX + 10, -6, 9), (OX + 12, 2, 1), 2600, 8, (1, .93, .85))
area((OX + 6, 4, 6), (OX + 6, 10, 2), 900, 12, (1, .8, .6))
s, e = SHOT['hook2']
laughers = []
for i, (x, y, colr) in enumerate([(-1.5, .6, '#3b3b45'), (1.5, .6, '#4a5a3a'), (0, -.3, '#5a3a3a')]):
    c = make_char('L%d' % i, (OX + x, y, 0), colr, hat='top', shirt=True)
    laughers.append(c); expr(c, 'laugh', 0)
    for k, f in enumerate(range(s, e + 1, 3)):
        key(c['root'], 'location', f, (OX + x, y, .12 if (k + i) % 2 else 0))
        key(c['root'], 'rotation_euler', f, (0, .05 if (k + i) % 2 else -.05, 0))
    arm(c, 'L', s, (0, .5, 0)); arm(c, 'R', s, (-2.3, 0, -.4) if i == 2 else (0, -.4, 0))
    for k, f in enumerate(range(s, e + 1, 3)): arm(c, 'L', f, (0, .6 if k % 2 else .4, 0))
HA_M = mat('ha', (1, .75, .05), .3, coat=.8, emit=.15)
for j, (x, z, d) in enumerate([(-1.9, 3.3, 0), (1.9, 3.6, 6), (0, 4.2, 11), (2.2, 2.4, 16)]):
    t = text('HA!', (OX + x, .2, z), .75, HA_M, .1, bevel=.015)
    t.rotation_euler = (math.pi / 2, (-.2 if j % 2 else .2), 0)
    key(t, 'scale', 0, (0, 0, 0)); key(t, 'scale', s + d, (0, 0, 0)); key(t, 'scale', s + d + 4, (1.2, 1.2, 1.2)); key(t, 'scale', s + d + 7, (1, 1, 1))
shot_cam('hook2', (OX, -6.5, 2.4), (OX, .3, 2.2), (OX, -5.2, 2.2), (OX, .3, 2.3), 38, 42, fstop=2.4)
# crowd laughing at Seward (laugh shot)
s, e = SHOT['laugh']
crowd = []
for i, (x, y) in enumerate([(-2.4, 1.6), (-1.0, 2.2), (1.0, 2.2), (2.4, 1.6)]):
    c = make_char('C%d' % i, (OX + 12 + x, y, 0), ['#6a3a3a', '#3a5a6a', '#5a5a3a', '#4a3a6a'][i], hat='top' if i % 2 else None, shirt=True, rotz=(-.25 if x < 0 else .25))
    expr(c, 'laugh', 0); crowd.append(c)
    for k, f in enumerate(range(s, e + 1, 3)): key(c['root'], 'location', f, (OX + 12 + x, y, .1 if (k + i) % 2 else 0))
    arm(c, 'L' if x > 0 else 'R', s, (-1.4, 0, (.9 if x > 0 else -.9)))
sewB = make_char('SewB', (OX + 12, -.6, 0), '#23355e', hat='top', shirt=True)
expr(sewB, 'sad', 0)
for j, (x, z, d) in enumerate([(-2.2, 4.0, 2), (2.0, 4.4, 8), (0, 5.0, 14)]):
    t = text('HA HA', (OX + 12 + x, 2.5, z), .6, HA_M, .1, bevel=.015); t.rotation_euler = (math.pi / 2, (.18 if j % 2 else -.18), 0)
    key(t, 'scale', 0, (0, 0, 0)); key(t, 'scale', s + d, (0, 0, 0)); key(t, 'scale', s + d + 4, (1.2, 1.2, 1.2)); key(t, 'scale', s + d + 7, (1, 1, 1))
# sweat drop on Seward
sweat = sphere(.07, (OX + 12 + .55, -.95, 2.2), mat('sweat', (.5, .8, 1), .05, coat=1), scale=(1, 1, 1.4))
key(sweat, 'location', s, (OX + 12 + .55, -.95, 2.25)); key(sweat, 'location', e, (OX + 12 + .58, -.95, 1.95))
shot_cam('laugh', (OX + 12, -5.5, 2.0), (OX + 12, 0, 2.1), (OX + 12, -4.3, 2.1), (OX + 12, 0, 2.2), 36, 40, fstop=2.0)

# =====================================================================
# SET 2  PALACE (russia + end)                              (x = 120)
# =====================================================================
OX = 120
floor = bump_mat('wood', '#6e3f1f', 'wave', 4, .2, .35, col2='#8a5430')
plane((30, 30), (OX, 5, 0), floor)
wall = bump_mat('redwall', '#7a1414', 'wave', 12, .15, .6, col2='#5c0d0d')
plane((30, 12), (OX, 6, 6), wall, rot=(math.pi / 2, 0, 0))
box((2.8, .2, 3.8), (OX, 5.9, 4.2), GOLD, bevel=.05)
plane((2.4, 3.4), (OX, 5.78, 4.2), mat('winlight', (1, .93, .75), .5, emit=6), rot=(math.pi / 2, 0, 0))
box((.12, .1, 3.4), (OX, 5.75, 4.2), GOLD); box((2.4, .1, .12), (OX, 5.75, 4.5), GOLD)
CURT = bump_mat('curt', '#a81f1f', 'wave', 6, .6, .55, col2='#6e1010')
for sx in (-1, 1):
    c = cyl(.55, 6, (OX + sx * 1.9, 5.5, 3.5), CURT, verts=24); c.scale = (1, .45, 1)
area((OX, 4.8, 4.2), (OX, -2, 1.5), 1800, 3, (1, .85, .6))
area((OX - 5, -5, 7), (OX, 1, 1), 2200, 7, (1, .9, .8))
area((OX + 5, -3, 4), (OX, 1, 1.5), 500, 5, (.8, .85, 1))
# chandelier
torus(1.1, .05, (OX, 1.5, 6.6), GOLD)
for i in range(10):
    a = i / 10 * math.pi * 2; sphere(.1, (OX + math.cos(a) * 1.1, 1.5 + math.sin(a) * 1.1, 6.75), mat('bulb', (1, .9, .6), .2, emit=12))
point((OX, 1.5, 6.4), 300, (1, .85, .6), .5)
# carpet
cyl(3.2, .02, (OX, 1, .01), bump_mat('carpet', '#b5201e', 'noise', 30, .1, .9, col2='#8a1414'), verts=64).scale = (1.4, 1, 1)
torus(2.7, .05, (OX, 1, .02), GOLD).scale = (1.4, 1, .2)
# chest
ch = empty((OX + .95, .2, 0), None, 'chest'); ch.rotation_euler = (0, 0, -.25)
CHW = bump_mat('chestw', '#8a4f1e', 'wave', 5, .3, .5, col2='#6a3812')
box((1.5, 1.0, .85), (0, 0, .43), CHW, bevel=.05, parent=ch)
box((1.44, .94, .05), (0, 0, .84), mat('inside', (.02, .01, .005), .9), parent=ch)
for x in (-.5, .5): box((.12, 1.04, .88), (x, 0, .44), GOLD, bevel=.02, parent=ch)
sphere(.09, (0, -.52, .55), GOLD, parent=ch)
lid_p = empty((0, .5, .86), ch, 'lidp')
box((1.5, 1.0, .25), (0, -.5, .12), CHW, bevel=.06, parent=lid_p)
box((.12, 1.04, .27), (-.5, -.5, .12), GOLD, bevel=.02, parent=lid_p); box((.12, 1.04, .27), (.5, -.5, .12), GOLD, bevel=.02, parent=lid_p)
text('TREASURY', (0, -.52, .22), .14, mat('cream', (1, .9, .6), .4), .01, parent=ch)
s, e = SHOT['russia']
key(lid_p, 'rotation_euler', s, (0, 0, 0)); key(lid_p, 'rotation_euler', s + 24, (0, 0, 0)); key(lid_p, 'rotation_euler', s + 32, (-1.9, 0, 0)); key(lid_p, 'rotation_euler', s + 35, (-1.75, 0, 0))
# moth
moth = empty((OX + .95, .2, .7), None, 'moth')
MW = mat('mothw', (.45, .42, .36), .8)
wl = sphere(.12, (-.1, 0, 0), MW, scale=(1, .15, .6), parent=moth); wr = sphere(.12, (.1, 0, 0), MW, scale=(1, .15, .6), parent=moth)
sphere(.03, (0, 0, 0), DARK, scale=(1, 1, 2.5), parent=moth)
for k, f in enumerate(range(s + 30, e + 1, 2)):
    u = (f - s - 30) / FPS
    key(moth, 'location', f, (OX + .95 + math.sin(u * 5) * .4 - u * .2, .1 - u * .3, .8 + u * 1.0))
    key(wl, 'rotation_euler', f, (0, .9 if k % 2 else -.3, 0)); key(wr, 'rotation_euler', f, (0, -.9 if k % 2 else .3, 0))
key(moth, 'scale', 0, (0, 0, 0), 'CONSTANT'); key(moth, 'scale', s + 30, (1, 1, 1), 'CONSTANT')
tsarA = make_char('TsarA', (OX - .75, .4, 0), '#2f5e3a', hat='crown', stache=True, tsar=True, rotz=.3)
expr(tsarA, 'neutral', 0); expr(tsarA, 'shock', s + 46); expr(tsarA, 'worry', s + 56)
arm(tsarA, 'R', s, (0, -.2, 0)); arm(tsarA, 'R', s + 10, (-1.2, 0, -.9)); arm(tsarA, 'L', s, (0, .2, 0))
tsweat = sphere(.06, (OX - .15, .0, 2.0), mat('sweat', (.5, .8, 1), .05, coat=1), scale=(1, 1, 1.4))
key(tsweat, 'scale', 0, (0, 0, 0), 'CONSTANT'); key(tsweat, 'scale', s + 50, (1, 1, 1.4), 'CONSTANT')
key(tsweat, 'location', s + 50, (OX - .2, .05, 2.1)); key(tsweat, 'location', e, (OX - .17, .05, 1.85))
shot_cam('russia', (OX + .1, -7.2, 2.4), (OX + .1, .3, 1.3), (OX + .15, -6.2, 2.1), (OX + .15, .3, 1.35), 34, 36, fstop=2.8)
# END shot: tsar facepalm, chest/moth hidden
s, e = SHOT['end']
key(tsweat, 'scale', s, (0, 0, 0), 'CONSTANT')
vis(ch, 0, True); vis(moth, 0, True); vis(ch, s, False); vis(moth, s, False)
key(tsarA['root'], 'location', s - 1, (OX - .75, .4, 0), 'CONSTANT'); key(tsarA['root'], 'location', s, (OX, .3, 0), 'CONSTANT')
key(tsarA['root'], 'rotation_euler', s - 1, (0, 0, .3), 'CONSTANT'); key(tsarA['root'], 'rotation_euler', s, (0, 0, 0), 'CONSTANT')
expr(tsarA, 'facepalm', s)
arm(tsarA, 'R', s - 1, (-1.2, 0, -.9), 'CONSTANT'); arm(tsarA, 'R', s, (0, -.3, 0))
FP = Vector((.12, -.56, 1.62)) - Vector((.36, 0, 1.17)); arm(tsarA, 'R', s + 7, tuple(FP.normalized().to_track_quat('-Z', 'Y').to_euler()))
key(tsarA['head'], 'rotation_euler', s, (0, 0, 0)); key(tsarA['head'], 'rotation_euler', s + 8, (.25, 0, 0))
for k, f in enumerate(range(s + 8, e + 1, 5)): key(tsarA['head'], 'rotation_euler', f, (.25, 0, .12 if k % 2 else -.12))
shot_cam('end', (OX, -4.6, 2.3), (OX, .3, 1.9), (OX, -3.0, 2.1), (OX, .3, 2.0), 38, 44, fstop=1.8)

# =====================================================================
# SET 3  SNOW (russia2)                                      (x = 180)
# =====================================================================
OX = 180
snow_ground(OX); mountains(OX)
for i in range(10): pine(OX + random.choice([-1, 1]) * random.uniform(3, 9), random.uniform(4, 14), random.uniform(.8, 1.4))
area((OX - 5, -6, 9), (OX, 1, 0), 2600, 9, (.9, .95, 1))
area((OX + 6, -2, 4), (OX, 1, 1), 500, 6, (.8, .9, 1))
s, e = SHOT['russia2']
world(s, (.65, .78, .92), 1.1)
snowfall(OX, s, e, 160, wind=1.5, center_y=0)
# sign
cyl(.07, 2.4, (OX + 1.6, .8, 1.2), mat('post', (.3, .18, .08), .8), verts=12)
sgn = box((1.8, .12, .6), (OX + 1.6, .72, 2.2), mat('signw', (.5, .3, .14), .7), bevel=.04); sgn.rotation_euler = (0, .06, 0)
text('ALASKA', (OX + 1.6, .64, 2.2), .36, mat('cream', (1, .9, .6), .4), .02).rotation_euler = (math.pi / 2, .06, 0)
box((1.8, .18, .08), (OX + 1.6, .72, 2.52), SNOW, bevel=.04).rotation_euler = (0, .06, 0)
tsarB = make_char('TsarB', (OX - .8, .2, 0), '#2f5e3a', hat='crown', stache=True, tsar=True, rotz=.2)
expr(tsarB, 'grit', 0); arm(tsarB, 'L', s, (0, .1, 0)); arm(tsarB, 'R', s, (0, -1.5, 0))
for k, f in enumerate(range(s, e + 1)): key(tsarB['root'], 'location', f, (OX - .8 + (.025 if k % 2 else -.025), .2, 0))
for k, f in enumerate(range(s, e + 1, 6)): arm(tsarB, 'R', f, (0, -1.5 + (.15 if k % 2 else 0), 0))
shot_cam('russia2', (OX + .4, -5.8, 2.3), (OX + .3, .5, 1.7), (OX + .3, -4.5, 2.1), (OX + .3, .5, 1.7), 34, 38, fstop=2.4)

# =====================================================================
# SET 4  DEAL ROOM                                           (x = 240)
# =====================================================================
OX = 240
plane((30, 20), (OX, 4, 0), bump_mat('floorc', '#f2d6cc', 'checker', 6, col2='#d9897a'))
plane((30, 12), (OX, 4, 6), bump_mat('greenwall', '#8fc088', 'wave', 14, .1, .7, col2='#a8d3a0'), rot=(math.pi / 2, 0, 0))
box((30, .3, 1.6), (OX, 3.9, .8), bump_mat('wains', '#7a4a26', 'wave', 6, .2, .4, col2='#5e3518'), bevel=.02)
box((2.2, .1, 2.6), (OX, 3.85, 4.2), mat('frame', (.3, .17, .07), .5), bevel=.05)
plane((1.9, 2.3), (OX, 3.79, 4.2), mat('canvas', (.85, .78, .6), .7), rot=(math.pi / 2, 0, 0))
text('1867', (OX, 3.77, 4.2), .55, mat('brownT', (.25, .12, .01), .5), .02)
PM = mat('pole', (.3, .3, .32), .3, metal=1)
for sx, kind in ((-1, 'us'), (1, 'ru')):
    x0 = OX + sx * 3.2; cyl(.04, 5.5, (x0, 3.5, 2.75), mat('fpole', (.35, .22, .1), .5), verts=12)
    fx = x0 - sx * .65
    if kind == 'us':
        for i in range(7): box((1.3, .03, .14), (fx, 3.5, 5.0 - i * .14), mat('us%d' % (i % 2), (.75, .05, .05) if i % 2 == 0 else (.95, .95, .95), .6))
        box((.55, .04, .56), (fx - .37, 3.48, 4.78), mat('usb', (.05, .1, .35), .6))
    else:
        for i, cc in enumerate([(.95, .95, .95), (.05, .2, .7), (.75, .05, .05)]): box((1.3, .03, .33), (fx, 3.5, 4.88 - i * .33), mat('ru%d' % i, cc, .6))
tsarC = make_char('TsarC', (OX - 1.15, 0, 0), '#2f5e3a', hat='crown', stache=True, tsar=True, rotz=-.25)
sewA = make_char('SewA', (OX + 1.15, 0, 0), '#23355e', hat='top', shirt=True, rotz=.25)
s, e = SHOT['deal']
expr(tsarC, 'smile', 0); expr(sewA, 'smile', 0)
arm(tsarC, 'R', s, (0, -.2, 0)); arm(sewA, 'L', s, (0, .2, 0))
arm(tsarC, 'R', s + 12, (-.5, 0, 0)); arm(sewA, 'L', s + 12, (-.5, 0, 0))
arm(tsarC, 'R', s + 13, (-.5, -1.25, .2)); arm(sewA, 'L', s + 13, (-.5, 1.25, -.2))
for k, f in enumerate(range(s + 16, s + 52, 4)):
    d = .2 if k % 2 else -.1
    arm(tsarC, 'R', f, (-.5 + d, -1.25, .2)); arm(sewA, 'L', f, (-.5 + d, 1.25, -.2))
box((5.5, 1.6, .14), (OX, -1.2, .72), bump_mat('table', '#9a6034', 'wave', 5, .2, .3, col2='#7a4420'), bevel=.05)
for sx in (-1, 1): box((.14, 1.3, .68), (OX + sx * 2.4, -1.2, .34), mat('tleg', (.3, .17, .07), .5))
area((OX - 4, -6, 7), (OX, 0, 1.5), 2400, 7, (1, .95, .88))
area((OX + 5, -4, 4), (OX, 0, 1.5), 700, 5, (.85, .9, 1))
area((OX, 2, 7), (OX, 3.5, 3), 600, 6, (1, .95, .85))
# check
chk = empty((OX, -2.5, 3), None, 'check')
plane((2.0, .873), (0, 0, 0), mat('checkt', (1, 1, 1), .4, tex='check.png'), rot=(math.pi / 2, 0, 0), parent=chk)
cf = WT('deal', 'ALASKA')
key(chk, 'location', 0, (OX, -2.5, -3), 'CONSTANT'); key(chk, 'location', cf, (OX, -2.0, -1.0))
key(chk, 'location', cf + 10, (OX, -2.4, 3.45)); key(chk, 'location', e, (OX, -2.5, 3.5))
key(chk, 'rotation_euler', cf, (-1.2, .3, .6)); key(chk, 'rotation_euler', cf + 10, (-.15, -.06, 0)); key(chk, 'rotation_euler', e, (-.12, -.03, 0))
shot_cam('deal', (OX, -6.8, 2.5), (OX, 0, 2.0), (OX, -7.2, 2.8), (OX, -1.5, 2.6), 34, 34, fstop=2.6,
         mid=(cf, (OX, -6.4, 2.6), (OX, -.5, 2.2), 36))

# =====================================================================
# SET 5  GOLD (dusk snow)                                    (x = 300)
# =====================================================================
OX = 300
snow_ground(OX); mountains(OX, tint='#d9b8b0')
for i in range(8): pine(OX + random.choice([-1, 1]) * random.uniform(3, 9), random.uniform(4, 14), random.uniform(.8, 1.4))
s, e = SHOT['gold']
world(s, (.95, .6, .4), 1.0)
area((OX - 6, -5, 7), (OX, 1, 0), 2200, 8, (1, .75, .55))
area((OX + 6, -3, 4), (OX, 1, 1), 500, 6, (.7, .75, 1))
snowfall(OX, s, e, 70, wind=.3, center_y=0)
gf = WT('gold', 'GOLD')
miner = make_char('Miner', (OX - .6, .3, 0), '#7a4a2a', hat='helmet', miner=True, rotz=-.35)
expr(miner, 'grit', 0); expr(miner, 'shock', gf)
pk = empty((0, 0, -.62), miner['armR'], 'pick')
cyl(.035, 1.3, (0, -.25, 0), mat('handle', (.4, .22, .08), .6), rot=(math.pi / 2, 0, 0), parent=pk)
cyl(.05, 1.0, (0, -.9, 0), mat('steel', (.6, .62, .66), .25, metal=1), rot=(0, math.pi / 2, 0), parent=pk).scale = (1, 1, 1)
arm(miner, 'L', s, (0, .3, 0))
for k, f in enumerate(range(s, gf - 2, 7)): arm(miner, 'R', f, (-2.6, 0, 0) if k % 2 == 0 else (-.5, 0, 0))
arm(miner, 'R', gf, (-1.0, -.4, 0))
key(miner['root'], 'location', gf, (OX - .6, .3, 0)); key(miner['root'], 'location', gf + 5, (OX - .75, .45, .15)); key(miner['root'], 'location', gf + 9, (OX - .75, .45, 0))
mound = sphere(.8, (OX + .95, -.2, -.25), SNOW, scale=(1.2, .9, .55))
nug = empty((OX + .95, -.25, .5), None, 'nug')
nm = bpy.data.meshes.new('n'); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=.55); n = link(bpy.context.active_object)
t = bpy.data.textures.new('nt', 'VORONOI'); t.noise_scale = .4
d = n.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .25; n.scale = (1.2, .9, .75); n.data.shade_smooth()
n.data.materials.append(mat('nugget', (1, .66, .12), .18, metal=1)); n.parent = nug; n.location = (0, 0, 0)
glow = point((OX + .95, -1.2, 1.3), 0, (1, .8, .3), .4)
key(glow.data, 'energy', 0, 0, 'CONSTANT'); key(glow.data, 'energy', gf - 3, 0); key(glow.data, 'energy', gf + 3, 900); key(glow.data, 'energy', e, 700)
key(nug, 'scale', 0, (0, 0, 0), 'CONSTANT'); key(nug, 'scale', gf - 4, (0, 0, 0)); key(nug, 'scale', gf + 3, (1.25, 1.25, 1.25)); key(nug, 'scale', gf + 7, (1, 1, 1))
key(nug, 'rotation_euler', gf, (0, 0, 0)); key(nug, 'rotation_euler', e, (0, 0, 1.2))
STAR = mat('star', (1, .95, .7), .2, emit=25)
for i in range(10):
    a = i / 10 * math.pi * 2; st = sphere(.04, (OX + .95 + math.cos(a) * 1.0, -.6, .6 + math.sin(a) * .7), STAR, seg=8)
    key(st, 'scale', 0, (0, 0, 0), 'CONSTANT')
    for k, f in enumerate(range(gf + i % 3, e + 1, 4)): key(st, 'scale', f, (1.5, 1.5, 1.5) if (k + i) % 2 else (.3, .3, .3))
shot_cam('gold', (OX + .15, -6.5, 2.2), (OX + .15, 0, 1.2), (OX + .4, -4.9, 1.7), (OX + .45, 0, 1.0), 34, 34, fstop=2.4)

# =====================================================================
# SET 6  OIL (dusk snow)                                     (x = 360)
# =====================================================================
OX = 360
snow_ground(OX); mountains(OX, tint='#d9b8b0')
s, e = SHOT['oil']
world(s, (.95, .55, .35), 1.0)
area((OX - 6, -5, 8), (OX, 1, 1), 2400, 8, (1, .75, .55))
area((OX + 6, -3, 4), (OX, 1, 1), 600, 6, (.7, .75, 1))
STEEL = mat('steelD', (.12, .12, .14), .35, metal=1)
dx, dy = OX + 1.0, 2.0
H = 6.5
for sx in (-1, 1):
    for sy in (-1, 1):
        p0 = Vector((dx + sx * 1.3, dy + sy * 1.3, 0)); p1 = Vector((dx + sx * .25, dy + sy * .25, H))
        mid = (p0 + p1) / 2; v = p1 - p0
        o = cyl(.07, v.length, mid, STEEL, verts=8); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
for lvl in range(1, 7):
    z = lvl * H / 7; w = 1.3 - (1.05) * z / H
    for (ax, ay, bx, by) in [(-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)]:
        p0 = Vector((dx + ax * w, dy + ay * w, z)); p1 = Vector((dx + bx * w, dy + by * w, z)); v = p1 - p0
        o = cyl(.04, v.length, (p0 + p1) / 2, STEEL, verts=6); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
box((3.2, 3.2, .25), (dx, dy, .12), mat('base', (.25, .25, .28), .5), bevel=.03)
OIL = mat('oil', (.005, .005, .006), .05, coat=1)
col = cone(.25, .7, 1, (dx, dy, H), OIL, verts=24)
key(col, 'scale', 0, (1, 1, 0.01), 'CONSTANT'); key(col, 'location', 0, (dx, dy, H), 'CONSTANT')
key(col, 'scale', s, (1, 1, .01)); key(col, 'location', s, (dx, dy, H))
key(col, 'scale', s + 8, (1, 1, 5)); key(col, 'location', s + 8, (dx, dy, H + 2.5))
for k, f in enumerate(range(s + 8, e + 1, 3)): key(col, 'scale', f, (1 + (.08 if k % 2 else 0), 1, 5 + (.3 if k % 2 else 0)))
for i in range(40):
    dr = sphere(random.uniform(.1, .22), (dx, dy, H), OIL, seg=12)
    f0 = s + 6 + int(random.uniform(0, (e - s - 10))); ang = random.uniform(0, math.pi * 2); spd = random.uniform(1.5, 3.5)
    tx, ty = dx + math.cos(ang) * spd, dy + math.sin(ang) * spd * .6
    key(dr, 'scale', 0, (0, 0, 0), 'CONSTANT'); key(dr, 'scale', f0, (1, 1, 1.3), 'CONSTANT')
    key(dr, 'location', f0, (dx, dy, H + 5)); key(dr, 'location', f0 + 8, ((dx + tx) / 2, (dy + ty) / 2, H + 6.5)); key(dr, 'location', f0 + 20, (tx, ty, H - 2))
bf = WT('oil', 'BILLIONS')
B = [(-2.6, -.6, 0, '#c0392b'), (-1.6, -.6, 0, '#2a6fb0'), (-2.1, -.4, 1.0, '#c0392b'), (-.8, -1.0, 0, '#2a6fb0'), (-3.4, -.3, 0, '#2a6fb0'), (-2.9, -.2, 1.0, '#2a6fb0'), (-2.5, -.2, 2.0, '#c0392b')]
for i, (x, y, z, cc) in enumerate(B):
    br = empty((OX + x, y, z), None, 'barrel')
    bm = mat('barrel' + cc, hexc(cc), .3, coat=.6)
    cyl(.42, .95, (0, 0, .475), bm, parent=br)
    for zz in (.22, .73): torus(.425, .025, (0, 0, zz), mat('ring' + cc, tuple(v * .5 for v in hexc(cc)), .4), parent=br)
    f0 = bf + i * 3
    key(br, 'location', 0, (OX + x, y, z + 6), 'CONSTANT'); key(br, 'location', f0, (OX + x, y, z + 6)); key(br, 'location', f0 + 5, (OX + x, y, z))
    key(br, 'scale', f0 + 5, (1.15, 1.15, .8)); key(br, 'scale', f0 + 8, (1, 1, 1))
shot_cam('oil', (OX + .3, -13, 3.5), (OX + .2, 1, 5.2), (OX - .3, -10.5, 2.4), (OX - .5, 0, 3.6), 28, 30, fstop=4)

# =====================================================================
# SET 7  NEWSPAPER                                           (x = 420)
# =====================================================================
OX = 420
s, e = SHOT['news']
world(s, (.03, .06, .14), 1.0)
RAY = mat('ray', (.25, .45, .9), .5, emit=.6)
rays = empty((OX, 6, 2), None, 'rays')
for i in range(12):
    a = i / 12 * math.pi * 2
    p = plane((18, 1.6), (math.cos(a) * 9, 0, math.sin(a) * 9), RAY, rot=(math.pi / 2, -a, 0), parent=rays); p.scale = (18, 1.4 + 0 * i, 1)
    p.data.vertices[0].co.y *= .05; p.data.vertices[2].co.y *= .05
key(rays, 'rotation_euler', s, (0, 0, 0), 'LINEAR'); key(rays, 'rotation_euler', e, (0, .6, 0), 'LINEAR')
np_ = empty((OX, 0, 2), None, 'paper')
plane((2.6, 3.5), (0, 0, 0), mat('paper', (1, 1, 1), .6, tex='newspaper.png', alpha=True), rot=(math.pi / 2, 0, 0), parent=np_)
key(np_, 'scale', s, (.02, .02, .02)); key(np_, 'scale', s + 14, (1, 1, 1))
key(np_, 'rotation_euler', s, (.6, -4 * math.pi, 0)); key(np_, 'rotation_euler', s + 14, (0, -.05, 0)); key(np_, 'rotation_euler', e, (.06, -.02, .05))
area((OX - 2, -5, 5), (OX, 0, 2), 900, 5)
area((OX + 3, -4, 1), (OX, 0, 2), 300, 4, (.8, .85, 1))
shot_cam('news', (OX, -6.0, 2), (OX, 0, 2), (OX, -5.0, 2), (OX, 0, 2), 40, 42, fstop=5.6)

# =====================================================================
# SET 8  MONEY                                               (x = 480)
# =====================================================================
OX = 480
s, e = SHOT['money']
world(s, (1, .55, .15), 1.2)
plane((60, 60), (OX, 8, 0), mat('goldfloor', (.9, .55, .12), .15, metal=.9))
plane((60, 30), (OX, 14, 10), mat('goldwall', (1, .6, .2), .5, emit=1.2), rot=(math.pi / 2, 0, 0))
COIN = mat('coin', (1, .72, .18), .2, metal=1)
cm = bpy.data.meshes.new('coin')
bpy.ops.mesh.primitive_cylinder_add(radius=.38, depth=.07, vertices=48); proto = bpy.context.active_object; link(proto)
bev = proto.modifiers.new('b', 'BEVEL'); bev.width = .015; bev.segments = 2
proto.data.materials.append(COIN); proto.location = (OX, 50, -5)
for i, (x, y, n) in enumerate([(-2.6, 1.5, 14), (-1.3, .6, 22), (0, 1.2, 32), (1.3, .6, 22), (2.6, 1.5, 14), (-.65, 2.6, 18), (.65, 2.6, 18)]):
    st = proto.copy(); st.data = proto.data; COL.objects.link(st); st.location = (OX + x, y, .035)
    ar = st.modifiers.new('Array', 'ARRAY'); ar.use_relative_offset = False; ar.use_constant_offset = True; ar.constant_offset_displace = (0, 0, .075)
    ar.count = 1; prefs.keyframe_new_interpolation_type = 'LINEAR'
    st.keyframe_insert('modifiers["Array"].count', frame=s)
    ar.count = n; st.keyframe_insert('modifiers["Array"].count', frame=s + 40 + i * 3)
for i in range(45):
    c = proto.copy(); c.data = proto.data; COL.objects.link(c)
    x = OX + random.uniform(-3.5, 3.5); y = random.uniform(-1.5, 4); f0 = s + random.randint(-10, 30)
    z0 = 9 + random.uniform(0, 4); z1 = z0 - random.uniform(7, 10)
    key(c, 'location', f0, (x, y, z0), 'LINEAR'); key(c, 'location', e + 2, (x, y, z1), 'LINEAR')
    r0 = (random.uniform(0, 3), random.uniform(0, 3), 0)
    key(c, 'rotation_euler', f0, r0, 'LINEAR'); key(c, 'rotation_euler', e + 2, (r0[0] + 8, r0[1] + 5, 0), 'LINEAR')
area((OX - 4, -5, 7), (OX, 1, 1), 2000, 7, (1, .9, .7))
area((OX + 4, -4, 3), (OX, 1, 1), 700, 5, (1, .85, .6))
shot_cam('money', (OX, -9, 3.0), (OX, 1, 1.3), (OX + .4, -7.5, 2.2), (OX, 1, 1.4), 36, 40, fstop=2.8)

# world keys for remaining shots
world(SHOT['hook'][0], (.55, .75, .95), 1.0)
world(SHOT['hook2'][0], (.95, .78, .62), 1.0)
world(SHOT['russia'][0], (.25, .12, .1), .6)
world(SHOT['deal'][0], (.7, .85, .7), .8)
world(SHOT['laugh'][0], (.95, .78, .62), 1.0)
world(SHOT['end'][0], (.25, .12, .1), .6)

# ---------------- render settings ----------------
r = sc.render
r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = 24; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2; sc.cycles.transparent_max_bounces = 4
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False; sc.cycles.blur_glossy = 1
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
r.use_motion_blur = True; r.motion_blur_shutter = .5
try: sc.cycles.motion_blur_position = 'START'
except Exception: r.motion_blur_position = 'START' if hasattr(r, 'motion_blur_position') else None
r.use_persistent_data = True
try:
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
except Exception:
    try: sc.view_settings.look = 'Punchy'
    except Exception: pass
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
r.filepath = os.path.join(D, 'frames', '')
r.use_overwrite = False; r.use_placeholder = True


# ---------------- extra set dressing ----------------
for sx in (-1, 1):  # palace portraits
    px = 120 + sx * 4.2
    box((1.6, .12, 2.0), (px, 5.88, 3.6), GOLD, bevel=.04)
    plane((1.3, 1.7), (px, 5.8, 3.6), bump_mat('portrait%d' % sx, '#5a3a28', 'noise', 3, .2, .8, col2='#c89a6a'), rot=(math.pi / 2, 0, 0))
    box((.9, .6, 1.0), (px, 4.9, .5), bump_mat('cab%d' % sx, '#6a3a1a', 'wave', 5, .2, .5, col2='#4a2810'), bevel=.04)
    for k in range(3):
        cyl(.05, .35, (px - .25 + k * .25, 4.9, 1.18), mat('candle', (1, .97, .9), .6), verts=12)
        sphere(.04, (px - .25 + k * .25, 4.9, 1.4), mat('flame', (1, .7, .2), .2, emit=20), seg=8, scale=(1, 1, 1.6))
    point((px, 4.7, 1.6), 30, (1, .7, .35), .2)
# deal room bookshelf
bx = 240 + 4.6
box((1.8, .5, 3.2), (bx, 3.5, 1.6), bump_mat('shelf', '#5e3518', 'wave', 4, .2, .5, col2='#4a2810'), bevel=.03)
bcols = ['#b3261e', '#2a6fb0', '#2f7a4a', '#e0a020', '#6a3a8a', '#d9583e']
for r_ in range(4):
    x = bx - .8
    while x < bx + .75:
        w = random.uniform(.07, .14); h = random.uniform(.45, .62); c = random.choice(bcols)
        box((w, .36, h), (x + w / 2, 3.3, .3 + r_ * .75 + h / 2), mat('book' + c, hexc(c), .7), bevel=.01); x += w + .01
# street lamps
for lx in (60 - 3.2, 60 + 3.2, 72 - 3.6, 72 + 3.6):
    cyl(.06, 3.6, (lx, 3.0, 1.8), mat('lampp', (.08, .08, .09), .4, metal=.6), verts=12)
    sphere(.22, (lx, 3.0, 3.75), mat('lampg', (1, .9, .6), .2, emit=6))
# ---------------- multi-angle close-up cameras ----------------
cam.animation_data_clear(); cd.animation_data_clear()
def subs(sid, lst):
    s_, e_ = SHOT[sid]; n_ = len(lst); W_ = .35
    starts = [x[0] if x[0] is not None else s_ + (e_ - s_) * i // n_ for i, x in enumerate(lst)]
    for i, (f0, la, ta, lb, tb, lens) in enumerate(lst):
        a = starts[i]; b = starts[i + 1] if i < n_ - 1 else e_
        if i == 0 and s_ > 0:
            cam_key(a, la, ta, lens, whip=-W_, fstop=2.0); cam_key(a + 3, la, ta, lens, fstop=2.0)
        else: cam_key(a, la, ta, lens, fstop=2.0)
        if i == n_ - 1 and e_ != END:
            cam_key(b - 4, lb, tb, lens, fstop=2.0); cam_key(b - 1, lb, tb, lens, 'CONSTANT', whip=W_, fstop=2.0)
        elif i == n_ - 1: cam_key(b - 1, lb, tb, lens, fstop=2.0)
        else: cam_key(b - 1, lb, tb, lens, 'CONSTANT', fstop=2.0)
def push(loc, tgt, k=.15):
    l, t = Vector(loc), Vector(tgt); return tuple(l + (t - l) * k)
def S(f0, loc, tgt, lens, k=.15, drift=(0, 0, 0)):
    return (f0, loc, tgt, tuple(Vector(push(loc, tgt, k)) + Vector(drift)), tuple(Vector(tgt) + Vector(drift)), lens)
s_, e_ = SHOT['hook']
subs('hook', [S(None, (.6, -7.5, 12.5), (.6, 1.6, 0), 34, .25), S(26, (2.6, -2.7, 2.8), (2.5, .95, 2.4), 45, .2)])
subs('hook2', [S(None, (60, -4.4, 2.2), (60, 0, 2.05), 40, .2)])
s_, e_ = SHOT['russia']
subs('russia', [S(None, (120.1, -6.2, 2.2), (120.1, .3, 1.4), 36, .12), S(s_ + 20, (121.15, -2.7, 1.7), (120.95, .2, .95), 40, .15), S(s_ + 44, (119.45, -2.4, 1.95), (119.3, .4, 1.75), 42, .15)])
subs('russia2', [S(None, (180.4, -5.8, 2.3), (180.3, .5, 1.7), 34, .12), S(None, (179.3, -2.4, 1.95), (179.2, .2, 1.75), 42, .15, (.0, 0, 0))])
cf = WT('deal', 'ALASKA'); s_, e_ = SHOT['deal']
subs('deal', [S(None, (240, -5.6, 2.3), (240, 0, 1.8), 36, .12), S(s_ + 32, (240, -4.6, 2.4), (240, 0, 1.45), 26, .15), S(cf + 2, (240, -5.6, 3.4), (240, -2.4, 3.4), 36, .12)])
s_, e_ = SHOT['news']
subs('news', [S(None, (420, -6, 2), (420, 0, 2), 40, .1), S(s_ + 30, (420, -3.3, 2.85), (420, 0, 2.85), 45, .15)])
s_, e_ = SHOT['laugh']
subs('laugh', [S(None, (72, -5.0, 2.6), (72, 1.5, 2.1), 36, .12), S(s_ + 22, (72, -2.9, 1.95), (72, -.6, 1.85), 42, .15)])
gf = WT('gold', 'GOLD')
subs('gold', [S(None, (299.7, -3.8, 1.9), (299.5, .3, 1.35), 38, .15), S(gf - 2, (301.05, -2.8, 1.15), (300.95, -.25, .55), 40, .2)])
bf = WT('oil', 'BILLIONS')
subs('oil', [S(None, (360.3, -13, 3.5), (360.2, 1, 5.2), 28, .12), S(bf - 2, (358.0, -4.8, 1.7), (357.9, -.5, 1.0), 34, .15)])
s_, e_ = SHOT['money']
subs('money', [S(None, (480, -9, 3.0), (480, 1, 1.3), 36, .15), S(s_ + 30, (479.2, -3.4, .7), (480, 1, 1.1), 30, .15), S(s_ + 58, (481.5, -4.5, 3.2), (480, 1, .8), 34, .1)])
s_, e_ = SHOT['end']
subs('end', [S(None, (120, -4.6, 2.3), (120, .3, 1.9), 38, .15), S(s_ + 28, (120, -2.5, 2.0), (120, .3, 1.85), 44, .15)])

# ---------------- TOON OUTLINES (inverted hull) ----------------
OL = bpy.data.materials.new('OUTLINE')
try: OL.use_nodes = True
except Exception: pass
nt = OL.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]
out = nt.nodes.new('ShaderNodeOutputMaterial'); geo = nt.nodes.new('ShaderNodeNewGeometry')
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (.01, .008, .006, 1); em.inputs['Strength'].default_value = 1
tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
lp = nt.nodes.new('ShaderNodeLightPath'); inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; nt.links.new(lp.outputs['Is Camera Ray'], inv.inputs[1]); mxm = nt.nodes.new('ShaderNodeMath'); mxm.operation = 'MAXIMUM'; nt.links.new(geo.outputs['Backfacing'], mxm.inputs[0]); nt.links.new(inv.outputs[0], mxm.inputs[1]); nt.links.new(mxm.outputs[0], mx.inputs[0]); nt.links.new(em.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
SKIPM = {'black', 'dark', 'whiteE', 'flake', 'OUTLINE', 'oil', 'star', 'bulb', 'winlight', 'lamp'}
done = set(); n = 0
for o in list(COL.objects):
    if o.type != 'MESH' or not o.data.materials: continue
    mname = o.data.materials[0].name
    if mname in SKIPM or mname.startswith(('sea', 'snow', 'cobble', 'wood', 'redwall', 'greenwall', 'floorc', 'goldfloor', 'goldwall', 'ray', 'mount', 'carpet', 'paper', 'checkt')): continue
    dims = o.dimensions
    if max(dims) > 4 or max(dims) < .03: continue
    if o.data.name not in done:
        o.data.materials.append(OL); done.add(o.data.name)
    sc_ = o.matrix_world.to_scale(); avg = max(1e-3, (abs(sc_.x) + abs(sc_.y) + abs(sc_.z)) / 3)
    sm = o.modifiers.new('outline', 'SOLIDIFY'); sm.thickness = .018 / avg; sm.offset = 1; sm.use_flip_normals = True
    sm.material_offset = len(o.data.materials) - 1; sm.use_rim = False; n += 1
print('OUTLINES', n)
sc.cycles.transparent_max_bounces = 8
W.node_tree.nodes['Background'].inputs[1].default_value *= 1.0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D, 'alaska3d_toon.blend'))
print('BUILT', END, 'frames', {k: v for k, v in SHOT.items()})
