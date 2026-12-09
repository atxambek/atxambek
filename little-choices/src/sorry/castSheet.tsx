import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POSES, StickFigure} from '../characters/StickFigure';
import {HAND} from '../fonts';
import {BEN, BLUE, GREEN, LEO, LITTLE_BEN, LITTLE_LEO, MAX, MOM, THEO, THEO_SCALE} from './cast';
import {SilenceMeter} from './hud';
import {BrickWall, netFront, Paddle, PingPongTable} from './props';

/** Cast + key props on one sheet (design reference / QA). */
export const SorryCastSheet: React.FC = () => {
  const g = {x: 1080, y: 860, len: 560, dx: 140, dy: 80, h: 160};
  const nf = netFront(g);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#c9b79a, #8f7a5e)'}}>
      <svg width={1920} height={1080}>
        <StickFigure x={150} y={560} scale={3.6} {...BEN} itemF={<Paddle color={BLUE} angle={20} />} pose={POSES.paddleReady} />
        <StickFigure x={360} y={560} scale={3.6} {...LEO} facing={-1} itemF={<Paddle color={GREEN} angle={20} />} pose={POSES.paddleReady} />
        <StickFigure x={560} y={580} scale={3.6} {...MOM} eyes="happy" />
        <StickFigure x={720} y={600} scale={3.6} {...MAX} eyes="open" />
        <StickFigure x={860} y={610} scale={3.6 * THEO_SCALE} {...THEO} eyes="open" />
        <StickFigure x={150} y={960} scale={5} {...BEN} brows={10} eyes="sad" />
        <StickFigure x={420} y={960} scale={5} {...LEO} facing={-1} brows={-8} />
        <StickFigure x={640} y={960} scale={2.6} {...LITTLE_BEN} itemF={<Paddle color={BLUE} />} pose={POSES.paddleReady} />
        <StickFigure x={800} y={960} scale={2.4} {...LITTLE_LEO} facing={-1} itemF={<Paddle color={GREEN} />} pose={POSES.paddleReady} />
        <PingPongTable g={g} id="cs" />
        <BrickWall x={nf.x} y={nf.y} w={g.dx} rise={g.dy} t={22} courseH={22} perRow={3} bricks={17.6} id="cs" />
        <BrickWall x={1600} y={500} w={110} courseH={44} perRow={2} bricks={6} id="cs2" warm={1} />
        <BrickWall x={1760} y={500} w={110} courseH={44} perRow={2} bricks={9} id="cs3" warm={1} collapse={0.4} crack={1} />
      </svg>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: HAND, fontSize: 40, color: '#1a1410'}}>BEN · LEO · MOM · MAX · THEO</div>
      <SilenceMeter days={35} top={40} right={360} />
      <SilenceMeter days={127} roll={0.5} tumble={0.3} warm={1} top={40} right={60} />
    </AbsoluteFill>
  );
};
