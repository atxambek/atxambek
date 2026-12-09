import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose, POSES, StickFigure, walkBob, walkPose} from '../characters/StickFigure';
import {DateChip} from '../later/hud';
import {ease, ramp, useF} from '../time';
import {Camera, Layer, Subtitle, usePush, Vignette} from '../ui/UI';
import {clapPose, rally, SIT_CHEER, swing, trail} from './anim';
import {BEN, BLUE, GREEN, LEO, MAX, MOM, THEO, THEO_SCALE} from './cast';
import {GARAGE_TABLE, lerpPose, PADDLE_DOWN} from './frames';
import {Ball, Balloon, Cake, Chair, NumberBalloons, Paddle, PaddleFlat, PingPongTable} from './props';
import {CarRear, scr, ScoreCards} from './props2';
import {DINING, LongTable, MomDining, MomGarage, OldSofa} from './sets';
import {Driveway, Rain} from './sets2';

/**
 * SORRY — Act 1: the fight (Sat, Oct 17, 2026). S5 lives in frames.tsx (it was a style frame).
 * All timings are base frames (30 fps).
 */

const GT = GARAGE_TABLE;
/** Where the players' paddles meet the ball (Ben at x 600, Leo at x 1480, scale 3.6). */
export const HIT = {xA: 734, xB: 1346, y: 596, top: GT.y - GT.dy / 2};
/** Paddle-ready pose with a forehand pulse k (0..1). */
const hitPose = (k: number): Pose => lerpPose(POSES.paddleReady, POSES.forehand, k);

/** The boys on the old sofa (shared by the garage shots). */
const SofaBoys: React.FC<{f: number; mood: 'cheer' | 'watch' | 'sad'; look?: number; tilt?: number}> = ({f, mood, look = 6, tilt = 0}) => {
  const cheerMax = mood === 'cheer' && Math.sin(f * 0.25) > -0.2;
  const cheerTheo = mood === 'cheer' && Math.sin(f * 0.25 + 2.2) > -0.2;
  const eyes = mood === 'sad' ? 'sad' : 'happy';
  return (
    <>
      <OldSofa x={50} y={842} w={360} />
      <StickFigure x={150} y={726 + (cheerMax ? -6 : 0)} scale={3.3} {...MAX} pose={cheerMax ? SIT_CHEER : {...POSES.sitLookUp, headTilt: -4 + tilt}} eyes={eyes} brows={mood === 'sad' ? 10 : 0} look={[look, -2]} glow="amber" glowStrength={0.4} />
      <StickFigure x={292} y={730 + (cheerTheo ? -6 : 0)} scale={3.3 * THEO_SCALE} {...THEO} pose={cheerTheo ? SIT_CHEER : {...POSES.sitLookUp, headTilt: -4 + tilt}} eyes={eyes} brows={mood === 'sad' ? 12 : 0} look={[look, -2]} glow="amber" glowStrength={0.4} />
    </>
  );
};

