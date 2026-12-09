import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose, POSES, StickFigure, walkBob, walkPose} from '../characters/StickFigure';
import {DateChip} from '../later/hud';
import {EarPhone} from '../later/props';
import {HandPhone} from '../props/Props';
import {EXCUSE} from '../theme';
import {ease, ramp, useF} from '../time';
import {Camera, Layer, LightPool, Subtitle, Vignette} from '../ui/UI';
import {count, eatPose, swing} from './anim';
import {BEN, BLUE, GREEN, LEO, MAX, MOM, THEO, THEO_SCALE} from './cast';
import {lerpPose} from './frames';
import {SilenceMeter, SplitScreen} from './hud';
import {Ball, BrickWall, Chair, Guitar, Paddle} from './props';
import {FoldedTable, PortraitBubble} from './props2';
import {DINING, LeoStudio, LongTable, MomDining} from './sets';
import {BenGarage, MomKitchen, Supermarket} from './sets2';

/**
 * SORRY — Act 2: the wall. Five beats, each opening on a date chip. (Oct 20 is SorryA2Split in frames.tsx.)
 */

/** A plate carried in the hand (figure units). */
const HeldPlate: React.FC = () => (
  <g transform="translate(5 -1)">
    <ellipse cx={0} cy={0} rx={9} ry={2.2} fill="#eef0f0" />
    <ellipse cx={1} cy={-1.6} rx={5} ry={2} fill="#c7804a" />
  </g>
);

