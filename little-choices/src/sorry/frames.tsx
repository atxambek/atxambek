import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose, POSES, StickFigure, walkBob, walkPose} from '../characters/StickFigure';
import {HandPhone} from '../props/Props';
import {DateChip} from '../later/hud';
import {ease, ramp, useF} from '../time';
import {Camera, Layer, LightPool, Subtitle, usePush, Vignette} from '../ui/UI';
import {BEN, BLUE, GREEN, LEO, MAX, MOM, THEO, THEO_SCALE} from './cast';
import {SilenceMeter, SplitScreen} from './hud';
import {Ball, Barbecue, BrickWall, Guitar, netFront, Paddle, PaddleFlat, PingPongTable, TableGeo, Tongs} from './props';
import {BED_L, BED_R, BenKitchen, Chair, DINING, Garden, KidsRoom, LeoStudio, LongTable, MomDining, MomGarage, OldSofa, PillowWall} from './sets';

/**
 * SORRY — phase 1 style frames. Each one is an animated shot (so phase 2 can reuse it);
 * scripts/sorry_stills.sh picks a representative frame.
 */

/** The garage table, same geometry in every garage shot. */
export const GARAGE_TABLE: TableGeo = {x: 690, y: 728, len: 580, dx: 150, dy: 86, h: 168};
const GT = GARAGE_TABLE;
export const NET = netFront(GT);
export const WALL_GARAGE = {x: NET.x, y: NET.y, w: GT.dx, rise: GT.dy, t: 26, courseH: 29, perRow: 2};

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const k = ease(Math.max(0, Math.min(1, t)));
  const l = (p: [number, number], q: [number, number]): [number, number] => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return {
    armF: l(a.armF, b.armF), armB: l(a.armB, b.armB), legF: l(a.legF, b.legF), legB: l(a.legB, b.legB),
    lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * k,
    headTilt: (a.headTilt ?? 0) + ((b.headTilt ?? 0) - (a.headTilt ?? 0)) * k,
    headDy: (a.headDy ?? 0) + ((b.headDy ?? 0) - (a.headDy ?? 0)) * k,
  };
};
export const PADDLE_DOWN: Pose = {armF: [18, 26], armB: [-6, -4], legF: [4, 0], legB: [-4, 0], headTilt: -2};

