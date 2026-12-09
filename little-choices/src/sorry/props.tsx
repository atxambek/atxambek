import React from 'react';
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
import {HAND} from '../fonts';
import {INK} from '../theme';
import {ease} from '../time';

/** Anton for the foil number balloons (already bundled for the thumbnails). */
export const DISPLAY = 'Anton';
loadFont({family: DISPLAY, url: staticFile('fonts/Anton.woff2'), weight: '400'});

/** Deterministic pseudo-random 0..1. */
export const rnd = (i: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = a.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
};
export {mixHex};

/* ================================================================== THE WALL */

const WALL = {
  cold: {brick: '#6e5653', hi: '#866c66', mortar: '#2a2325', end: '#4d3d3b', top: '#957b74'},
  warm: {brick: '#a5573c', hi: '#c06e4c', mortar: '#3f2417', end: '#78402b', top: '#d08a68'},
};

export type WallProps = {
  /** Front end of the base line (the front post of the net). */
  x: number;
  y: number;
  /** Depth vector of the long face on screen: the far end of the base is at (x + w, y - rise). */
  w: number;
  rise?: number;
  /** Thickness: the front end face, drawn to the left of x. 0 = a flat face-on strip. */
  t?: number;
  courseH: number;
  /** Bricks per even course (odd courses are offset by half a brick, so they have perRow + 1 pieces). */
  perRow: number;
  /** Laid pieces, one per day of silence. The fractional part is the next brick dropping in. */
  bricks: number;
  warm?: number; // 0 = cold scene tint, 1 = warm (Mom's house)
  /** 0..1: top bricks drop first, then the rest crumbles into warm dust and light. */
  collapse?: number;
  /** Clip everything above this screen y (the ceiling). */
  clipTop?: number;
  /** Warm light leaking through the mortar just before the fall. */
  crack?: number;
  dropFrom?: number; // px a new brick falls from
  id: string;
};

type Piece = {c: number; u0: number; u1: number; i: number};
/**
 * Running bond; inside each course the bricks are laid from the middle outwards. With startOdd the first course
 * is the offset one (half, full…, half), so for an even perRow the very first brick sits in the middle of the net.
 */
const layout = (perRow: number, n: number, w: number, startOdd: boolean, maxCourses: number) => {
  const L = w / perRow;
  const out: Piece[] = [];
  let c = 0;
  while (out.length < n && c < maxCourses) {
    const course: {u0: number; u1: number}[] = [];
    if ((c + (startOdd ? 1 : 0)) % 2 === 0) {
      for (let k = 0; k < perRow; k++) course.push({u0: k * L, u1: (k + 1) * L});
    } else {
      for (let k = 0; k <= perRow; k++) course.push({u0: Math.max(0, (k - 0.5) * L), u1: Math.min(w, (k + 0.5) * L)});
    }
    course.sort((a, b) => Math.abs((a.u0 + a.u1) / 2 - w / 2) - Math.abs((b.u0 + b.u1) / 2 - w / 2) || a.u0 - b.u0);
    for (const p of course) {
      if (out.length >= n) break;
      out.push({c, ...p, i: out.length});
    }
    c++;
  }
  return out;
};

