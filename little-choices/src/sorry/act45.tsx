import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose, POSES, StickFigure, walkBob, walkPose} from '../characters/StickFigure';
import {DateChip} from '../later/hud';
import {PhoneClose} from '../props/Inserts';
import {HandPhone} from '../props/Props';
import {COLD} from '../theme';
import {ease, ramp, useF} from '../time';
import {Camera, Layer, LightPool, Subtitle, Vignette} from '../ui/UI';
import {clapPose, count, rally, swing} from './anim';
import {BEN, BLUE, GREEN, LEO, MAX, MOM, THEO, THEO_SCALE} from './cast';
import {GARAGE_TABLE, lerpPose, PADDLE_DOWN, WALL_GARAGE} from './frames';
import {SilenceMeter} from './hud';
import {HIT} from './act1';
import {BEN_TABLE} from './act3';
import {Ball, Barbecue, BrickWall, Chair, Guitar, Paddle, PaddleFlat, PingPongTable, TableGeo, Tongs} from './props';
import {BrickPile, HandBrick, RematchChat, scr, Thumb, WoodTable} from './props2';
import {BenKitchen, Garden, GARAGE_DOOR, LongTable, MomGarage} from './sets';

/**
 * SORRY — Act 4 (going first, Feb 20 → 21, 2027) and Act 5 (the payoff, Sun, May 9, 2027).
 */

const GT = GARAGE_TABLE;
const D = GARAGE_DOOR;

/** Point along a polyline of [x, y, scale] by distance (t 0..1). */
const along = (pts: [number, number, number][], t: number): [number, number, number] => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const u = segs[i] ? Math.min(1, d / segs[i]) : 1;
      const a = pts[i];
      const b = pts[i + 1];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
};

/** Local phone-screen point (400x820 box) → world px for PhoneClose(cx, cy, s, rotate). */
const phonePt = (lx: number, ly: number, cx: number, cy: number, s: number, r: number): [number, number] => {
  const x = (lx - 200) * s;
  const y = (ly - 410) * s;
  const a = (r * Math.PI) / 180;
  return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
};