/* ================================================================== S1 — the birthday: Mom blows out the candles */
export const SorryS01: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = usePush(dur, 1.0, 1.04);
  const blow = ramp(f, 80, 100) * (1 - ramp(f, 130, 150));
  const flame = 1 - ramp(f, 100, 116);
  const clapping = f > 116;
  const sing = f < 100 ? Math.sin(f * 0.12) * 4 : 0;
  const T = DINING;
  const momPose = lerpPose({...POSES.sitTable, headTilt: -2}, {...POSES.sitTable, lean: 16, headTilt: 10, armF: [30, 50], armB: [24, 56]}, blow);
  const stand: Pose = {...POSES.stand, armF: [20, 60], armB: [14, 66]};
  const far = (base: Pose, i: number): Pose => (clapping ? clapPose(POSES.clap, f, i) : {...base, headTilt: sing * (i % 2 ? 1 : -1)});
  return (
    <AbsoluteFill style={{background: '#1e140d'}}>
      <Camera zoom={zoom} ox={800} oy={560}>
        <Layer>
          <MomDining mode="party" f={f} />
          <NumberBalloons x={700} y={130} s={0.9} f={f} />
          {[[470, 250, '#e0635a'], [560, 200, '#ffcc4a'], [1130, 180, '#c74a7a'], [1700, 260, BLUE], [1790, 220, GREEN]].map(([bx, by, c], i) => (
            <Balloon key={i} x={bx as number} y={by as number} color={c as string} f={f} i={i} />
          ))}
          {/* far side: Ben, Max (kneeling on his chair), Theo, Leo, all turned to Mom */}
          <StickFigure x={600} y={720} scale={3.4} {...BEN} facing={-1} pose={far(stand, 0)} eyes={clapping ? 'happy' : 'closed'} look={[6, 0]} glow="amber" glowStrength={0.6} />
          <StickFigure x={820} y={684} scale={3.4} {...MAX} facing={-1} pose={far(stand, 1)} eyes="happy" look={[6, 0]} glow="amber" glowStrength={0.6} />
          <StickFigure x={1000} y={694} scale={3.4 * THEO_SCALE} {...THEO} facing={-1} pose={far(stand, 2)} eyes="happy" look={[6, 0]} glow="amber" glowStrength={0.6} />
          <StickFigure x={1240} y={720} scale={3.4} {...LEO} facing={-1} pose={far(stand, 3)} eyes={clapping ? 'happy' : 'closed'} look={[6, 0]} glow="amber" glowStrength={0.6} />
          <Chair x={300} y={880} facing={1} />
          <Chair x={1626} y={880} facing={-1} />
          <StickFigure x={292} y={706} scale={3.4} {...MOM} pose={momPose} eyes={f < 80 || f > 120 ? 'happy' : 'closed'} look={[7, 1]} glow="amber" glowStrength={0.8} />
          <LongTable cloth="#efe6d6" places={[{x: 520, food: 0.3}, {x: 760}, {x: 960}, {x: 1200, food: 0.3}, {x: 1420}]}>
            <Cake x={T.tx0 + 125} y={T.tableY - 34} s={0.7} flame={flame} f={f} />
            {flame < 1 && f < 180 && Array.from({length: 4}).map((_, i) => {
              const k = ramp(f, 104 + i * 4, 170 + i * 4);
              return k > 0 && k < 1 ? <circle key={i} cx={T.tx0 + 125 - 21 + i * 14 + Math.sin(f * 0.1 + i) * 8 * k} cy={T.tableY - 34 - 100 - k * 120} r={4 + k * 10} fill="#e8e2d8" opacity={0.35 * (1 - k)} /> : null;
            })}
          </LongTable>
        </Layer>
      </Camera>
      <DateChip text="SAT · OCT 17" opacity={ramp(f, 4, 16) * (1 - ramp(f, 110, 125))} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ================================================================== S2 — the garage: the paddles, the boast */
export const SorryS02: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.04 + 0.05 * ramp(f, 0, dur);
  const OX = 960;
  const OY = 620;
  const benGrab = ramp(f, 26, 44);
  const leoGrab = ramp(f, 34, 52);
  const benHas = f > 40;
  const leoHas = f > 48;
  const reach: Pose = {armF: [86, 20], armB: [-8, -4], legF: [6, 0], legB: [-6, 0], lean: 18, headTilt: 10};
  const spin = f > 70 && f < 140 ? Math.sin((f - 70) * 0.5) * 40 : 0;
  const ready = ramp(f, 214, 234);
  // Leo serves at 250, the rally begins
  const t = Math.max(0, (f - 250) / 26);
  const ball = rally(t, HIT.xB, HIT.xA, HIT.y, HIT.top);
  const benK = f > 250 ? swing(f, 250 + 26) : 0;
  const leoK = swing(f, 250) + swing(f, 250 + 52);
  const benPose = f < 44 ? lerpPose(PADDLE_DOWN, reach, benGrab * (1 - ramp(f, 40, 52))) : lerpPose({...POSES.stand, armF: [40, 70], armB: [-6, -4]}, hitPose(benK), ready);
  const leoPose = f < 52 ? lerpPose(PADDLE_DOWN, reach, leoGrab * (1 - ramp(f, 48, 60))) : lerpPose({...POSES.stand, armF: [40, 70], armB: [-6, -4], headTilt: -6}, hitPose(leoK), ready);
  const [bsx, bsy] = scr(620, 450, zoom, OX, OY);
  const [lsx, lsy] = scr(1460, 450, zoom, OX, OY);
  return (
    <AbsoluteFill style={{background: '#150f0a'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <MomGarage f={f} />
          <SofaBoys f={f} mood={f > 60 && f < 220 ? 'cheer' : 'watch'} />
          <PingPongTable g={GT} id="s2" />
          {!benHas && <PaddleFlat x={770} y={694} color={BLUE} s={1.0} rotate={8} />}
          {!leoHas && <PaddleFlat x={1210} y={690} color={GREEN} s={1.05} rotate={-12} />}
          <StickFigure x={600} y={704} scale={3.6} {...BEN} pose={benPose} eyes={f > 70 && f < 150 ? 'happy' : 'open'} brows={-4} look={[6, 0]} glow="amber" glowStrength={0.55}
            itemF={benHas ? <Paddle color={BLUE} angle={20 + spin} /> : undefined} />
          <StickFigure x={1480} y={704} scale={3.6} {...LEO} facing={-1} pose={leoPose} eyes={f > 150 && f < 220 ? 'half' : 'open'} brows={-8} look={[6, 0]} glow="amber" glowStrength={0.55}
            itemF={leoHas ? <Paddle color={GREEN} angle={20} /> : undefined} />
          {f > 244 && <Ball x={f < 250 ? HIT.xB : ball.x} y={f < 250 ? HIT.y - (250 - f) * 4 : ball.y} />}
        </Layer>
      </Camera>
      <Subtitle text="Ready to lose again?" x={bsx} y={bsy} from={72} to={140} />
      <Subtitle text="Not this year." x={lsx} y={lsy} from={148} to={212} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ================================================================== S3 — the rally: close shots, 9 : 9 → 10 : 10 */
export const SorryS03: React.FC<{dur: number}> = () => {
  const f = useF();
  const t = f / 30 + 0.4;
  const ball = rally(t, HIT.xA, HIT.xB, HIT.y, HIT.top, 70);
  const pos = (ff: number): [number, number] => {
    const b = rally(ff / 30 + 0.4, HIT.xA, HIT.xB, HIT.y, HIT.top, 70);
    return [b.x, b.y];
  };
  // swing pulses whenever the ball reaches a paddle
  const benK = Math.max(0, 1 - Math.abs(((t + 1) % 2) - 1) * 5);
  const leoK = Math.max(0, 1 - Math.abs((t % 2) - 1) * 5);
  const cut = f < 72 ? 'A' : f < 117 ? 'B' : f < 162 ? 'C' : f < 216 ? 'D' : 'E';
  const view: Record<string, {zoom: number; ox: number; oy: number; dx: number; dy: number}> = {
    A: {zoom: 1.9 + 0.04 * ramp(f, 0, 72), ox: 1010, oy: 640, dx: 0, dy: 0},
    B: {zoom: 3.4, ox: 641, oy: 500, dx: 319, dy: 60},
    C: {zoom: 3.4, ox: 1439, oy: 500, dx: -479, dy: 60},
    D: {zoom: 2.6, ox: 222, oy: 634, dx: 738, dy: -60},
    E: {zoom: 1, ox: 960, oy: 540, dx: 0, dy: 0},
  };
  const v = view[cut];
  if (cut === 'E') {
    const tl = ramp(f, 226, 240);
    const tr = ramp(f, 248, 262);
    return (
      <AbsoluteFill style={{background: '#150f0a'}}>
        <Layer blur={14}>
          <MomGarage f={f} />
          <PingPongTable g={GT} id="s3e" />
        </Layer>
        <Layer>
          <ScoreCards x={960} y={560} s={1.5} l={[9, 10]} r={[9, 10]} tl={tl} tr={tr} />
        </Layer>
        <Vignette strength={0.45} />
      </AbsoluteFill>
    );
  }
  const kidLook = ball.x < 1000 ? 2 : 9;
  const kidTilt = ball.x < 1000 ? 4 : -6;
  return (
    <AbsoluteFill style={{background: '#150f0a'}}>
      <Camera zoom={v.zoom} ox={v.ox} oy={v.oy} dx={v.dx} dy={v.dy}>
        <Layer>
          <MomGarage f={f} />
          <SofaBoys f={f} mood="watch" look={kidLook} tilt={kidTilt} />
          <PingPongTable g={GT} id="s3" />
          <StickFigure x={600} y={704} scale={3.6} {...BEN} pose={hitPose(benK)} eyes="open" brows={-10} look={[ball.x < 1000 ? 4 : 7, 1]} glow="amber" glowStrength={0.55} itemF={<Paddle color={BLUE} angle={30 + benK * 40} />} />
          <StickFigure x={1480} y={704} scale={3.6} {...LEO} facing={-1} pose={hitPose(leoK)} eyes="open" brows={-10} look={[ball.x > 1000 ? 4 : 7, 1]} glow="amber" glowStrength={0.55} itemF={<Paddle color={GREEN} angle={30 + leoK * 40} />} />
          <Ball x={ball.x} y={ball.y} trail={trail(pos, f)} />
        </Layer>
      </Camera>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ================================================================== S4 — the smash that clips the edge */
export const SorryS04: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.1 + 0.03 * ramp(f, 0, dur);
  const OX = 1000;
  const OY = 620;
  // rally until 48 (the ball arrives at Ben), then the smash
  const t = f / 24;
  const rallying = f < 48;
  const b = rally(t, HIT.xB, HIT.xA, HIT.y, HIT.top);
  const back = ramp(f, 40, 52);
  const hit = ramp(f, 52, 58);
  const edge = {x: GT.x + GT.len + GT.dx * 0.22, y: GT.y - GT.dy * 0.22};
  let bx: number;
  let by: number;
  if (rallying) {
    bx = b.x;
    by = b.y;
  } else if (f < 66) {
    const k = ramp(f, 54, 66);
    bx = HIT.xA + (edge.x - HIT.xA) * k;
    by = HIT.y - 40 + (edge.y - (HIT.y - 40)) * k * k - 60 * Math.sin(k * Math.PI) * 0.3;
  } else if (f < 84) {
    const k = ramp(f, 66, 84);
    bx = edge.x + 330 * k;
    by = edge.y - 70 * Math.sin(k * Math.PI * 0.9) + 160 * k * k;
  } else {
    const k = ramp(f, 84, 130);
    bx = edge.x + 330 + 260 * ease(k);
    by = 880 - Math.abs(Math.sin(k * Math.PI * 3)) * 60 * (1 - k);
  }
  const spark = Math.max(0, 1 - Math.abs(f - 66) / 6);
  const win = ramp(f, 74, 90);
  const benPose = f < 40 ? hitPose(swing(f, 24)) : f < 74 ? lerpPose(lerpPose(POSES.paddleReady, POSES.backswing, back), {...POSES.forehand, lean: 18}, hit) : lerpPose({...POSES.forehand, lean: 18}, f < 200 ? POSES.armsUp : POSES.shrug, win);
  const leoMiss = ramp(f, 64, 72);
  const leoPoint = ramp(f, 146, 158);
  const leoPose = f < 60 ? hitPose(swing(f, 0) + swing(f, 48 - 24 * 0)) : f < 146 ? lerpPose(POSES.paddleReady, POSES.forehand, leoMiss * (1 - ramp(f, 80, 96))) : lerpPose(POSES.paddleReady, POSES.point, leoPoint);
  const [bsx, bsy] = scr(620, 444, zoom, OX, OY);
  const [lsx, lsy] = scr(1460, 444, zoom, OX, OY);
  return (
    <AbsoluteFill style={{background: '#150f0a'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <MomGarage f={f} />
          <SofaBoys f={f} mood={f > 70 && f < 150 ? 'cheer' : 'watch'} />
          <PingPongTable g={GT} id="s4" />
          {spark > 0 && (
            <g>
              <circle cx={edge.x} cy={edge.y} r={20 * spark + 6} fill="#ffffff" opacity={0.5 * spark} />
              {Array.from({length: 6}).map((_, i) => (
                <line key={i} x1={edge.x} y1={edge.y} x2={edge.x + Math.cos(i) * 34 * (1.2 - spark)} y2={edge.y - Math.abs(Math.sin(i)) * 30 * (1.2 - spark)} stroke="#ffffff" strokeWidth={3} opacity={spark} />
              ))}
            </g>
          )}
          <StickFigure x={600} y={704} scale={3.6} {...BEN} pose={benPose} eyes={f > 76 ? 'happy' : 'open'} brows={f > 76 ? 0 : -10} look={[6, f > 76 ? -2 : 1]} glow="amber" glowStrength={0.6}
            itemF={<Paddle color={BLUE} angle={f < 74 ? 30 - back * 60 + hit * 110 : 10} />} />
          <StickFigure x={1480} y={704} scale={3.6} {...LEO} facing={-1} pose={leoPose} eyes={f > 140 ? 'half' : 'open'} brows={f > 140 ? -9 : -6} look={[6, f > 140 ? 2 : 0]} glow="amber" glowStrength={0.55}
            itemF={<Paddle color={GREEN} angle={f > 146 ? 150 : 30 + leoMiss * 30} />} />
          <Ball x={bx} y={by} />
        </Layer>
      </Camera>
      <Subtitle text="Still the champion!" x={bsx} y={bsy - 40} from={84} to={140} />
      <Subtitle text="That was out." x={lsx} y={lsy} from={150} to={206} />
      <Subtitle text="Here we go. Excuses." x={bsx + 40} y={bsy} from={214} to={292} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ================================================================== S6 — the first rain: Leo's car backs out */
export const SorryS06: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.06 * ramp(f, 0, dur);
  const OX = 1110;
  const OY = 700;
  const rev = ease(ramp(f, 30, 130));
  const go = ramp(f, 150, 236);
  const carX = 1110 + 1400 * go * go;
  const carY = 948 + 114 * rev - 22 * go;
  const carS = 0.62 + 0.24 * rev + 0.06 * go;
  const brake = f < 30 ? 1 : f >= 130 && f < 152 ? 1 : 0.15;
  const reverse = f > 22 && f < 146 ? 1 : 0;
  const benStep = ramp(f, 200, 236);
  const benX = 1110 + benStep * 30;
  const ph = (f - 200) * 0.3;
  const walking = f > 200 && f < 236;
  const [tsx, tsy] = scr(benX, 600, zoom, OX, OY);
  // tail-light smears on the wet street while it drives off
  const smear = go > 0 && go < 1;
  return (
    <AbsoluteFill style={{background: '#070b14'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <Driveway f={f} />
          {/* Mom at her window, clipped to the glass */}
          <defs>
            <clipPath id="s6momwin"><rect x={180} y={320} width={160} height={160} /></clipPath>
          </defs>
          <g clipPath="url(#s6momwin)">
            <StickFigure x={262} y={520} scale={1.9} {...MOM} pose={{...POSES.stand, armF: [150, 20], headTilt: 6}} eyes="sad" brows={12} look={[7, 2]} glow="amber" glowStrength={0.6} />
          </g>
          {/* Ben in the lit garage door */}
          <g transform={`translate(0 ${walking ? walkBob(ph) * 0.6 : 0})`}>
            <StickFigure x={benX} y={782} scale={2.4} {...BEN} pose={walking ? walkPose(ph) : {...POSES.stand, headTilt: 6}} eyes="half" brows={6} look={[6, 2]} glow="amber" glowStrength={0.9} />
          </g>
          {smear && Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={carX - 200 * carS - i * 70 * go * 3} y={carY - 112 * carS} width={60 * go * 3} height={6} rx={3} fill="#ff2a22" opacity={0.25 * (1 - i / 6)} />
          ))}
          {go < 1 && (
            <g>
              <rect x={carX - 160 * carS} y={carY + 4} width={60 * carS} height={90} fill="#ff2a22" opacity={0.18} />
              <rect x={carX + 100 * carS} y={carY + 4} width={60 * carS} height={90} fill="#ff2a22" opacity={0.18} />
              <CarRear x={carX} y={carY} s={carS} brake={brake} reverse={reverse} skew={-14 * go} />
            </g>
          )}
          <Rain f={f} />
        </Layer>
      </Camera>
      <Subtitle text="He'll call. He always does." kind="thought" x={tsx} y={tsy - 20} from={172} to={284} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