export const BrickWall: React.FC<WallProps & {startOdd?: boolean}> = ({
  x, y, w, rise = 0, t = 0, courseH, perRow, bricks, warm = 0, collapse = 0, clipTop, crack = 0, dropFrom = 220, id, startOdd = true,
}) => {
  const n = Math.ceil(bricks - 1e-6);
  const fallT = bricks - Math.floor(bricks + 1e-6); // progress of the newest brick
  // a wall that has reached the ceiling stops growing (it cannot get any taller)
  const maxCourses = clipTop !== undefined ? Math.ceil((y - clipTop) / courseH) : 9999;
  const pieces = layout(perRow, n, w, startOdd, maxCourses);
  const topCourse = pieces.length ? pieces[pieces.length - 1].c : 0;
  const slope = w ? rise / w : 0;
  const pt = (u: number, v: number) => [x + u, y - v - u * slope];
  const col = (k: keyof typeof WALL.cold) => mixHex(WALL.cold[k], WALL.warm[k], warm);
  const mortarCol = crack > 0 ? mixHex(col('mortar'), '#ffcf8a', crack * 0.6) : col('mortar');
  const sw = Math.max(1.5, courseH * 0.09);

  type Drawn = {p: Piece; tr: string; op: number; a: number[]; b: number[]; c: number[]; d: number[]; v0: number; v1: number; cx: number; cy: number};
  const drawn: Drawn[] = [];
  for (const p of pieces) {
    const last = p.i === pieces.length - 1 && p.i === n - 1 && fallT > 0.001;
    // collapse: top courses go first, then downwards
    const order = topCourse ? 1 - p.c / topCourse : 0;
    const start = order * 0.55 + rnd(p.i, 9) * 0.1;
    const tau = Math.max(0, (collapse - start) / 0.3);
    // dropFrom > 0: the new brick falls in from above; dropFrom < 0: it grows up out of the course below (the net)
    const grow = last && dropFrom < 0;
    const fallY = last && !grow ? -(1 - ease(fallT)) * dropFrom : 0;
    const gY = tau > 0 ? 950 * tau * tau : 0;
    const gX = tau > 0 ? (rnd(p.i, 3) - 0.5) * 220 * tau : 0;
    const rot = tau > 0 ? (rnd(p.i, 5) - 0.5) * 160 * tau : 0;
    const op = (last && !grow ? Math.min(1, fallT * 4) : 1) * (tau > 0.7 ? Math.max(0, 1 - (tau - 0.7) / 0.3) : 1);
    if (op <= 0) continue;
    const v0 = p.c * courseH;
    const v1 = v0 + courseH * (grow ? Math.max(0.02, ease(fallT)) : 1);
    const a = pt(p.u0, v0);
    const b = pt(p.u1, v0);
    const c = pt(p.u1, v1);
    const d = pt(p.u0, v1);
    const cx = (a[0] + c[0]) / 2;
    const cy = (a[1] + c[1]) / 2;
    drawn.push({p, tr: `translate(${gX} ${fallY + gY}) rotate(${rot} ${cx} ${cy})`, op, a, b, c, d, v0, v1, cx, cy});
  }
  const poly = (q: Drawn) => `${q.a[0]},${q.a[1]} ${q.b[0]},${q.b[1]} ${q.c[0]},${q.c[1]} ${q.d[0]},${q.d[1]}`;

  // a puff of mortar dust when the newest brick lands
  const lastQ = drawn.length && fallT > 0.001 && drawn[drawn.length - 1].p.i === n - 1 ? drawn[drawn.length - 1] : null;
  const puffK = lastQ ? Math.max(0, (fallT - 0.82) / 0.18) : 0;
  const puff = lastQ && puffK > 0 ? Array.from({length: 10}).map((_, i) => {
    const side = i % 2 ? 1 : -1;
    const bx = side > 0 ? lastQ.b[0] : lastQ.a[0] - t;
    const by = side > 0 ? lastQ.b[1] : lastQ.a[1];
    return <circle key={`p${i}`} cx={bx + side * (8 + rnd(i, 31) * 40) * puffK} cy={by - (4 + rnd(i, 32) * 22) * puffK} r={3 + rnd(i, 33) * 6} fill={mixHex('#b8a898', '#e8d2b8', warm)} opacity={0.55 * (1 - puffK * 0.6)} />;
  }) : null;

  // dust + light when it falls
  const dust = collapse > 0.2 ? Array.from({length: 60}).map((_, i) => {
    const s = 0.2 + rnd(i, 21) * 0.6;
    const k = Math.max(0, (collapse - s) / 0.4);
    if (k <= 0 || k >= 1) return null;
    const u = rnd(i, 22) * w;
    const v = rnd(i, 23) * (topCourse + 1) * courseH;
    const [px, py] = pt(u, v);
    return <circle key={i} cx={px - t / 2 + (rnd(i, 24) - 0.5) * 160 * k} cy={py - 140 * k * (0.3 + rnd(i, 25))} r={2 + rnd(i, 26) * 6} fill="#ffd9a0" opacity={(1 - k) * 0.85} />;
  }) : null;
  const glow = collapse > 0 ? Math.sin(Math.min(1, collapse) * Math.PI) : 0;
  const top = (topCourse + 1) * courseH;
  const clipId = `wclip${id}`;
  return (
    <g>
      <defs>
        {clipTop !== undefined && (
          <clipPath id={clipId}>
            <rect x={x - t - 600} y={clipTop} width={w + t + 1200} height={3000} />
          </clipPath>
        )}
        <radialGradient id={`wglow${id}`}>
          <stop offset="0" stopColor="#ffcf8a" stopOpacity={0.75} />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity={0} />
        </radialGradient>
        <filter id={`wblur${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={Math.max(3, courseH * 0.25)} />
        </filter>
      </defs>
      {(crack > 0 || glow > 0) && (
        <g style={{mixBlendMode: 'screen'}}>
          <ellipse cx={x + w / 2} cy={y - rise / 2 - Math.min(top, 600) / 2} rx={w * 0.9 + 160} ry={Math.min(top, 600) * 0.75 + 80} fill={`url(#wglow${id})`} opacity={Math.max(crack * 0.5, glow)} />
        </g>
      )}
      <g clipPath={clipTop !== undefined ? `url(#${clipId})` : undefined}>
        {drawn.map((q) => {
          const shade = mixHex(col('brick'), col('hi'), rnd(q.p.i, 1));
          const front = q.p.u0 === 0 && t > 0;
          return (
            <g key={q.p.i} opacity={q.op} transform={q.tr}>
              {/* top face (covered by the course above when there is one) */}
              {t > 0 && <polygon points={`${q.d[0]},${q.d[1]} ${q.c[0]},${q.c[1]} ${q.c[0] - t},${q.c[1]} ${q.d[0] - t},${q.d[1]}`} fill={col('top')} stroke={mortarCol} strokeWidth={sw * 0.6} />}
              {front && <rect x={x - t} y={q.d[1]} width={t} height={q.v1 - q.v0} fill={q.p.c % 2 ? col('end') : mixHex(col('end'), col('brick'), 0.35)} stroke={mortarCol} strokeWidth={sw} />}
              <polygon points={poly(q)} fill={shade} stroke={mortarCol} strokeWidth={sw} strokeLinejoin="round" />
              <circle cx={q.cx + (rnd(q.p.i, 7) - 0.5) * (q.p.u1 - q.p.u0) * 0.5} cy={q.cy + (rnd(q.p.i, 8) - 0.5) * courseH * 0.4} r={courseH * 0.08} fill="#000" opacity={0.18} />
            </g>
          );
        })}
        {/* light leaking through the mortar */}
        {crack > 0 && (
          <g filter={`url(#wblur${id})`} style={{mixBlendMode: 'screen'}} opacity={crack * 0.5}>
            {drawn.map((q) => <polygon key={q.p.i} points={poly(q)} transform={q.tr} fill="none" stroke="#ffb04a" strokeWidth={sw * 1.6} />)}
          </g>
        )}
      </g>
      {puff}
      {dust}
    </g>
  );
};