/* ================================================================== Sat, Oct 31 — Mom calls one son, then the other */
export const SorryOct31: React.FC<{dur: number}> = () => {
  const f = useF();
  const push = ease(ramp(f, 262, 330));
  const zoom = 1.0 + 0.02 * ramp(f, 0, 262) + 0.18 * push;
  const ox = 900 - 380 * push;
  const oy = 560 - 160 * push;
  const toEar1 = ramp(f, 22, 36) * (1 - ramp(f, 130, 146));
  const toEar2 = ramp(f, 160, 174) * (1 - ramp(f, 244, 262));
  const ear = Math.max(toEar1, toEar2);
  const low: Pose = {...POSES.stand, armF: [24, 40], headTilt: 10};
  const base = f < 244 ? POSES.holdPhone : lerpPose(POSES.holdPhone, low, ramp(f, 244, 262));
  const pose = lerpPose(base, POSES.phoneEar, ear);
  const atEar = ear > 0.6;
  const turned = f > 266;
  const bubble1 = ramp(f, 56, 64) * (1 - ramp(f, 128, 136));
  const bubble2 = ramp(f, 168, 176) * (1 - ramp(f, 240, 248));
  return (
    <AbsoluteFill style={{background: '#21160e'}}>
      <Camera zoom={zoom} ox={ox} oy={oy}>
        <Layer>
          <MomKitchen f={f} />
          {!atEar && f < 262 && <LightPool id="o31ph" x={880} y={560} rx={150} ry={130} color="#5fd3ff" opacity={0.18} />}
          <StickFigure x={820} y={754} scale={3.6} {...MOM} facing={turned ? -1 : 1} pose={turned ? {...POSES.stand, armF: [24, 40], headTilt: -8} : pose}
            eyes={f < 110 ? 'open' : 'sad'} brows={f < 70 ? 4 : 12} look={turned ? [7, -3] : [6, f < 22 || (f > 146 && f < 160) ? 3 : 0]} glow="amber" glowStrength={0.7}
            itemF={!atEar ? <HandPhone glow={f < 262 ? 1 : 0.2} angle={-30} /> : undefined} itemB={atEar ? <EarPhone /> : undefined} />
        </Layer>
      </Camera>
      {bubble1 > 0 && (
        <PortraitBubble x={1360} y={280} bg="#22324a" ring={BLUE} opacity={bubble1} id="o31b">
          <StickFigure x={10} y={232} scale={4.4} {...BEN} facing={-1} pose={{...POSES.phoneEar, headTilt: 2}} eyes="half" brows={-7} look={[6, 0]} glow="cyan" glowStrength={0.5} itemB={<EarPhone />} />
        </PortraitBubble>
      )}
      {bubble2 > 0 && (
        <PortraitBubble x={1360} y={280} bg="#0f3236" ring={GREEN} opacity={bubble2} id="o31l">
          <StickFigure x={10} y={232} scale={4.4} {...LEO} facing={-1} pose={{...POSES.phoneEar, headTilt: 2}} eyes="half" brows={-7} look={[6, 0]} glow="cyan" glowStrength={0.5} itemB={<EarPhone />} />
        </PortraitBubble>
      )}
      <Subtitle text="He started it, Mom." kind="phone" color={EXCUSE} x={1360} y={500} from={62} to={128} />
      <Subtitle text="He started it, Mom." kind="phone" color={EXCUSE} x={1360} y={500} from={174} to={240} />
      <DateChip text="SAT · OCT 31" opacity={ramp(f, 2, 12) * (1 - ramp(f, 100, 115))} />
      {f > 36 && <SilenceMeter days={count(f, 40, 70, 3, 14)} opacity={ramp(f, 36, 46)} />}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ================================================================== Sat, Nov 21 — the supermarket: the same box of tea, the wall slams down */
const WALL_SM = {x: 935, y: 1012, w: 96, rise: 54, t: 24, courseH: 29, perRow: 2};

export const SorryNov21: React.FC<{dur: number}> = () => {
  const f = useF();
  const slam = ramp(f, 178, 192);
  const bounce = f > 192 ? -16 * Math.sin(Math.PI * ramp(f, 192, 202)) : 0;
  const wallY = -780 * (1 - slam * slam) + bounce;
  const shake = f > 192 ? 1 - ramp(f, 192, 212) : 0;
  const zoom = 1.0 + 0.04 * ramp(f, 0, 178) + 0.02 * shake;
  // Ben from the left, Leo from the right
  const benIn = ease(ramp(f, 0, 84));
  const leoIn = ease(ramp(f, 8, 92));
  const benOut = ramp(f, 244, 330);
  const leoOut = ramp(f, 250, 330);
  const benX = f < 244 ? 220 + 600 * benIn : 820 - 820 * benOut;
  const leoX = f < 250 ? 1700 - 600 * leoIn : 1100 + 820 * leoOut;
  const benWalk = (f < 84) || f > 244;
  const leoWalk = (f > 8 && f < 92) || f > 250;
  const reachB = ramp(f, 90, 112) * (1 - ramp(f, 162, 178));
  const reachL = ramp(f, 96, 116) * (1 - ramp(f, 162, 178));
  const flinch = f > 192 && f < 214 ? Math.sin(Math.PI * ramp(f, 192, 214)) : 0;
  const reachPose = {...POSES.reachOut, headTilt: -6};
  const still = (r: number): Pose => ({...lerpPose(POSES.stand, reachPose, r), lean: -10 * flinch});
  const phB = f * 0.3;
  const phL = f * 0.3 + 1.4;
  const noticed = f > 124;
  const eyesFor = (): 'open' | 'wide' | 'half' | 'sad' => (f < 124 ? 'open' : f < 146 ? 'wide' : f < 192 ? 'half' : f < 214 ? 'wide' : 'sad');
  return (
    <AbsoluteFill style={{background: '#3a4250'}}>
      <Camera zoom={zoom} ox={960} oy={700} dx={Math.sin(f * 2.7) * 12 * shake} dy={Math.cos(f * 3.1) * 8 * shake}>
        <Layer>
          <Supermarket f={f} teaGlow={f > 100 && f < 178 ? 1 : 0} teaTilt={f > 192 && f < 230 ? Math.sin((f - 192) * 0.8) * 4 * (1 - ramp(f, 192, 230)) : 0} />
          <g transform={`translate(0 ${benWalk ? walkBob(phB) : 0})`}>
            <StickFigure x={benX} y={834} scale={3.8} {...BEN} facing={f > 240 ? -1 : 1} pose={benWalk ? walkPose(phB) : still(reachB)} eyes={eyesFor()} brows={f > 146 && f < 192 ? -7 : f > 214 ? 10 : 0}
              look={noticed ? [6, 0] : [6, -3]} glow="cyan" glowStrength={0.4} />
          </g>
          <g transform={`translate(0 ${leoWalk ? walkBob(phL) : 0})`}>
            <StickFigure x={leoX} y={834} scale={3.8} {...LEO} facing={f > 246 ? 1 : -1} pose={leoWalk ? walkPose(phL) : still(reachL)} eyes={eyesFor()} brows={f > 146 && f < 192 ? -7 : f > 214 ? 10 : 0}
              look={noticed ? [6, 0] : [6, -3]} glow="cyan" glowStrength={0.4} />
          </g>
          {f >= 178 && (
            <g transform={`translate(0 ${wallY})`}>
              <BrickWall {...WALL_SM} bricks={35} warm={0.1} id="smw" />
            </g>
          )}
          {f > 192 && f < 240 && Array.from({length: 18}).map((_, i) => {
            const k = ramp(f, 192, 240);
            const side = i % 2 ? 1 : -1;
            return <circle key={i} cx={WALL_SM.x + 30 + side * (30 + (i * 37) % 120) * (0.4 + k)} cy={WALL_SM.y - 10 - ((i * 53) % 40) * k} r={5 + (i % 4) * 3} fill="#c8c0b4" opacity={0.6 * (1 - k)} />;
          })}
        </Layer>
      </Camera>
      <DateChip text="SAT · NOV 21" opacity={ramp(f, 2, 12) * (1 - ramp(f, 100, 115))} />
      {f > 200 && <SilenceMeter days={count(f, 206, 236, 14, 35)} opacity={ramp(f, 200, 210)} />}
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ================================================================== Thu, Dec 31 — New Year's Eve: the wall across Mom's table */
const FarChairs: React.FC = () => (
  <>
    {[540, 740, 1180, 1380].map((cx) => (
      <g key={cx} fill="#3a281c">
        <rect x={cx + 55 - 46} y={548} width={92} height={90} rx={12} />
        <rect x={cx + 55 - 34} y={562} width={68} height={62} rx={8} fill="#2a1c12" />
      </g>
    ))}
  </>
);
const NYE_WALL = {x: 960, y: DINING.tableY, w: DINING.depthX, rise: DINING.depthY, t: 26, courseH: 21, perRow: 2, bricks: 75, warm: 0.85, clipTop: DINING.ceil};

export const SorryNYEFull: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.05 * ramp(f, 0, dur);
  const night = ramp(f, 150, 182);
  const famOut = ramp(f, 112, 140);
  // night: Mom carries a plate across, in front of the table (around the wall), to Leo's place
  const walkT = ramp(f, 196, 296);
  const momX = 250 + 900 * walkT;
  const momWalking = f > 196 && f < 296;
  const place = ramp(f, 296, 314);
  const plateDown = f > 310;
  const leoOut = ramp(f, 330, 356);
  const swap = ramp(f, 356, 390); // dissolve: Mom standing by Leo's place → Mom alone at the head of the table
  const ph = (f - 196) * 0.28;
  return (
    <AbsoluteFill style={{background: '#1e140d'}}>
      <Camera zoom={zoom} ox={700} oy={560}>
        {night < 1 && (
          <AbsoluteFill style={{opacity: 1 - night}}>
            <Layer>
              <MomDining mode="nyeDay" f={f} lamp={0.45} lamps={[620, 1150]} />
              <FarChairs />
              <g opacity={1 - famOut} transform={`translate(0 ${-24 * famOut})`}>
                <StickFigure x={470} y={668} scale={3.4} {...MAX} pose={eatPose(POSES.sitTable, f, 1)} eyes="open" look={[6, 1]} glow="amber" glowStrength={0.4} />
                <StickFigure x={612} y={676} scale={3.4 * THEO_SCALE} {...THEO} pose={eatPose(POSES.sitTable, f, 2)} eyes="open" look={[6, 1]} glow="amber" glowStrength={0.4} />
                <StickFigure x={790} y={664} scale={3.2} {...BEN} facing={-1} pose={eatPose(POSES.sitTable, f, 0)} eyes="half" brows={4} look={[6, 2]} glow="amber" glowStrength={0.4} />
              </g>
              <Chair x={300} y={880} facing={1} />
              <Chair x={1626} y={880} facing={-1} />
              <LongTable cloth="#ddd2bf" places={[{x: 400, food: 0.6}, {x: 540, food: 0.6}, {x: 720, food: 0.5}, {x: 1180}, {x: 1380}, {x: 1520}]} />
              <BrickWall {...NYE_WALL} id="nyeDw" />
              <StickFigure x={292} y={716} scale={3.4} {...MOM} pose={eatPose({...POSES.sitTable, headTilt: 6}, f, 3)} eyes={f > 112 ? 'sad' : 'open'} brows={f > 112 ? 10 : 4} look={[7, 2]} glow="amber" glowStrength={0.5} />
            </Layer>
          </AbsoluteFill>
        )}
        {night > 0 && (
          <AbsoluteFill style={{opacity: night}}>
            <Layer>
              <MomDining mode="nye" f={f} lamps={[620, 1150]} />
              <FarChairs />
              {leoOut < 1 && (
                <g opacity={1 - leoOut} transform={`translate(0 ${-24 * leoOut})`}>
                  <StickFigure x={1300} y={664} scale={3.2} {...LEO} facing={-1} pose={eatPose(POSES.sitTable, f, 0)} eyes="half" brows={4} look={[6, 3]} glow="amber" glowStrength={0.4} />
                </g>
              )}
              <Chair x={300} y={880} facing={1} />
              <Chair x={1626} y={880} facing={-1} />
              <LongTable cloth="#ddd2bf" places={[{x: 400}, {x: 540}, {x: 720}, {x: 1180}, {x: 1380, food: plateDown ? 0.7 : 0}, {x: 1520}]} />
              <BrickWall {...NYE_WALL} id="nyeNw" />
              {swap < 1 && f > 182 && (
                <g opacity={1 - swap} transform={`translate(0 ${momWalking ? walkBob(ph) * 0.7 : 0})`}>
                  <StickFigure x={momX} y={810} scale={3.4} {...MOM} facing={f > 318 ? -1 : 1}
                    pose={momWalking ? walkPose(ph, {armF: [56, 52]}) : lerpPose(POSES.plate, {...POSES.reachOut, armF: [80, 30], lean: 10}, place * (1 - ramp(f, 314, 330)))}
                    eyes={f > 330 ? 'sad' : 'open'} brows={8} look={[6, 2]} glow="amber" glowStrength={0.6} itemF={!plateDown ? <HeldPlate /> : undefined} />
                </g>
              )}
              {swap > 0 && (
                <g opacity={swap}>
                  <StickFigure x={292} y={716} scale={3.4} {...MOM} pose={{...POSES.sitTableDown, headTilt: 10, headDy: 1}} eyes="sad" brows={12} look={[7, 3]} glow="amber" glowStrength={0.5} />
                </g>
              )}
            </Layer>
          </AbsoluteFill>
        )}
      </Camera>
      <DateChip text="THU · DEC 31" opacity={ramp(f, 2, 12) * (1 - ramp(f, 100, 115))} />
      {f > 18 && <SilenceMeter days={count(f, 24, 60, 35, 75)} opacity={ramp(f, 18, 28)} />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ================================================================== Sun, Feb 7 — alone: tock… tock… / three notes */

/** One segment of the solo rally ball path. */
const seg = (p: number, a: number, b: number, P0: [number, number], P1: [number, number], arc: number): [number, number] | null => {
  if (p < a || p >= b) return null;
  const u = (p - a) / (b - a);
  return [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u - arc * 4 * u * (1 - u)];
};

export const SorryFeb7: React.FC<{dur: number}> = () => {
  const f = useF();
  const P = 40;
  const p = f < 10 ? 0 : ((f - 10) % P) / P;
  const PAD: [number, number] = [606, 640];
  const B1: [number, number] = [720, 726];
  const BOARD: [number, number] = [862, 650];
  const B2: [number, number] = [760, 726];
  const ball = seg(p, 0, 0.35, PAD, B1, 50) ?? seg(p, 0.35, 0.55, B1, BOARD, 30) ?? seg(p, 0.55, 0.8, BOARD, B2, 26) ?? seg(p, 0.8, 1.0001, B2, PAD, 46) ?? PAD;
  const hitK = f < 10 ? 0 : Math.max(0, 1 - Math.min(p, 1 - p) * 10);
  const boardK = Math.max(0, 1 - Math.abs(p - 0.55) * 12);
  const strum = swing(f, 70, 10) + swing(f, 110, 10) + swing(f, 150, 10);
  const stopped = ramp(f, 176, 204);
  const leoPose: Pose = {...POSES.guitar, armF: [12 + 16 * strum, 22 - 10 * strum], armB: [62, 8], headTilt: 18 + 10 * stopped};
  const notes = [70, 110, 150];
  return (
    <AbsoluteFill>
      <SplitScreen
        lx={640}
        rx={1000}
        left={
          <AbsoluteFill>
            <Layer>
              <BenGarage f={f} />
              <FoldedTable x={560} y={760} len={480} dx={120} dy={68} h={150} shake={boardK} />
              <StickFigure x={470} y={752} scale={3.6} {...BEN} pose={lerpPose(POSES.paddleReady, POSES.forehand, hitK)} eyes="half" brows={6} look={[6, 1]} glow="rim" glowStrength={0.8}
                itemF={<Paddle color={BLUE} angle={30 + hitK * 40} />} />
              <Ball x={ball[0]} y={ball[1]} />
            </Layer>
          </AbsoluteFill>
        }
        right={
          <AbsoluteFill>
            <Layer>
              <LeoStudio f={f} />
              <StickFigure x={760} y={690} scale={3.6} {...LEO} facing={-1} pose={leoPose} eyes={stopped > 0.5 ? 'sad' : 'half'} brows={stopped > 0.5 ? 12 : 4} look={[6, 3]} glow="rim" glowStrength={0.9} />
              <Guitar x={716} y={658} s={0.91} angle={-64} body="#b77a45" />
              {notes.map((n, i) => {
                const k = ramp(f, n, n + 50);
                if (k <= 0 || k >= 1) return null;
                const nx = 690 - 20 * i - 40 * k;
                const ny = 600 - 160 * k;
                return (
                  <g key={n} opacity={1 - k} fill="#ffe2f4">
                    <ellipse cx={nx} cy={ny} rx={11} ry={8} transform={`rotate(-20 ${nx} ${ny})`} />
                    <rect x={nx + 8} y={ny - 44} width={4} height={44} />
                  </g>
                );
              })}
            </Layer>
          </AbsoluteFill>
        }
      >
        <div style={{position: 'absolute', left: 957, top: 0, width: 6, height: 1080, background: '#05070a'}} />
        <AbsoluteFill>
          <svg width={1920} height={1080}>
            <BrickWall x={900} y={880} w={120} courseH={27} perRow={2} bricks={113} warm={0.15} clipTop={0} id="f7w" />
          </svg>
        </AbsoluteFill>
      </SplitScreen>
      <DateChip text="SUN · FEB 7" opacity={ramp(f, 2, 12) * (1 - ramp(f, 100, 115))} />
      {f > 14 && <SilenceMeter days={count(f, 20, 56, 75, 113)} opacity={ramp(f, 14, 24)} />}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};
