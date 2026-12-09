import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose, POSES, StickFigure, walkBob, walkPose} from '../characters/StickFigure';
import {HAND} from '../fonts';
import {DateChip} from '../later/hud';
import {Hand} from '../props/Inserts';
import {Mug} from '../props/Props';
import {ease, ramp, useF} from '../time';
import {WhiteFlash} from '../ui/Cards';
import {Camera, Layer, Subtitle, Vignette} from '../ui/UI';
import {count, rally, swing} from './anim';
import {BEN, BLUE, GREEN, LITTLE_BEN, LITTLE_LEO, MAX, THEO, THEO_SCALE} from './cast';
import {GARAGE_TABLE, lerpPose} from './frames';
import {SilenceMeter} from './hud';
import {Ball, ChampsPhoto, Paddle, PaddleFlat, PingPongTable} from './props';
import {BookNet, CardboardTrophy, scr, WoodTable} from './props2';
import {BED_L, BED_R, BenKitchen, KidsRoom, MomGarage, PillowWall} from './sets';
import {FridgeDoor, SummerYard} from './sets2';

/**
 * SORRY — Act 3: the mirror (Sat, Feb 13, 2027).
 */

/** Ben's dining table, shared by S7 (the boys' match) and S12 (the paddles at night). */
export const BEN_TABLE = {x0: 300, x1: 880, y: 830, dx: 80, dy: 44, h: 70};
const BT = BEN_TABLE;