/* ================================================================== PING-PONG */

export const TABLE_TOP = '#1f5c48';
export type TableGeo = {x: number; y: number; len: number; dx: number; dy: number; h: number};
/** Front post of the net (where the wall is born). */
export const netFront = (g: TableGeo) => ({x: g.x + g.len / 2, y: g.y});

export const PingPongTable: React.FC<{g: TableGeo; netShiver?: number; light?: number; net?: boolean; id: string}> = ({g, netShiver = 0, light = 1, net = true, id}) => {
  const {x, y, len, dx, dy, h} = g;
  const th = Math.max(8, h * 0.07);
  const netH = h * 0.2;
  const xm = x + len / 2;
  const sh = netShiver ? Math.sin(netShiver * 60) * netShiver * 4 : 0;
  const ins = 5;
  const leg = (lx: number, ly: number, dark = false) => (
    <g>
      <rect x={lx - 5} y={ly} width={10} height={h - th} fill={dark ? '#0d0f12' : '#16191e'} />
      <circle cx={lx} cy={ly + h - th} r={7} fill="#0d0f12" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`tt${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mixHex(TABLE_TOP, '#0e2a21', 0.4)} />
          <stop offset="0.5" stopColor={mixHex(TABLE_TOP, '#3f8a6c', 0.35 * light)} />
          <stop offset="1" stopColor={mixHex(TABLE_TOP, '#0e2a21', 0.4)} />
        </linearGradient>
      </defs>
      {/* floor shadow */}
      <ellipse cx={x + len / 2 + dx / 2} cy={y + h - dy / 2 + 6} rx={len * 0.62} ry={dy * 0.75 + 14} fill="#000" opacity={0.32} />
      {/* back legs + undercarriage */}
      {leg(x + dx + 26, y - dy + th, true)}
      {leg(x + len + dx - 26, y - dy + th, true)}
      <rect x={x + 40} y={y + th + 8} width={len - 80} height={8} fill="#121418" />
      {/* top: right end face, front face, surface */}
      <polygon points={`${x + len},${y} ${x + len + dx},${y - dy} ${x + len + dx},${y - dy + th} ${x + len},${y + th}`} fill="#123a2e" />
      <rect x={x} y={y} width={len} height={th} fill="#15402f" />
      <polygon points={`${x},${y} ${x + len},${y} ${x + len + dx},${y - dy} ${x + dx},${y - dy}`} fill={`url(#tt${id})`} />
      {/* white lines */}
      <g stroke="#e9f2ee" strokeWidth={3.2} fill="none" opacity={0.9}>
        <polygon points={`${x + ins},${y - 3} ${x + len - ins},${y - 3} ${x + len + dx - ins},${y - dy + 3} ${x + dx + ins},${y - dy + 3}`} />
        <line x1={x + dx / 2 + ins} y1={y - dy / 2} x2={x + len + dx / 2 - ins} y2={y - dy / 2} strokeWidth={2} />
      </g>
      {/* net */}
      {net && (
        <g transform={`translate(0 ${sh * 0.3})`}>
          <polygon points={`${xm},${y} ${xm + dx},${y - dy} ${xm + dx + sh},${y - dy - netH} ${xm + sh},${y - netH}`} fill="#e8eef0" opacity={0.28} />
          {Array.from({length: 7}).map((_, i) => {
            const k = (i + 1) / 8;
            return <line key={i} x1={xm + dx * k} y1={y - dy * k} x2={xm + dx * k + sh} y2={y - dy * k - netH} stroke="#e8eef0" strokeWidth={1.2} opacity={0.35} />;
          })}
          <line x1={xm + sh} y1={y - netH} x2={xm + dx + sh} y2={y - dy - netH} stroke="#f4f7f8" strokeWidth={4} strokeLinecap="round" />
          <rect x={xm - 3} y={y - netH - 3} width={6} height={netH + 6} fill="#1a1d22" />
          <rect x={xm + dx - 3} y={y - dy - netH - 3} width={6} height={netH + 6} fill="#1a1d22" />
        </g>
      )}
      {/* front legs */}
      {leg(x + 26, y + th)}
      {leg(x + len - 26, y + th)}
    </g>
  );
};

/** Paddle held in the hand (figure units). angle 0 = blade straight up from the hand. */
export const Paddle: React.FC<{color: string; angle?: number; size?: number}> = ({color, angle = 0, size = 1}) => (
  <g transform={`rotate(${angle}) scale(${size})`}>
    <rect x={-1.25} y={-2.2} width={2.5} height={6.4} rx={1} fill="#c99a62" />
    <rect x={-1.25} y={1.4} width={2.5} height={1} fill="#8a6440" />
    <ellipse cx={0} cy={-7.6} rx={5.3} ry={5.9} fill={color} />
    <ellipse cx={0} cy={-7.6} rx={5.3} ry={5.9} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={0.8} />
    <ellipse cx={-1.4} cy={-9.4} rx={1.6} ry={2.2} fill="#fff" opacity={0.18} />
  </g>
);

/** Paddle lying flat on a surface (world px). */
export const PaddleFlat: React.FC<{x: number; y: number; color: string; s?: number; rotate?: number}> = ({x, y, color, s = 1, rotate = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
    <rect x={22} y={-5} width={30} height={10} rx={4} fill="#c99a62" />
    <ellipse cx={0} cy={0} rx={30} ry={13} fill={color} />
    <ellipse cx={0} cy={2} rx={30} ry={13} fill="#000" opacity={0.25} />
    <ellipse cx={0} cy={0} rx={30} ry={13} fill={color} />
  </g>
);

export const Ball: React.FC<{x: number; y: number; r?: number; trail?: [number, number][]}> = ({x, y, r = 6, trail = []}) => (
  <g>
    {trail.map(([tx, ty], i) => (
      <circle key={i} cx={tx} cy={ty} r={r * (0.5 + 0.5 * (i / Math.max(1, trail.length)))} fill="#ffffff" opacity={0.08 + 0.25 * (i / Math.max(1, trail.length))} />
    ))}
    <circle cx={x} cy={y} r={r + 3} fill="#ffffff" opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill="#fbfbf7" />
  </g>
);

/* ================================================================== CHAMPS photo */

/** Framed photo: two boys lifting a cardboard trophy. `label` writes CHAMPS on it (only when big enough to read). */
export const ChampsPhoto: React.FC<{x: number; y: number; w: number; label?: boolean; tilt?: number; tone?: number; print?: boolean}> = ({x, y, w, label = false, tilt = 0, tone = 1, print = false}) => {
  const h = w * 0.78;
  const s = w / 100;
  const paper = mixHex('#7a6a58', '#e8d3ac', tone);
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {/* print = an unframed photo print with a white border (Ben's fridge); otherwise a wooden frame */}
      <rect x={-w / 2 - 7 * s} y={-h / 2 - 7 * s} width={w + 14 * s} height={h + 14 * s} rx={2 * s} fill={print ? mixHex('#8a8478', '#f4efe4', tone) : '#3a2a1e'} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={paper} />
      <g transform={`scale(${s})`} fill="#1c1712">
        {/* boy left (taller) */}
        <circle cx={-22} cy={-4} r={9} />
        <rect x={-30} y={4} width={16} height={30} rx={6} />
        {/* boy right (smaller, curls) */}
        <circle cx={22} cy={2} r={8} />
        {[[-5, -4], [0, -6], [5, -4]].map(([cx, cy], i) => <circle key={i} cx={22 + cx} cy={2 + cy} r={3.6} />)}
        <rect x={15} y={9} width={14} height={25} rx={6} />
        {/* raised arms holding the trophy */}
        <path d="M-18,8 L-9,-12 M18,12 L9,-12" stroke="#1c1712" strokeWidth={4.5} strokeLinecap="round" />
        {/* cardboard trophy */}
        <path d="M-12,-30 L12,-30 L9,-15 Q0,-9 -9,-15 Z" fill="#c9a24a" />
        <path d="M-12,-27 q-7,1 -6,7 q1,4 6,3 M12,-27 q7,1 6,7 q-1,4 -6,3" stroke="#c9a24a" strokeWidth={2.4} fill="none" />
        <rect x={-2.5} y={-11} width={5} height={7} fill="#c9a24a" />
        <rect x={-8} y={-5} width={16} height={4} rx={1} fill="#c9a24a" />
      </g>
      {label && (
        <text x={0} y={-h / 2 + 15 * s} textAnchor="middle" fontFamily={HAND} fontSize={13 * s} fill="#2a1d14">CHAMPS</text>
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fff" opacity={0.06} />
    </g>
  );
};

/* ================================================================== party */

export const Cake: React.FC<{x: number; y: number; s?: number; flame?: number; f?: number}> = ({x, y, s = 1, flame = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={86} ry={12} fill="#f1ece4" />
    <rect x={-70} y={-62} width={140} height={64} rx={8} fill="#f7e6c8" />
    <rect x={-70} y={-62} width={140} height={14} rx={7} fill="#fff6e6" />
    <path d="M-70,-48 q12,12 24,0 q12,12 24,0 q12,12 24,0 q12,12 24,0 q12,12 24,0 q12,12 24,0" stroke="#e98a7a" strokeWidth={6} fill="none" />
    <rect x={-46} y={-104} width={92} height={44} rx={7} fill="#f7e6c8" />
    <rect x={-46} y={-104} width={92} height={11} rx={5} fill="#fff6e6" />
    {[-30, -10, 10, 30].map((cx, i) => (
      <g key={cx}>
        <rect x={cx - 3} y={-134} width={6} height={30} rx={2} fill={i % 2 ? '#7fc6e8' : '#f3b54a'} />
        {flame > 0.02 && (
          <g opacity={flame} transform={`translate(${cx} ${-142}) scale(${0.8 + 0.2 * Math.sin(f * 0.7 + i)} 1)`}>
            <ellipse cx={0} cy={0} rx={10} ry={14} fill="#ffcf6b" opacity={0.35} />
            <path d="M0,-11 C5,-4 5,4 0,6 C-5,4 -5,-4 0,-11 Z" fill="#ffd27a" />
            <path d="M0,-5 C2,-1 2,3 0,4 C-2,3 -2,-1 0,-5 Z" fill="#fff4cc" />
          </g>
        )}
      </g>
    ))}
  </g>
);

/** Foil number balloons "70" (world px). */
export const NumberBalloons: React.FC<{x: number; y: number; s?: number; f?: number; text?: string}> = ({x, y, s = 1, f = 0, text = '70'}) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.05) * 6}) scale(${s}) rotate(${Math.sin(f * 0.04) * 2})`}>
    <defs>
      <linearGradient id="foil70" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe9a8" />
        <stop offset="0.45" stopColor="#e9b44c" />
        <stop offset="1" stopColor="#b9822a" />
      </linearGradient>
    </defs>
    <path d="M-30,110 C-34,160 -20,190 -30,240 M40,110 C46,160 30,190 44,240" stroke="#d8cbb4" strokeWidth={2} fill="none" opacity={0.7} />
    <text x={0} y={110} textAnchor="middle" fontFamily={DISPLAY} fontSize={200} fill="url(#foil70)" stroke="#fff3d1" strokeWidth={3} strokeOpacity={0.6} letterSpacing={-6}>{text}</text>
  </g>
);

export const Balloon: React.FC<{x: number; y: number; r?: number; color: string; f?: number; i?: number; string?: number}> = ({x, y, r = 34, color, f = 0, i = 0, string = 160}) => {
  const bx = x + Math.sin(f * 0.04 + i) * 5;
  const by = y + Math.sin(f * 0.05 + i * 2) * 4;
  return (
    <g>
      <path d={`M${bx},${by + r * 1.18} C${bx - 12},${by + r * 1.18 + string * 0.4} ${x + 10},${by + r * 1.18 + string * 0.7} ${x},${by + r * 1.18 + string}`} stroke="#d8cbb4" strokeWidth={1.6} fill="none" opacity={0.6} />
      <ellipse cx={bx} cy={by} rx={r} ry={r * 1.15} fill={color} />
      <path d={`M${bx - 5},${by + r * 1.12} L${bx + 5},${by + r * 1.12} L${bx},${by + r * 1.24} Z`} fill={color} />
      <ellipse cx={bx - r * 0.35} cy={by - r * 0.45} rx={r * 0.18} ry={r * 0.3} fill="#fff" opacity={0.35} transform={`rotate(-20 ${bx - r * 0.35} ${by - r * 0.45})`} />
    </g>
  );
};

/* ================================================================== furniture + small props */

/** Dining chair, side view, facing +x (world px, (x, y) = floor under the seat front). */
export const Chair: React.FC<{x: number; y: number; s?: number; facing?: 1 | -1; color?: string}> = ({x, y, s = 1, facing = 1, color = '#3a281c'}) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} fill={color}>
    <rect x={-70} y={-150} width={12} height={150} rx={4} />
    <rect x={-70} y={-240} width={12} height={96} rx={5} />
    <rect x={-74} y={-246} width={20} height={14} rx={6} />
    <rect x={-70} y={-160} width={80} height={14} rx={5} />
    <rect x={-2} y={-150} width={10} height={150} rx={4} />
  </g>
);

/** Plate seen from the front at table height (world px). */
export const Plate: React.FC<{x: number; y: number; w?: number; food?: number; color?: string}> = ({x, y, w = 70, food = 0, color = '#eef0f0'}) => (
  <g>
    <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.11} fill={color} />
    <ellipse cx={x} cy={y - 1} rx={w * 0.34} ry={w * 0.07} fill="#000" opacity={0.08} />
    {food > 0 && <ellipse cx={x + 3} cy={y - w * 0.06} rx={w * 0.2 * food} ry={w * 0.07 * food} fill="#c7804a" />}
  </g>
);

export const Glass: React.FC<{x: number; y: number; h?: number; fill?: string}> = ({x, y, h = 40, fill = '#c94a5a'}) => (
  <g>
    <path d={`M${x - h * 0.22},${y - h} L${x + h * 0.22},${y - h} Q${x + h * 0.24},${y - h * 0.45} ${x},${y - h * 0.4} Q${x - h * 0.24},${y - h * 0.45} ${x - h * 0.22},${y - h} Z`} fill="#d8e6ee" opacity={0.35} />
    <path d={`M${x - h * 0.2},${y - h * 0.78} L${x + h * 0.2},${y - h * 0.78} Q${x + h * 0.2},${y - h * 0.48} ${x},${y - h * 0.44} Q${x - h * 0.2},${y - h * 0.48} ${x - h * 0.2},${y - h * 0.78} Z`} fill={fill} opacity={0.85} />
    <rect x={x - 1.5} y={y - h * 0.42} width={3} height={h * 0.38} fill="#d8e6ee" opacity={0.5} />
    <ellipse cx={x} cy={y - 1} rx={h * 0.16} ry={2.5} fill="#d8e6ee" opacity={0.5} />
  </g>
);

/** Acoustic guitar (world px), body centre at (x, y), neck pointing along `angle` (deg, 0 = up). */
export const Guitar: React.FC<{x: number; y: number; s?: number; angle?: number; body?: string; dark?: boolean}> = ({x, y, s = 1, angle = 0, body = '#b77a45', dark = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <rect x={-6} y={-150} width={12} height={110} rx={3} fill={dark ? '#1a1410' : '#3a2616'} />
    <rect x={-10} y={-176} width={20} height={30} rx={5} fill={dark ? '#1a1410' : '#2a1a10'} />
    {[-166, -158, -150].map((py) => (
      <g key={py}>
        <circle cx={-12} cy={py + 2} r={2.6} fill="#c9c2b4" />
        <circle cx={12} cy={py + 2} r={2.6} fill="#c9c2b4" />
      </g>
    ))}
    <path d="M0,-58 C-30,-60 -40,-36 -32,-18 C-26,-6 -46,4 -46,28 C-46,58 -20,70 0,70 C20,70 46,58 46,28 C46,4 26,-6 32,-18 C40,-36 30,-60 0,-58 Z" fill={body} />
    <path d="M0,-58 C-30,-60 -40,-36 -32,-18 C-26,-6 -46,4 -46,28 C-46,58 -20,70 0,70 C20,70 46,58 46,28 C46,4 26,-6 32,-18 C40,-36 30,-60 0,-58 Z" fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={3} />
    <circle cx={0} cy={4} r={13} fill="#1a1410" />
    <rect x={-12} y={36} width={24} height={6} rx={2} fill="#1a1410" />
    {[-3, -1, 1, 3].map((sx) => <line key={sx} x1={sx} y1={-150} x2={sx} y2={38} stroke="#e8e2d4" strokeWidth={0.8} opacity={0.7} />)}
  </g>
);

export const Pillow: React.FC<{x: number; y: number; w?: number; h?: number; color: string; rotate?: number}> = ({x, y, w = 120, h = 60, color, rotate = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <path d={`M${-w / 2},${-h / 2 + 8} Q${-w / 2 - 6},0 ${-w / 2},${h / 2 - 8} Q0,${h / 2 + 8} ${w / 2},${h / 2 - 8} Q${w / 2 + 6},0 ${w / 2},${-h / 2 + 8} Q0,${-h / 2 - 8} ${-w / 2},${-h / 2 + 8} Z`} fill={color} />
    <path d={`M${-w / 2 + 10},${h / 2 - 12} Q0,${h / 2 - 2} ${w / 2 - 10},${h / 2 - 12}`} stroke="#000" strokeOpacity={0.18} strokeWidth={3} fill="none" />
    <path d={`M${-w * 0.3},${-h * 0.2} Q0,${-h * 0.34} ${w * 0.3},${-h * 0.2}`} stroke="#fff" strokeOpacity={0.14} strokeWidth={4} fill="none" />
  </g>
);

/** A strand of warm string lights hanging between two points (world px). */
export const StringLights: React.FC<{x1: number; y1: number; x2: number; y2: number; sag?: number; n?: number; f?: number; on?: number}> = ({x1, y1, x2, y2, sag = 80, n = 12, f = 0, on = 1}) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  const at = (t: number) => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2];
  return (
    <g>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} stroke="#14100c" strokeWidth={2.5} fill="none" />
      {Array.from({length: n}).map((_, i) => {
        const [bx, by] = at((i + 0.5) / n);
        const tw = 0.85 + 0.15 * Math.sin(f * 0.15 + i * 1.7);
        return (
          <g key={i}>
            <circle cx={bx} cy={by + 9} r={22} fill="#ffcf7a" opacity={0.16 * on * tw} />
            <rect x={bx - 2.5} y={by} width={5} height={5} fill="#14100c" />
            <ellipse cx={bx} cy={by + 10} rx={5} ry={7} fill={on > 0.5 ? '#ffe2a6' : '#6b5a44'} opacity={0.6 + 0.4 * on * tw} />
          </g>
        );
      })}
    </g>
  );
};

/** Blossom tree (world px, (x, y) = base of the trunk). */
export const BlossomTree: React.FC<{x: number; y: number; s?: number; seed?: number; bloom?: string; f?: number}> = ({x, y, s = 1, seed = 1, bloom = '#f3b6c8', f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,0 C-10,-90 -18,-160 -4,-230 L10,-230 C16,-160 12,-90 16,0 Z" fill="#2a1d1a" />
    <path d="M-2,-180 C-40,-210 -80,-230 -120,-260 M6,-200 C40,-230 80,-250 120,-280 M0,-220 C-6,-260 4,-290 -6,-330" stroke="#2a1d1a" strokeWidth={10} fill="none" strokeLinecap="round" />
    {Array.from({length: 34}).map((_, i) => {
      const a = rnd(i, seed) * Math.PI * 2;
      const rr = 40 + rnd(i, seed + 1) * 150;
      const cx = Math.cos(a) * rr * 1.2;
      const cy = -270 + Math.sin(a) * rr * 0.55 + Math.sin(f * 0.03 + i) * 1.5;
      return <circle key={i} cx={cx} cy={cy} r={26 + rnd(i, seed + 2) * 30} fill={i % 3 === 0 ? mixHex(bloom, '#ffffff', 0.35) : i % 3 === 1 ? bloom : mixHex(bloom, '#b9708a', 0.4)} opacity={0.92} />;
    })}
  </g>
);

/** One firework burst; t 0..1 over its life (world px). */
export const Firework: React.FC<{x: number; y: number; t: number; r?: number; color: string; n?: number}> = ({x, y, t, r = 70, color, n = 16}) => {
  if (t <= 0 || t >= 1) return null;
  const k = ease(Math.min(1, t * 1.6));
  const op = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * k * 1.1} fill={color} opacity={0.12} />
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r1 = r * k;
        const r0 = Math.max(0, r1 - 18);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0 + t * 14} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1 + t * 18} stroke={color} strokeWidth={3} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Rain running down a window pane (world px, clip it to the glass). */
export const RainOnGlass: React.FC<{x: number; y: number; w: number; h: number; f: number; n?: number; color?: string; seed?: number}> = ({x, y, w, h, f, n = 40, color = '#cfe8f0', seed = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sp = 3 + rnd(i, seed) * 6;
      const px = x + rnd(i, seed + 1) * w;
      const len = 14 + rnd(i, seed + 2) * 30;
      const py = y + ((rnd(i, seed + 3) * h + f * sp) % (h + len)) - len;
      return <line key={i} x1={px} y1={py} x2={px - 2} y2={py + len} stroke={color} strokeWidth={1.6} opacity={0.35 + rnd(i, seed + 4) * 0.3} strokeLinecap="round" />;
    })}
    {Array.from({length: Math.round(n * 0.6)}).map((_, i) => (
      <circle key={`d${i}`} cx={x + rnd(i, seed + 7) * w} cy={y + rnd(i, seed + 8) * h} r={1.5 + rnd(i, seed + 9) * 2.5} fill={color} opacity={0.4} />
    ))}
  </g>
);

/** Brick garden barbecue (world px, (x, y) = floor centre). `glow` = coals, `built` = 0..1 rows laid. */
export const Barbecue: React.FC<{x: number; y: number; s?: number; glow?: number; f?: number; built?: number; food?: boolean}> = ({x, y, s = 1, glow = 1, f = 0, built = 1, food = true}) => {
  const rows = 9;
  const shown = Math.round(rows * built);
  const W = 200;
  const L = 50;
  const top = -rows * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={14} fill="#000" opacity={0.3} />
      {Array.from({length: shown}).map((_, r) => (
        <g key={r}>
          {Array.from({length: r % 2 ? 5 : 4}).map((__, k) => {
            const x0 = r % 2 ? -W / 2 + Math.max(0, (k - 0.5) * L) : -W / 2 + k * L;
            const x1 = r % 2 ? -W / 2 + Math.min(W, (k + 0.5) * L) : -W / 2 + (k + 1) * L;
            return <rect key={k} x={x0} y={-(r + 1) * 22} width={x1 - x0} height={22} fill={mixHex('#a5573c', '#c06e4c', rnd(r * 9 + k, 4))} stroke="#3f2417" strokeWidth={2.5} />;
          })}
        </g>
      ))}
      {built >= 1 && (
        <g>
          {/* coal tray + grill */}
          <rect x={-W / 2 + 6} y={top - 14} width={W - 12} height={16} fill="#1a1612" />
          <rect x={-W / 2 + 12} y={top - 12} width={W - 24} height={8} fill="#ff6a2a" opacity={0.65 * glow + 0.2 * glow * Math.sin(f * 0.3)} />
          <rect x={-W / 2} y={top - 22} width={W} height={6} rx={2} fill="#3a332c" />
          {Array.from({length: 10}).map((_, i) => <line key={i} x1={-W / 2 + 10 + i * 20} y1={top - 22} x2={-W / 2 + 10 + i * 20} y2={top - 16} stroke="#5a5048" strokeWidth={2} />)}
          {food && [-52, -14, 24, 62].map((fx, i) => <rect key={i} x={fx - 15} y={top - 32} width={30} height={11} rx={5.5} fill={i % 2 ? '#8a4a2a' : '#a65a32'} />)}
          <defs>
            <radialGradient id="bbqGlow">
              <stop offset="0" stopColor="#ff9a4a" stopOpacity={0.35 * glow} />
              <stop offset="1" stopColor="#ff9a4a" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={0} cy={top - 20} rx={140} ry={44} fill="url(#bbqGlow)" />
          {Array.from({length: 5}).map((_, i) => {
            const k = ((f * 0.7 + i * 26) % 130) / 130;
            return <circle key={i} cx={-40 + i * 20 + Math.sin(f * 0.05 + i) * 14 * k} cy={top - 40 - k * 200} r={10 + k * 26} fill="#d8d2c8" opacity={0.2 * (1 - k)} />;
          })}
        </g>
      )}
    </g>
  );
};

/** Barbecue tongs held in the hand (figure units). */
export const Tongs: React.FC<{angle?: number}> = ({angle = 150}) => (
  <g transform={`rotate(${angle})`}>
    <path d="M-0.8,0 L-1.6,-17 M0.8,0 L1.8,-17" stroke="#c9ccd0" strokeWidth={1.1} strokeLinecap="round" fill="none" />
  </g>
);