/* ------------------------------------------------------------------ S5: the fight, the first brick */
export const SorryS05: React.FC = () => {
  const f = useF();
  const zoom = 1 + 0.05 * ramp(f, 0, 260) + 0.13 * ease(ramp(f, 262, 330));
  const slap = ramp(f, 160, 176);
  const walking = f >= 190;
  const walkT = ramp(f, 190, 252);
  const leoX = walking ? 1480 + walkT * 330 : 1480;
  const phase = (f - 190) * 0.32;
  const leoOp = 1 - ramp(f, 248, 258);
  const door = f < 236 ? 0 : f < 262 ? ramp(f, 236, 244) : 1 - ramp(f, 262, 268);
  const shiver = f < 176 ? 0 : f < 205 ? (1 - ramp(f, 176, 205)) * 0.5 : f < 268 ? 0 : (1 - ramp(f, 268, 300)) * 1.2;
  const brick = ramp(f, 290, 318);
  const boysSad = f > 150;
  return (
    <AbsoluteFill style={{background: '#150f0a'}}>
      <Camera zoom={zoom} ox={600} oy={640}>
        <Layer>
          <MomGarage f={f} sideDoor={door} />
          <OldSofa x={50} y={842} w={360} />
          <StickFigure x={150} y={726} scale={3.3} {...MAX} pose={POSES.sitLookUp} eyes={boysSad ? 'sad' : 'happy'} brows={boysSad ? 10 : 0} look={[6, -2]} glow="amber" glowStrength={0.4} />
          <StickFigure x={292} y={730} scale={3.3 * THEO_SCALE} {...THEO} pose={POSES.sitLookUp} eyes={boysSad ? 'sad' : 'happy'} brows={boysSad ? 12 : 0} look={[6, -2]} glow="amber" glowStrength={0.4} />
          <PingPongTable g={GT} netShiver={shiver} id="s5" />
          {f > 176 && <PaddleFlat x={1190} y={688} color={GREEN} s={1.05} rotate={-12} />}
          {brick > 0 && <BrickWall {...WALL_GARAGE} bricks={brick} dropFrom={-1} warm={1} id="s5w" />}
          <StickFigure x={600} y={704} scale={3.6} {...BEN} pose={PADDLE_DOWN} eyes={f < 150 ? 'open' : f < 268 ? 'wide' : 'sad'} brows={f < 150 ? -7 : 9}
            look={f > 200 ? [7, -1] : [5, 0]} glow="amber" glowStrength={0.55} itemF={<Paddle color={BLUE} angle={160} />} />
          {leoOp > 0 && (
            <StickFigure x={leoX} y={704 + (walking ? walkBob(phase) : 0)} scale={3.6} {...LEO} facing={walking ? 1 : -1} opacity={leoOp}
              pose={walking ? walkPose(phase) : lerpPose(PADDLE_DOWN, POSES.slapDown, slap)} eyes={walking ? 'half' : 'open'} brows={-9}
              glow="amber" glowStrength={0.55} itemF={f < 176 ? <Paddle color={GREEN} angle={160 - slap * 70} /> : undefined} />
          )}
        </Layer>
      </Camera>
      <Subtitle text="You always have to win." x={1480} y={410} from={8} to={70} />
      <Subtitle text="And you never grow up." x={600} y={410} from={78} to={142} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ Act 2, Tue Oct 20: split screen, the wall is the divider */
export const SorryA2Split: React.FC = () => {
  const f = useF();
  const down = ramp(f, 204, 218);
  const benPose = lerpPose(POSES.holdPhone, {...POSES.stand, headTilt: 6}, down);
  const leoPose = lerpPose(POSES.sitPhone, POSES.sitLookUp, down);
  const drop = ramp(f, 122, 148);
  return (
    <AbsoluteFill>
      <SplitScreen
        lx={800}
        rx={1000}
        left={
          <AbsoluteFill>
            <Layer>
              <BenKitchen f={f} />
              <LightPool id="a2bp" x={1060} y={520} rx={200} ry={170} color="#5fd3ff" opacity={0.3 * (1 - down)} />
              <StickFigure x={1000} y={722} scale={3.6} {...BEN} pose={benPose} eyes="half" brows={4} look={[6, 3]} glow="cyan" glowStrength={0.6 * (1 - down) + 0.2}
                itemF={down < 0.5 ? <HandPhone glow={1} angle={-30} /> : undefined} />
            </Layer>
            <Subtitle text="He should call first." kind="thought" x={980} y={452} from={30} to={204} />
          </AbsoluteFill>
        }
        right={
          <AbsoluteFill>
            <Layer>
              <LeoStudio f={f} />
              <LightPool id="a2lp" x={700} y={600} rx={200} ry={170} color="#5fd3ff" opacity={0.3 * (1 - down)} />
              <StickFigure x={760} y={690} scale={3.6} {...LEO} facing={-1} pose={leoPose} eyes="half" brows={-4} look={[6, 3]} glow="cyan" glowStrength={0.6 * (1 - down) + 0.2}
                itemF={down < 0.5 ? <HandPhone glow={1} angle={-30} /> : undefined} />
            </Layer>
            <Subtitle text="He should call first." kind="thought" x={760} y={420} from={30} to={204} />
          </AbsoluteFill>
        }
      >
        {/* the divider: a thin seam, and the wall growing up it */}
        <div style={{position: 'absolute', left: 957, top: 0, width: 6, height: 1080, background: '#05070a'}} />
        <AbsoluteFill>
          <svg width={1920} height={1080}>
            <BrickWall x={900} y={880} w={120} courseH={27} perRow={2} bricks={6 + drop} dropFrom={300} warm={0.15} id="a2w" />
          </svg>
        </AbsoluteFill>
      </SplitScreen>
      <DateChip text="TUE · OCT 20" opacity={ramp(f, 2, 12) * (1 - ramp(f, 200, 215))} />
      {f > 138 && <SilenceMeter days={3} add={ramp(f, 144, 158)} opacity={ramp(f, 138, 150)} />}
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ Act 2, Thu Dec 31: New Year's Eve, the wall across Mom's table */
export const SorryNYE: React.FC = () => {
  const f = useF();
  const zoom = usePush(300, 1.0, 1.04);
  const T = DINING;
  const far = [540, 740, 1180, 1380];
  return (
    <AbsoluteFill style={{background: '#1e140d'}}>
      <Camera zoom={zoom} ox={700} oy={560}>
        <Layer>
          <MomDining mode="nye" f={f} lamps={[620, 1150]} />
          {/* far-side chair backs */}
          {far.map((cx) => (
            <g key={cx} fill="#3a281c">
              <rect x={cx + 55 - 46} y={548} width={92} height={90} rx={12} />
              <rect x={cx + 55 - 34} y={562} width={68} height={62} rx={8} fill="#2a1c12" />
            </g>
          ))}
          <Chair x={300} y={880} facing={1} />
          <Chair x={1626} y={880} facing={-1} />
          <LongTable cloth="#ddd2bf" places={[{x: 300, food: 0.4}, {x: 540, food: 0.5}, {x: 740, food: 0.35}, {x: 1180, food: 0.45}, {x: 1380}, {x: 1520}]} />
          <BrickWall x={960} y={T.tableY} w={T.depthX} rise={T.depthY} t={26} courseH={21} perRow={2} bricks={75} warm={0.85} clipTop={T.ceil} id="nyew" />
          <StickFigure x={292} y={716} scale={3.4} {...MOM} pose={{...POSES.sitTableDown, headTilt: 10, headDy: 1}} eyes="sad" brows={12} look={[7, 3]} glow="amber" glowStrength={0.5} />
        </Layer>
      </Camera>
      <DateChip text="THU · DEC 31" opacity={1 - ramp(f, 150, 165)} />
      <SilenceMeter days={75} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ S8: the pillow wall */
export const SorryS08: React.FC = () => {
  const f = useF();
  const zoom = usePush(300, 1.0, 1.05);
  return (
    <AbsoluteFill style={{background: '#141c33'}}>
      <Camera zoom={zoom} ox={1000} oy={560}>
        <Layer>
          <KidsRoom f={f} />
          <PillowWall x={850} y={880} rows={6} />
          <StickFigure x={560} y={BED_L.y - 112} scale={3.4} {...MAX} pose={POSES.sitLookUp} eyes="open" brows={6} look={[7, -2]} glow="rim" />
          <StickFigure x={1190} y={BED_R.y - 112} scale={3.4 * THEO_SCALE} {...THEO} pose={POSES.pillowHug} eyes="half" brows={-10} look={[6, 2]} glow="rim" />
          <g transform={`translate(${1190 + 26} ${BED_R.y - 150})`}>
            <rect x={-40} y={-26} width={80} height={52} rx={18} fill="#f4f1e8" transform="rotate(-6)" />
          </g>
          <StickFigure x={1772} y={720} scale={3.7} {...BEN} facing={-1} pose={{armF: [128, -18], armB: [-6, -4], legF: [5, 0], legB: [-5, 0], headTilt: 2}} eyes="wide" brows={8} look={[6, 0]} glow="amber" glowStrength={0.9} />
        </Layer>
      </Camera>
      <Subtitle text="Did you say sorry to Uncle Leo?" x={560} y={520} from={0} to={9999} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ S13: the apology, the wall starts to fall */
export const SorryS13: React.FC = () => {
  const f = useF();
  const zoom = usePush(300, 1.0, 1.05);
  const crack = ramp(f, 40, 120);
  const collapse = ramp(f, 110, 300) * 0.5;
  return (
    <AbsoluteFill style={{background: '#221f1b'}}>
      <Camera zoom={zoom} ox={1200} oy={560}>
        <Layer>
          <MomGarage day doorUp={1} f={f} sun={0.7} />
          <PingPongTable g={GT} id="s13" light={0.5} />
          <PaddleFlat x={800} y={690} color={BLUE} s={1.0} rotate={8} />
          <PaddleFlat x={1190} y={688} color={GREEN} s={1.05} rotate={-12} />
          <BrickWall {...WALL_GARAGE} bricks={127} warm={0.6} crack={crack} collapse={collapse} clipTop={76} id="s13w" />
          <StickFigure x={1585} y={676} scale={3.6} {...LEO} facing={-1} pose={POSES.stand} eyes="sad" brows={10} look={[6, 0]} glow="rim" glowStrength={1} />
          <StickFigure x={1395} y={722} scale={3.6} {...BEN} facing={1} pose={{...POSES.stand, headTilt: 4}} eyes="sad" brows={12} look={[7, 1]} glow="amber" glowStrength={0.7} />
        </Layer>
      </Camera>
      <Subtitle text="I'm sorry." x={1395} y={430} from={0} to={9999} />
      <SilenceMeter days={127} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ S17: the spring garden, the brick barbecue */
export const SorryS17: React.FC = () => {
  const f = useF();
  const zoom = usePush(360, 1.0, 1.04);
  const g2: TableGeo = {x: 1090, y: 752, len: 300, dx: 80, dy: 42, h: 92};
  const rally = (f % 44) / 44;
  const half = rally < 0.5;
  const k = half ? rally * 2 : (rally - 0.5) * 2;
  const bx = half ? 1080 + k * 380 : 1460 - k * 380;
  const by = 668 - Math.sin(k * Math.PI) * 70 + (k > 0.5 ? 0 : 0);
  return (
    <AbsoluteFill style={{background: '#2c2f5c'}}>
      <Camera zoom={zoom} ox={960} oy={640}>
        <Layer>
          <Garden f={f} dusk={0.45} />
          {/* the boys' garden ping-pong table (further back) */}
          <PingPongTable g={g2} id="s17t" light={0.6} />
          <StickFigure x={1042} y={737} scale={2.3} {...MAX} pose={POSES.forehand} eyes="happy" glow="amber" glowStrength={0.5} itemF={<Paddle color={BLUE} angle={50} />} />
          <StickFigure x={1478} y={741} scale={2.3 * THEO_SCALE} {...THEO} facing={-1} pose={POSES.paddleReady} eyes="happy" glow="amber" glowStrength={0.5} itemF={<Paddle color={GREEN} angle={20} />} />
          <Ball x={bx} y={by} r={5} />
          {/* the long table: Mom at the head, Leo with the guitar */}
          <Chair x={322} y={1040} facing={1} />
          <Chair x={872} y={1040} facing={-1} />
          <LongTable x0={360} x1={820} y={850} dx={80} dy={46} places={[{x: 400, food: 0.6}, {x: 560, food: 0.7}, {x: 700, food: 0.5}]} />
          <StickFigure x={306} y={878} scale={3.4} {...MOM} pose={{...POSES.sitTable, armF: [40, 60], armB: [34, 66]}} eyes="happy" look={[7, -1]} glow="amber" glowStrength={0.7} />
          <StickFigure x={888} y={878} scale={3.4} {...LEO} facing={-1} pose={{...POSES.guitar, armF: [12, 22], armB: [62, 8]}} eyes="happy" look={[6, 2]} glow="amber" glowStrength={0.7} />
          <Guitar x={846} y={848} s={0.86} angle={-64} body="#b77a45" />
          {/* Ben at the brick barbecue he built with Leo */}
          <StickFigure x={1772} y={822} scale={3.5} {...BEN} facing={-1} pose={{armF: [70, 30], armB: [30, 40], legF: [4, 0], legB: [-4, 0], lean: 6, headTilt: 10}} eyes="happy" look={[6, 3]} glow="amber" glowStrength={0.8} itemF={<Tongs angle={170} />} />
          <Barbecue x={1700} y={1004} s={1.05} f={f} />
        </Layer>
      </Camera>
      <Subtitle text="Sorry!" x={1042} y={612} from={0} to={9999} />
      <Vignette strength={0.32} />
    </AbsoluteFill>
  );
};