/* ================================================================== S12 — Sat, Feb 20, night: the paddles, the photo, "Rematch?" */
export const SorryS12: React.FC<{dur: number}> = () => {
  const f = useF();
  const BT = BEN_TABLE;
  if (f < 124) {
    const zoom = 1.0 + 0.08 * ramp(f, 0, 124);
    const lay = ramp(f, 8, 24) * (1 - ramp(f, 56, 70));
    const phone = ramp(f, 72, 88);
    const pose = lerpPose(lerpPose({...POSES.stand, headTilt: 8}, {armF: [70, 30], armB: [60, 34], legF: [4, 0], legB: [-4, 0], lean: 24, headTilt: 16}, lay), {...POSES.holdPhone, armF: [60, 70], lean: 8, headTilt: 18}, phone);
    const shutter = f >= 110 && f < 113;
    return (
      <AbsoluteFill style={{background: '#12161c'}}>
        <Camera zoom={zoom} ox={620} oy={700}>
          <Layer>
            <BenKitchen f={f} night bare />
            {phone > 0.5 && <LightPool id="s12ph" x={720} y={600} rx={220} ry={180} color={COLD.screen} opacity={0.28} />}
            <StickFigure x={590} y={722} scale={3.6} {...BEN} pose={pose} eyes="half" brows={6} look={[6, 3]} glow={phone > 0.5 ? 'cyan' : 'rim'} glowStrength={0.7}
              itemF={phone > 0.5 ? <HandPhone glow={1} angle={-60} /> : undefined} />
            <WoodTable {...BT} color="#5a4632">
              {f > 26 && <PaddleFlat x={520} y={808} color={BLUE} s={1.0} rotate={-28} />}
              {f > 44 && <PaddleFlat x={690} y={808} color={GREEN} s={1.0} rotate={208} />}
            </WoodTable>
          </Layer>
        </Camera>
        {shutter && <AbsoluteFill style={{background: '#fff', opacity: 0.3}} />}
        <DateChip text="SAT · FEB 20" opacity={ramp(f, 2, 12) * (1 - ramp(f, 90, 104))} />
        {f > 36 && <SilenceMeter days={count(f, 40, 70, 119, 126)} opacity={ramp(f, 36, 46)} />}
        <Vignette strength={0.5} />
      </AbsoluteFill>
    );
  }
  // the insert: the message under the photo; the temptation; the thumb hovers… and sends
  const PX = 960;
  const PY = 560;
  const PS = 1.12;
  const PR = -3;
  const [bx, by] = phonePt(334, 742, PX, PY, PS, PR);
  const approach = ease(ramp(f, 236, 258));
  const doubt = ease(ramp(f, 288, 312)) * (1 - ease(ramp(f, 330, 354)));
  const press = Math.max(0, 1 - Math.abs(f - 378) / 6);
  const away = ease(ramp(f, 394, 420));
  const tremble = f > 256 && f < 372 ? Math.sin(f * 1.7) * 3 : 0;
  const tx = bx + 8 + (1 - approach) * 420 + doubt * 110 + away * 380 + tremble;
  const ty = by + 6 + (1 - approach) * 360 + doubt * 90 + away * 300;
  return (
    <AbsoluteFill style={{background: '#0d1118'}}>
      <Layer blur={14}>
        <BenKitchen f={f} night bare />
        <LightPool id="s12bg" x={960} y={540} rx={800} ry={560} color={COLD.screen} opacity={0.18} />
      </Layer>
      <Layer>
        <PhoneClose cx={PX} cy={PY} s={PS} rotate={PR} clock={<text x={30} y={42}>22:47</text>}>
          <RematchChat typed={ramp(f, 150, 236)} sent={ramp(f, 384, 400)} />
        </PhoneClose>
        <Thumb x={tx} y={ty} press={press} />
      </Layer>
      <Subtitle text="He started it." kind="excuse" x={500} y={380} from={262} to={318} />
      <Subtitle text="Let him go first." kind="excuse" x={1450} y={340} from={320} to={376} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ================================================================== S13 — Sun, Feb 21: the garage, 127 days, "I'm sorry." */
export const SorryS13Full: React.FC<{dur: number}> = () => {
  const f = useF();
  const k1 = ramp(f, 0, 330);
  const k2 = ease(ramp(f, 700, 790));
  const zoom = 1.0 + 0.04 * k1 + 0.1 * k2;
  const ox = 900 + 420 * k2;
  const oy = 600 - 40 * k2;
  const doorUp = ease(ramp(f, 340, 404));
  const openH = (D.y1 - D.y0) * doorUp;
  const sun = ramp(f, 0, 960);
  // Ben: waits at his end, gives up, hears the door, walks the long way round
  const dribble = f > 60 && f < 150;
  const putDown = ramp(f, 150, 160) * (1 - ramp(f, 162, 172));
  const paddleDown = f > 160;
  const checking = f > 174 && f < 252;
  const leaveT = ramp(f, 324, 376);
  const around = ramp(f, 540, 720);
  const path: [number, number, number][] = [[500, 704, 3.6], [720, 800, 3.8], [1250, 800, 3.8], [1340, 716, 3.6]];
  let [benX, benY, benS] = [600, 704, 3.6];
  if (f >= 324 && f < 540) {
    benX = 600 - 100 * leaveT;
  } else if (f >= 540) {
    [benX, benY, benS] = along(path, around);
  }
  const walking = (f > 324 && f < 376) || (f > 540 && f < 720);
  const ph = f * 0.26;
  const facing: 1 | -1 = f > 320 && f < 384 ? -1 : 1;
  let benPose: Pose = PADDLE_DOWN;
  if (walking) benPose = walkPose(ph);
  else if (dribble) benPose = {armF: [72 + 10 * Math.sin((f - 60) * 0.35), 12], armB: [-6, -4], legF: [4, 0], legB: [-4, 0], lean: 14, headTilt: 12};
  else if (f > 150 && f <= 174) benPose = lerpPose(PADDLE_DOWN, {...POSES.reachOut, lean: 16, armF: [86, 20]}, putDown);
  else if (checking) benPose = {...POSES.holdPhone, headTilt: 16 + 8 * ramp(f, 220, 240)};
  else if (f >= 252 && f <= 324) benPose = {...POSES.stand, armF: [8, 6], armB: [-4, -2], headTilt: 14};
  else if (f > 720) benPose = {...POSES.stand, headTilt: f > 730 && f < 800 ? 6 : 2};
  const benEyes = f > 404 && f < 440 ? 'wide' : f > 720 && f < 900 ? 'sad' : f > 900 ? 'happy' : f > 190 && f < 404 ? 'half' : 'open';
  // Leo: revealed by the door, steps in, waits on his side
  const leoIn = ease(ramp(f, 600, 640));
  const leoX = 1500 - 20 * leoIn;
  const leoY = 665 + 25 * leoIn;
  const leoS = 3.3 + 0.2 * leoIn;
  const leoEyes = f > 900 ? 'happy' : f > 790 ? 'sad' : 'open';
  // the ball Ben dribbles while he waits
  const dribY = 690 - Math.abs(Math.sin(((f - 60) * Math.PI) / 18)) * 46;
  // sunlight through the door windows, crawling across the floor while the door is shut
  const shafts = [0, 1, 2, 3].map((k) => {
    const wx = D.x0 + 40 + k * 120;
    const sx = -300 - 220 * sun;
    return `${wx + sx},820 ${wx + 80 + sx},820 ${wx + 80 + sx - 180},990 ${wx + sx - 180},990`;
  });
  const crack = ramp(f, 735, 800);
  const collapse = ramp(f, 812, 932);
  const [bsx, bsy] = scr(benX + 20, benY - 252, zoom, ox, oy);
  const [lsx, lsy] = scr(leoX - 20, leoY - 236, zoom, ox, oy);
  return (
    <AbsoluteFill style={{background: '#221f1b'}}>
      <Camera zoom={zoom} ox={ox} oy={oy}>
        <Layer>
          <MomGarage day doorUp={doorUp} f={f} sun={0.2 + 0.6 * sun} />
          {doorUp < 1 && shafts.map((p, i) => <polygon key={i} points={p} fill="#e6ecf0" opacity={0.1 * (1 - doorUp)} />)}
          {/* Leo outside, revealed under the rising door */}
          <defs>
            <clipPath id="s13open"><rect x={D.x0} y={D.y1 - openH} width={D.x1 - D.x0} height={openH + 400} /></clipPath>
          </defs>
          {doorUp > 0.02 && (
            <g clipPath={f < 600 ? 'url(#s13open)' : undefined}>
              <StickFigure x={leoX} y={leoY} scale={leoS} {...LEO} facing={-1} pose={{...POSES.stand, headTilt: f > 790 ? 6 : 0}} eyes={leoEyes} brows={f > 790 && f < 900 ? 10 : 5} look={[6, 0]} glow="rim" glowStrength={1} />
            </g>
          )}
          <PingPongTable g={GT} id="s13f" light={0.5} />
          <PaddleFlat x={1210} y={690} color={GREEN} s={1.05} rotate={-12} />
          {paddleDown && <PaddleFlat x={770} y={694} color={BLUE} s={1.0} rotate={8} />}
          {dribble && <Ball x={772} y={dribY} r={6} />}
          <BrickWall {...WALL_GARAGE} bricks={127} warm={0.6} crack={crack} collapse={collapse} clipTop={76} id="s13fw" />
          <g transform={`translate(0 ${walking ? walkBob(ph) : 0})`}>
            <StickFigure x={benX} y={benY} scale={benS} {...BEN} facing={facing} pose={benPose} eyes={benEyes} brows={f > 720 && f < 900 ? 12 : f > 190 && f < 404 ? 8 : 2}
              look={[6, checking || (f >= 252 && f <= 324) ? 3 : 0]} glow={checking ? 'cyan' : 'amber'} glowStrength={0.6}
              itemF={checking ? <HandPhone glow={1} angle={-30} /> : !paddleDown && !walking ? <Paddle color={BLUE} angle={dribble ? 100 : 160} /> : undefined} />
          </g>
        </Layer>
      </Camera>
      <Subtitle text="Hey." x={bsx} y={bsy} from={432} to={482} />
      <Subtitle text="Hey." x={lsx} y={lsy} from={488} to={538} />
      <Subtitle text="I'm sorry." x={bsx} y={bsy} from={732} to={792} />
      <Subtitle text="I'm sorry too." x={lsx} y={lsy} from={802} to={866} />
      <DateChip text="SUN · FEB 21" opacity={ramp(f, 2, 12) * (1 - ramp(f, 90, 104))} />
      <SilenceMeter days={127} roll={ramp(f, 836, 886)} tumble={ramp(f, 836, 876)} warm={ramp(f, 870, 890)} opacity={ramp(f, 0, 12) * (1 - ramp(f, 920, 950))} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ================================================================== S14 — the hug, "Rematch?", the rally is back */
export const SorryS14: React.FC<{dur: number}> = () => {
  const f = useF();
  const rallyCut = f >= 276;
  if (!rallyCut) {
    const zoom = 1.25 + 0.03 * ramp(f, 0, 276);
    const OX = 1400;
    const OY = 600;
    const slapB = swing(f, 40, 5) + swing(f, 54, 5);
    const slapL = swing(f, 66, 5) + swing(f, 80, 5);
    const part = ease(ramp(f, 110, 140));
    const reach = ramp(f, 140, 156) * (1 - ramp(f, 156, 168));
    const hasPaddle = f > 156;
    const up = ramp(f, 166, 180);
    const hug = (k: number): Pose => ({...POSES.hugFront, armF: [84 + 40 * k, 56 - 40 * k]});
    const benPose: Pose = part < 1 ? lerpPose(hug(slapB), {...POSES.stand, armF: [20, 30]}, part) : {...POSES.stand, armF: [20, 30], headTilt: f > 228 && f < 272 ? 8 * Math.sin((f - 228) * 0.3) : 0};
    const leoPose: Pose = part < 1 ? lerpPose(hug(slapL), POSES.stand, part) : lerpPose(lerpPose(POSES.stand, {...POSES.reachOut, armF: [92, 24], lean: 20}, reach), {...POSES.stand, armF: [120, 20]}, up);
    const dust = 1 - ramp(f, 0, 150);
    const [bsx, bsy] = scr(1340, 466, zoom, OX, OY);
    const [lsx, lsy] = scr(1470, 452, zoom, OX, OY);
    return (
      <AbsoluteFill style={{background: '#221f1b'}}>
        <Camera zoom={zoom} ox={OX} oy={OY}>
          <Layer>
            <MomGarage day doorUp={1} f={f} sun={0.85} />
            <PingPongTable g={GT} id="s14a" light={0.6} />
            {!hasPaddle && <PaddleFlat x={1210} y={690} color={GREEN} s={1.05} rotate={-12} />}
            <PaddleFlat x={770} y={694} color={BLUE} s={1.0} rotate={8} />
            {dust > 0 && Array.from({length: 30}).map((_, i) => {
              const px = 980 + ((i * 53) % 160) - 30 + Math.sin(f * 0.03 + i) * 20;
              const py = 300 + ((i * 97) % 420) + f * 0.6 * ((i % 3) + 1) * 0.3;
              return <circle key={i} cx={px} cy={py} r={2 + (i % 4)} fill="#ffd9a0" opacity={0.7 * dust} />;
            })}
            <StickFigure x={1360 - 30 * part} y={716} scale={3.6} {...BEN} pose={benPose} eyes={f < 120 ? 'closed' : 'happy'} brows={f < 120 ? 6 : 0} look={[6, 0]} glow="amber" glowStrength={0.7} />
            <StickFigure x={1446 + 34 * part} y={700} scale={3.5} {...LEO} facing={-1} pose={leoPose} eyes={f < 120 ? 'closed' : 'happy'} brows={f < 120 ? 6 : -2} look={[6, 0]} glow="amber" glowStrength={0.7}
              itemF={hasPaddle ? <Paddle color={GREEN} angle={up > 0.5 ? 0 : 160} /> : undefined} />
          </Layer>
        </Camera>
        <Subtitle text="Rematch?" x={lsx} y={lsy} from={172} to={224} />
        <Subtitle text="Rematch." x={bsx} y={bsy} from={230} to={274} />
        <Vignette strength={0.38} />
      </AbsoluteFill>
    );
  }
  // the rally: faster, laughing; Mom in the house door
  const r = f - 276;
  const zoom = 1.0 + 0.03 * ramp(r, 0, 84);
  const t = r / 20;
  const ball = rally(t, HIT.xA, HIT.xB, HIT.y, HIT.top, 60);
  const benK = Math.max(0, 1 - Math.abs(((t + 1) % 2) - 1) * 5);
  const leoK = Math.max(0, 1 - Math.abs((t % 2) - 1) * 5);
  const door = ramp(r, 4, 20);
  return (
    <AbsoluteFill style={{background: '#221f1b'}}>
      <Camera zoom={zoom} ox={1000} oy={620}>
        <Layer>
          <MomGarage day doorUp={1} f={f} sun={0.9} sideDoor={door} />
          {door > 0 && <rect x={1732} y={312} width={146 * door} height={488} fill="#ffcf8a" opacity={0.9} />}
          {door > 0.8 && (
            <StickFigure x={1805} y={681} scale={3.4} {...MOM} facing={-1} pose={clapPose({...POSES.clap, armF: [50, 80], armB: [44, 86]}, f, 0, 0.5)} eyes="happy" look={[7, 0]} glow="amber" glowStrength={0.8} />
          )}
          <PingPongTable g={GT} id="s14b" light={0.6} />
          <StickFigure x={600} y={704} scale={3.6} {...BEN} pose={lerpPose(POSES.paddleReady, POSES.forehand, benK)} eyes="happy" look={[6, 0]} glow="amber" glowStrength={0.6} itemF={<Paddle color={BLUE} angle={30 + benK * 40} />} />
          <StickFigure x={1480} y={704} scale={3.6} {...LEO} facing={-1} pose={lerpPose(POSES.paddleReady, POSES.forehand, leoK)} eyes="happy" look={[6, 0]} glow="amber" glowStrength={0.6} itemF={<Paddle color={GREEN} angle={30 + leoK * 40} />} />
          <Ball x={ball.x} y={ball.y} />
        </Layer>
      </Camera>
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/* ================================================================== S15 — the boys in the house door: "Sorry." "Sorry." */
export const SorryS15: React.FC<{dur: number}> = () => {
  const f = useF();
  const zoom = 2.0 + 0.6 * ease(ramp(f, 0, 70));
  const OX = 1920;
  const OY = 700;
  const t = f / 20 + 0.5;
  const ball = rally(t, HIT.xA, HIT.xB, HIT.y, HIT.top, 60);
  const leoK = Math.max(0, 1 - Math.abs((t % 2) - 1) * 5);
  const maxIn = ease(ramp(f, 0, 30));
  const theoIn = ease(ramp(f, 8, 40));
  const run = ramp(f, 156, 210);
  const running = f > 156;
  const maxX = running ? 1790 - 520 * run : 1880 - 90 * maxIn;
  const theoX = running ? 1835 - 470 * run : 1900 - 65 * theoIn;
  const lift = 80 * run;
  const theoReach = ramp(f, 46, 60) * (1 - ramp(f, 150, 158));
  const maxTurn = f > 104 && !running;
  const maxReach = ramp(f, 108, 122) * (1 - ramp(f, 150, 158));
  const shake = f > 122 && f < 150 ? Math.sin(f * 0.9) * 8 : 0;
  const ph = f * 0.5;
  const [tsx, tsy] = scr(theoX, 614, zoom, OX, OY);
  const [msx, msy] = scr(maxX, 584, zoom, OX, OY);
  return (
    <AbsoluteFill style={{background: '#221f1b'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <MomGarage day doorUp={1} f={f} sun={0.9} sideDoor={1} />
          <rect x={1732} y={312} width={146} height={488} fill="#ffcf8a" opacity={0.9} />
          <PingPongTable g={GT} id="s15" light={0.6} />
          <StickFigure x={1480} y={704} scale={3.6} {...LEO} facing={-1} pose={lerpPose(POSES.paddleReady, POSES.forehand, leoK)} eyes="happy" look={[6, 0]} glow="amber" glowStrength={0.6} itemF={<Paddle color={GREEN} angle={30 + leoK * 40} />} />
          <Ball x={ball.x} y={ball.y} />
          <defs>
            <clipPath id="s15door"><rect x={1732} y={300} width={146} height={500} /></clipPath>
          </defs>
          <g clipPath="url(#s15door)">
            <StickFigure x={1812} y={663} scale={3.1} {...MOM} facing={-1} pose={clapPose({...POSES.clap, armF: [50, 80], armB: [44, 86]}, f, 0, 0.4)} eyes="happy" look={[5, 3]} glow="amber" glowStrength={0.8} />
          </g>
          <g clipPath={running ? undefined : 'url(#s15door)'}>
            <g transform={`translate(0 ${running ? walkBob(ph) : 0})`}>
              <StickFigure x={maxX} y={739 + lift} scale={3.6 + 0.4 * run} {...MAX} facing={maxTurn ? 1 : -1} pose={running ? walkPose(ph, {lean: 10}) : {...lerpPose(POSES.stand, POSES.reachOut, maxReach), armF: [78 * maxReach + 6 + shake * maxReach, 10]}}
                eyes={f > 140 ? 'happy' : 'half'} brows={f > 140 ? 0 : 6} look={[6, 0]} glow="amber" glowStrength={0.6} />
            </g>
            <g transform={`translate(0 ${running ? walkBob(ph + 1.2) : 0})`}>
              <StickFigure x={theoX} y={748 + lift} scale={3.6 * THEO_SCALE + 0.35 * run} {...THEO} facing={-1} pose={running ? walkPose(ph + 1.2, {lean: 10}) : {...lerpPose(POSES.stand, POSES.reachOut, theoReach), armF: [78 * theoReach + 6 + shake * theoReach, 10]}}
                eyes={f > 100 ? 'happy' : 'sad'} brows={f > 100 ? 0 : 10} look={[6, 0]} glow="amber" glowStrength={0.6} />
            </g>
          </g>
        </Layer>
      </Camera>
      <Subtitle text="Sorry." x={Math.min(tsx, 1800)} y={tsy} from={54} to={102} />
      <Subtitle text="Sorry." x={Math.min(msx, 1760) - 30} y={msy} from={108} to={152} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ================================================================== S16 — Sun, May 9: the old bricks become Mom's barbecue */
export const SorryS16: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.04 * ramp(f, 0, dur);
  const cyc = f % 150;
  const toBbq = cyc < 70;
  const putting = cyc >= 70 && cyc < 85;
  const benX = toBbq ? 640 + 510 * (cyc / 70) : putting ? 1150 : 1150 - 510 * ((cyc - 85) / 65);
  const benWalk = !putting;
  const ph = f * 0.28;
  const layK = Math.max(0, Math.sin((f % 30) / 30 * Math.PI));
  const built = 0.22 + 0.78 * ramp(f, 20, 270);
  const maxX = 700 + 500 * ramp(f, 0, 180);
  const theoX = 760 + 480 * ramp(f, 60, 240);
  const maxWalk = f < 180;
  const theoWalk = f > 60 && f < 240;
  return (
    <AbsoluteFill style={{background: '#7fa8d8'}}>
      <Camera zoom={zoom} ox={960} oy={760}>
        <Layer>
          <Garden f={f} dusk={0} day={0.8} />
          <BrickPile x={520} y={1000} n={Math.round(27 - 17 * ramp(f, 0, 280))} s={1.1} />
          <g transform={`translate(0 ${maxWalk ? walkBob(ph + 0.8) : 0})`}>
            <StickFigure x={maxX} y={850} scale={3.5} {...MAX} pose={maxWalk ? walkPose(ph + 0.8, {armF: [56, 40]}) : {...POSES.stand, armF: [30, 40]}} eyes="happy" look={[6, 1]} glow="amber" glowStrength={0.4}
              itemF={maxWalk ? <HandBrick small /> : undefined} />
          </g>
          <g transform={`translate(0 ${theoWalk ? walkBob(ph + 2.1) : 0})`}>
            <StickFigure x={theoX} y={856} scale={3.5 * THEO_SCALE} {...THEO} pose={theoWalk ? walkPose(ph + 2.1, {armF: [56, 40]}) : {...POSES.stand, armF: [30, 40]}} eyes="happy" look={[6, 1]} glow="amber" glowStrength={0.4}
              itemF={theoWalk ? <HandBrick small /> : undefined} />
          </g>
          <Barbecue x={1320} y={1000} s={1.05} f={f} built={built} glow={0} food={false} />
          <StickFigure x={1470} y={913} scale={3.6} {...LEO} facing={-1} pose={{...POSES.kneelLay, armF: [80 - 30 * layK, 20 + 20 * layK]}} eyes="happy" look={[6, 2]} glow="amber" glowStrength={0.5}
            itemF={layK > 0.3 ? <HandBrick /> : undefined} />
          <g transform={`translate(0 ${benWalk ? walkBob(ph) : 0})`}>
            <StickFigure x={benX} y={852} scale={3.6} {...BEN} facing={toBbq || putting ? 1 : -1} pose={putting ? {...POSES.carry, lean: 24, headTilt: 14} : toBbq ? walkPose(ph, {armF: [62, 34], armB: [56, 40]}) : walkPose(ph)}
              eyes="happy" look={[6, 1]} glow="amber" glowStrength={0.5} itemF={toBbq || (putting && cyc < 78) ? <HandBrick n={3} /> : undefined} />
          </g>
        </Layer>
      </Camera>
      <DateChip text="SUN · MAY 9" opacity={ramp(f, 2, 12) * (1 - ramp(f, 90, 104))} />
      <Vignette strength={0.3} />
    </AbsoluteFill>
  );
};

/* ================================================================== the garden party (S17, S18) */
const G2: TableGeo = {x: 1090, y: 752, len: 300, dx: 80, dy: 42, h: 92};

const GardenParty: React.FC<{f: number; dusk: number; wildAt?: number}> = ({f, dusk, wildAt}) => {
  const wild = wildAt !== undefined && f >= wildAt && f < wildAt + 104;
  const P = 44;
  const rf = wildAt !== undefined && f >= wildAt + 104 ? f - wildAt - 104 : f;
  const rally2 = (rf % P) / P;
  const half = rally2 < 0.5;
  const k = half ? rally2 * 2 : (rally2 - 0.5) * 2;
  let bx = half ? 1080 + k * 380 : 1460 - k * 380;
  let by = 668 - Math.sin(k * Math.PI) * 70;
  if (wild && wildAt !== undefined) {
    const w = ramp(f, wildAt, wildAt + 30);
    bx = 1080 - 600 * w;
    by = 668 - 520 * w + 300 * w * w;
  }
  const laugh = wild && wildAt !== undefined && f > wildAt + 24;
  const maxHit = !wild && half && k < 0.15 ? 1 - k / 0.15 : 0;
  const theoHit = !wild && !half && k < 0.15 ? 1 - k / 0.15 : 0;
  const bob = laugh ? Math.abs(Math.sin(f * 0.5)) * -6 : 0;
  return (
    <>
      <Garden f={f} dusk={dusk} />
      <PingPongTable g={G2} id="gpT" light={0.6} />
      <StickFigure x={1042} y={737 + bob} scale={2.3} {...MAX} pose={laugh ? POSES.shrug : lerpPose(POSES.paddleReady, POSES.forehand, maxHit)} eyes="happy" glow="amber" glowStrength={0.5} itemF={<Paddle color={BLUE} angle={laugh ? 10 : 30 + 40 * maxHit} />} />
      <StickFigure x={1478} y={741 + bob} scale={2.3 * THEO_SCALE} {...THEO} facing={-1} pose={laugh ? POSES.armsUp : lerpPose(POSES.paddleReady, POSES.forehand, theoHit)} eyes="happy" glow="amber" glowStrength={0.5} itemF={<Paddle color={GREEN} angle={30 + 40 * theoHit} />} />
      {(!wild || (wildAt !== undefined && f < wildAt + 34)) && <Ball x={bx} y={by} r={5} />}
      <Chair x={322} y={1040} facing={1} />
      <Chair x={872} y={1040} facing={-1} />
      <LongTable x0={360} x1={820} y={850} dx={80} dy={46} places={[{x: 400, food: 0.6}, {x: 560, food: 0.7}, {x: 700, food: 0.5}]} />
      <StickFigure x={306} y={878} scale={3.4} {...MOM} pose={{...POSES.sitTable, armF: [40, 60], armB: [34, 66]}} eyes="happy" look={[7, -1]} glow="amber" glowStrength={0.7} />
      <StickFigure x={888} y={878} scale={3.4} {...LEO} facing={-1} pose={{...POSES.guitar, armF: [12 + 10 * Math.max(0, Math.sin(f * 0.25)), 22], armB: [62, 8]}} eyes="happy" look={[6, 2]} glow="amber" glowStrength={0.7} />
      <Guitar x={846} y={848} s={0.86} angle={-64} body="#b77a45" />
      <StickFigure x={1772} y={822} scale={3.5} {...BEN} facing={-1} pose={{armF: [70 + 8 * Math.sin(f * 0.08), 30], armB: [30, 40], legF: [4, 0], legB: [-4, 0], lean: 6, headTilt: 10}} eyes="happy" look={[6, 3]} glow="amber" glowStrength={0.8} itemF={<Tongs angle={170} />} />
      <Barbecue x={1700} y={1004} s={1.05} f={f} />
    </>
  );
};

/* S17 — evening, string lights, one long table, no wall. After a wild shot: "Sorry!" */
export const SorryS17Full: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.04 * ramp(f, 0, dur);
  const [sx, sy] = scr(1042, 600, zoom, 960, 640);
  return (
    <AbsoluteFill style={{background: '#2c2f5c'}}>
      <Camera zoom={zoom} ox={960} oy={640}>
        <Layer>
          <GardenParty f={f} dusk={0.45 + 0.1 * ramp(f, 0, dur)} wildAt={196} />
        </Layer>
      </Camera>
      <Subtitle text="Sorry!" x={sx} y={sy} from={226} to={292} />
      <Vignette strength={0.32} />
    </AbsoluteFill>
  );
};

/* S18 — the final wide: pull back over the garden at dusk, hold. */
export const SorryS18: React.FC<{dur: number}> = () => {
  const f = useF();
  const zoom = 1.45 - 0.45 * ease(ramp(f, 0, 150));
  return (
    <AbsoluteFill style={{background: '#2c2f5c'}}>
      <Camera zoom={zoom} ox={1700} oy={880}>
        <Layer>
          <GardenParty f={f + 400} dusk={0.6 + 0.2 * ramp(f, 0, 240)} />
        </Layer>
      </Camera>
      <Vignette strength={0.36} />
    </AbsoluteFill>
  );
};