/* ================================================================== S7 — the boys play on the dining table: Ben hears his own words */
export const SorryS07: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.04 * ramp(f, 0, dur);
  const OX = 700;
  const OY = 700;
  const MAXS = 3.8;
  const THS = 3.8 * THEO_SCALE;
  const xA = 318;
  const xB = 882;
  const yHit = 776;
  const yTop = BT.y - BT.dy / 2;
  const t = f / 24;
  const rallying = f < 96;
  const b = rally(t, xA, xB, yHit, yTop, 40);
  const edge = {x: BT.x1 + BT.dx * 0.2, y: BT.y - BT.dy * 0.2};
  let bx = b.x;
  let by = b.y;
  if (!rallying) {
    if (f < 110) {
      const k = ramp(f, 98, 110);
      bx = xA + (edge.x - xA) * k;
      by = yHit - 20 + (edge.y - yHit + 20) * k * k;
    } else if (f < 124) {
      const k = ramp(f, 110, 124);
      bx = edge.x + 200 * k;
      by = edge.y - 50 * Math.sin(k * Math.PI * 0.9) + 120 * k * k;
    } else {
      const k = ramp(f, 124, 170);
      bx = edge.x + 200 + 120 * ease(k);
      by = 950 - Math.abs(Math.sin(k * Math.PI * 3)) * 40 * (1 - k);
    }
  }
  const maxK = rallying ? swing(f, 48) + swing(f, 96) : ramp(f, 94, 102) * (1 - ramp(f, 104, 114));
  const theoK = rallying ? swing(f, 24) + swing(f, 72) : ramp(f, 104, 110) * (1 - ramp(f, 112, 122));
  const maxWin = ramp(f, 114, 126) * (1 - ramp(f, 226, 236));
  const maxShrug = ramp(f, 232, 242);
  const maxPose = f < 114 ? lerpPose(POSES.paddleReady, POSES.forehand, maxK) : f < 232 ? lerpPose(POSES.forehand, POSES.armsUp, maxWin) : lerpPose(POSES.armsUp, POSES.shrug, maxShrug);
  const theoPoint = ramp(f, 176, 186);
  const theoSlap = ramp(f, 282, 292);
  const thrown = f > 290;
  const running = f > 296;
  const runT = ramp(f, 296, 330);
  const theoX = 950 + 560 * runT;
  const ph = (f - 296) * 0.5;
  const theoPose: Pose = running ? walkPose(ph, {lean: 10}) : f < 176 ? lerpPose(POSES.paddleReady, POSES.forehand, theoK) : f < 282 ? lerpPose(POSES.paddleReady, POSES.point, theoPoint) : lerpPose(POSES.point, POSES.slapDown, theoSlap);
  const benStruck = f > 232;
  const [msx, msy] = scr(250, 640, zoom, OX, OY);
  const [tsx, tsy] = scr(950, 672, zoom, OX, OY);
  return (
    <AbsoluteFill style={{background: '#3a414b'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <BenKitchen f={f} bare />
          <StickFigure x={1250} y={722} scale={3.6} {...BEN} facing={-1} pose={{...POSES.holdMug, headTilt: benStruck ? 4 : -2}} eyes={f < 232 ? 'happy' : f < 270 ? 'wide' : 'sad'} brows={f < 232 ? 0 : f < 270 ? 4 : 12} look={[6, 1]}
            glow="rim" glowStrength={0.9} itemF={<Mug color="#e9eef2" />} />
          <WoodTable {...BT}>
            <BookNet x={(BT.x0 + BT.x1) / 2} y={BT.y} dx={BT.dx} dy={BT.dy} />
            {thrown && <PaddleFlat x={850} y={812} color={GREEN} s={0.8} rotate={-18} />}
          </WoodTable>
          <StickFigure x={240} y={836} scale={MAXS} {...MAX} pose={maxPose} eyes={f < 114 ? 'open' : 'happy'} brows={f < 114 ? -6 : 0} look={[6, 0]} glow="rim" glowStrength={0.8}
            itemF={<Paddle color={BLUE} angle={f < 114 ? 30 + maxK * 50 : 10} />} />
          <g transform={`translate(0 ${running ? walkBob(ph) : 0})`}>
            <StickFigure x={theoX} y={845} scale={THS} {...THEO} facing={running ? 1 : -1} pose={theoPose} eyes={f < 120 ? 'open' : running ? 'sad' : 'half'} brows={f < 120 ? -4 : -11} look={[6, 0]} glow="rim" glowStrength={0.8}
              itemF={thrown ? undefined : <Paddle color={GREEN} angle={f < 176 ? 30 + theoK * 50 : 150} />} />
          </g>
          {f < 200 && <Ball x={bx} y={by} r={5} />}
        </Layer>
      </Camera>
      <Subtitle text="I win!" x={msx} y={msy} from={116} to={170} />
      <Subtitle text="That was out!" x={tsx - 40} y={tsy} from={178} to={228} />
      <Subtitle text="Excuses!" x={msx + 20} y={msy} from={234} to={284} />
      <DateChip text="SAT · FEB 13" opacity={ramp(f, 2, 12) * (1 - ramp(f, 90, 105))} />
      {f > 236 && <SilenceMeter days={count(f, 242, 262, 113, 119)} opacity={ramp(f, 236, 246)} />}
      <Vignette strength={0.36} />
    </AbsoluteFill>
  );
};

/* ================================================================== S8 — the pillow wall: "Did you say sorry to Uncle Leo?" */
export const SorryS08Full: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.05 * ramp(f, 0, dur);
  const OX = 1000;
  const OY = 560;
  const build = 0.86 + 0.14 * ramp(f, 4, 28);
  const maxUp = ramp(f, 226, 240);
  const struck = f > 320;
  const [tsx, tsy] = scr(1190, 560, zoom, OX, OY);
  const [msx, msy] = scr(560, 540, zoom, OX, OY);
  const [bsx, bsy] = scr(1772, 440, zoom, OX, OY);
  return (
    <AbsoluteFill style={{background: '#141c33'}}>
      <Camera zoom={zoom} ox={OX} oy={OY}>
        <Layer>
          <KidsRoom f={f} />
          <PillowWall x={850} y={880} rows={6} build={build} />
          <StickFigure x={560} y={BED_L.y - 112 - 8 * maxUp} scale={3.4} {...MAX} pose={lerpPose({...POSES.sitLookUp, headTilt: 8}, POSES.sitLookUp, maxUp)} eyes={f < 226 ? 'half' : 'open'} brows={6} look={[7, -2]} glow="rim" />
          <StickFigure x={1190} y={BED_R.y - 112} scale={3.4 * THEO_SCALE} {...THEO} pose={POSES.pillowHug} eyes="half" brows={-10} look={[6, 2]} glow="rim" />
          <g transform={`translate(${1190 + 26} ${BED_R.y - 150})`}>
            <rect x={-40} y={-26} width={80} height={52} rx={18} fill="#f4f1e8" transform="rotate(-6)" />
          </g>
          <StickFigure x={1772} y={720} scale={3.7} {...BEN} facing={-1} pose={f < 120 ? {armF: [128, -18], armB: [-6, -4], legF: [5, 0], legB: [-5, 0], headTilt: 2} : {...POSES.stand, armF: [30, 30], headTilt: 4}}
            eyes={struck ? 'wide' : 'open'} brows={struck ? 8 : 2} look={[6, 0]} glow="amber" glowStrength={0.9} />
        </Layer>
      </Camera>
      <Subtitle text="I'm never talking to him again." x={tsx - 60} y={tsy} from={32} to={112} />
      <Subtitle text={"Hey. You're brothers.\nJust say sorry."} x={Math.min(bsx, 1640)} y={bsy} from={122} to={222} />
      <Subtitle text="Did you say sorry to Uncle Leo?" x={msx + 60} y={msy} from={242} to={342} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ================================================================== S9 — close: "They learned it from me." */
export const SorryS09: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.06 * ramp(f, 0, dur);
  const sad = ramp(f, 40, 70);
  return (
    <AbsoluteFill style={{background: '#141c33'}}>
      <Camera zoom={1.6} ox={1765} oy={560} dx={960 - 1765} dy={0}>
        <Layer blur={18}>
          <KidsRoom f={f} />
        </Layer>
      </Camera>
      <Camera zoom={zoom} ox={960} oy={540}>
        <Layer>
          <StickFigure x={960} y={1150} scale={11} {...BEN} facing={-1} pose={{...POSES.stand, headTilt: 8 * ramp(f, 70, 100)}} eyes={f < 40 ? 'wide' : sad < 0.5 ? 'open' : 'sad'}
            brows={4 + 8 * sad} browLift={f < 40 ? 1.5 : 0} look={[6, 1 + sad]} glow="amber" glowStrength={1} />
        </Layer>
      </Camera>
      <Subtitle text="They learned it from me." kind="thought" x={960} y={330} from={76} to={172} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ================================================================== S10 — three flashbacks, white-flash cuts 1.2 s apart */
const SEPIA: React.CSSProperties = {filter: 'sepia(0.55) saturate(0.5) brightness(1.04) contrast(1.05)'};
const GT = GARAGE_TABLE;

export const SorryS10: React.FC<{dur: number}> = () => {
  const f = useF();
  const fb = f < 36 ? 1 : f < 72 ? 2 : 3;
  const ph = (f - 36) * 0.3;
  const piggyX = 760 + 110 * ramp(f, 36, 72);
  const trophyZoom = 1.25 + 0.1 * ramp(f, 72, 180);
  // FB3: the boys lift the trophy together; it rides on their inner hands (kid arm: shoulder -24, 13 + 12 units)
  const lift = 70 + 48 * ease(ramp(f, 78, 104));
  const rad = (d: number) => (d * Math.PI) / 180;
  const handY = 844 + 3.6 * (-24 + 13 * Math.cos(rad(lift)) + 12 * Math.cos(rad(lift + 8)));
  const kidLift: Pose = {armF: [lift, 8], armB: [lift - 12, 12], legF: [6, 0], legB: [-6, 0], headTilt: -10 * ramp(f, 80, 104)};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={SEPIA}>
        {fb === 1 && (
          <Camera zoom={1.35} ox={860} oy={720}>
            <Layer>
              <MomGarage f={f} />
              <PingPongTable g={GT} id="fb1" />
              <StickFigure x={820} y={844} scale={3.3} {...LITTLE_BEN} pose={{...POSES.stand, armF: [70, 24], armB: [10, 30], lean: 6, headTilt: 10}} eyes="happy" look={[6, 3]} glow="amber" glowStrength={0.5}
                itemB={<Paddle color={BLUE} angle={160} />} />
              <StickFigure x={905} y={849} scale={3.0} {...LITTLE_LEO} pose={{...POSES.paddleReady, headTilt: 12}} eyes="open" look={[6, 3]} glow="amber" glowStrength={0.5}
                itemF={<Paddle color={GREEN} angle={40} />} />
            </Layer>
          </Camera>
        )}
        {fb === 2 && (
          <Camera zoom={1.2} ox={820} oy={800}>
            <Layer>
              <SummerYard f={f} />
              <StickFigure x={piggyX - 34} y={884} scale={3.0} {...LITTLE_LEO} pose={{armF: [104, 24], armB: [96, 30], legF: [100, -40], legB: [86, -30], lean: 32, headTilt: 16}} eyes="closed" brows={10} look={[6, 2]} glow="amber" glowStrength={0.5} />
              <g transform={`translate(0 ${walkBob(ph) * 0.6})`}>
                <StickFigure x={piggyX} y={943} scale={3.4} {...LITTLE_BEN} pose={walkPose(ph, {armF: [-40, 80], armB: [-50, 90], lean: 22})} eyes="open" brows={6} look={[6, 1]} glow="amber" glowStrength={0.5} />
              </g>
            </Layer>
          </Camera>
        )}
        {fb === 3 && (
          <Camera zoom={trophyZoom} ox={960} oy={700}>
            <Layer>
              <MomGarage f={f} />
              <PingPongTable g={GT} id="fb3" />
              <StickFigure x={872} y={844} scale={3.6} {...LITTLE_BEN} pose={kidLift} eyes="happy" look={[6, -2]} glow="amber" glowStrength={0.6} />
              <StickFigure x={1050} y={846} scale={3.3} {...LITTLE_LEO} facing={-1} pose={kidLift} eyes="happy" look={[6, -2]} glow="amber" glowStrength={0.6} />
              <CardboardTrophy x={961} y={handY - 47 + (f > 104 ? Math.sin((f - 104) * 0.2) * 3 : 0)} s={0.8} />
            </Layer>
          </Camera>
        )}
        <Vignette strength={0.55} />
      </AbsoluteFill>
      <WhiteFlash at={0} />
      <WhiteFlash at={36} />
      <WhiteFlash at={72} />
    </AbsoluteFill>
  );
};

/* ================================================================== S11 — insert: the print comes off the fridge; on the back, a child's hand */
const PW = 560;
const PH = PW * 0.78;

const PrintBack: React.FC = () => {
  const s = PW / 100;
  return (
    <g>
      <rect x={-PW / 2 - 7 * s} y={-PH / 2 - 7 * s} width={PW + 14 * s} height={PH + 14 * s} rx={2 * s} fill="#ece2cc" />
      <rect x={-PW / 2 - 7 * s} y={-PH / 2 - 7 * s} width={PW + 14 * s} height={PH + 14 * s} rx={2 * s} fill="#000" opacity={0.05} />
      <g transform="rotate(-3)" fontFamily={HAND} textAnchor="middle">
        <text x={0} y={-30} fontSize={92}>
          <tspan fill="#2f74c9">BEN</tspan>
          <tspan fill="#3a3028"> + </tspan>
          <tspan fill="#2f9a52">LEO</tspan>
          <tspan fill="#3a3028"> =</tspan>
        </text>
        <text x={0} y={92} fontSize={84} fill="#c9432f">CHAMPS FOREVER</text>
      </g>
      <path d="M210,-150 l12,26 l28,4 l-20,19 l5,28 l-25,-13 l-25,13 l5,-28 l-20,-19 l28,-4 Z" fill="none" stroke="#e0a83a" strokeWidth={5} strokeLinejoin="round" />
      <path d="M-230,140 c-12,-22 -42,-6 -22,18 l22,22 l22,-22 c20,-24 -10,-40 -22,-18 Z" fill="none" stroke="#c9432f" strokeWidth={5} />
    </g>
  );
};

export const SorryS11: React.FC<{dur: number}> = ({dur}) => {
  const f = useF();
  const zoom = 1.0 + 0.08 * ramp(f, 0, dur);
  const reach = ease(ramp(f, 30, 58));
  const pull = ease(ramp(f, 60, 84));
  const flip = ramp(f, 86, 124);
  const sx = Math.cos(Math.PI * flip);
  const back = flip > 0.5;
  const px = 960;
  const py = 470 + 50 * pull;
  const ps = 1 + 0.1 * pull;
  const tilt = 3 - 5 * pull;
  const handOp = 1 - ramp(f, 84, 92);
  return (
    <AbsoluteFill style={{background: '#202733'}}>
      <Camera zoom={zoom} ox={960} oy={540}>
        <Layer>
          <FridgeDoor />
          <ellipse cx={px} cy={py + PH / 2 + 60} rx={PW * 0.5 * ps} ry={30} fill="#000" opacity={0.2 * pull} />
          <g transform={`translate(${px} ${py}) rotate(${tilt}) scale(${ps * Math.max(0.02, Math.abs(sx))} ${ps})`}>
            {back ? <PrintBack /> : <ChampsPhoto x={0} y={0} w={PW} label print tone={0.9} />}
          </g>
          {handOp > 0 && (
            <g opacity={handOp}>
              <Hand x={1500 - 250 * reach + 10 * pull} y={1250 - 540 * reach + 60 * pull} s={1.7} rotate={-34} curl={0.25 + 0.35 * pull} />
            </g>
          )}
        </Layer>
      </Camera>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
