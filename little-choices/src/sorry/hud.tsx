import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {HAND} from '../fonts';
import {ease} from '../time';
import {mixHex, rnd} from './props';

/* ------------------------------------------------------------------ SILENCE meter (HUD, frame px) */

const COLS = 4;
const ROWS = 6;
/** How many of the icon's 24 bricks are filled after `days` (fast at first, then it saturates; never quite full). */
export const iconBricks = (days: number) => Math.round((COLS * ROWS) * (1 - Math.exp(-days / 45)));
const daysText = (d: number) => `${d} ${d === 1 ? 'day' : 'days'}`;

/**
 * Series meter for SORRY: a small card in the top-right corner. Label SILENCE, a mini brick wall
 * that fills row by row, readout "N days". Colder as it grows; `roll` counts it down to 0,
 * `tumble` knocks the icon's bricks out, `warm` turns the card amber.
 */
export const SilenceMeter: React.FC<{
  days: number; roll?: number; tumble?: number; warm?: number; opacity?: number; add?: number; right?: number; top?: number;
}> = ({days, roll = 0, tumble = 0, warm = 0, opacity = 1, add = 1, right = 64, top = 52}) => {
  const shown = Math.round(days * (1 - ease(Math.min(1, roll))));
  const filled = iconBricks(days);
  const cold = interpolate(days, [3, 80], [0.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (1 - warm);
  const bw = 34;
  const bh = 15;
  const W = COLS * bw;
  const H = ROWS * bh;
  const brickCol = mixHex(mixHex('#a5573c', '#6e6a78', cold * 0.7), '#d98a4a', warm);
  const glowCol = warm > 0.5 ? 'rgba(255,179,92,0.75)' : `rgba(95,211,255,${0.25 + 0.5 * cold})`;
  const slots: React.ReactNode[] = [];
  let k = 0;
  for (let r = 0; r < ROWS; r++) {
    const odd = r % 2 === 1;
    const n = odd ? COLS + 1 : COLS;
    for (let c = 0; c < n; c++) {
      const x0 = odd ? Math.max(0, (c - 0.5) * bw) : c * bw;
      const x1 = odd ? Math.min(W, (c + 0.5) * bw) : (c + 1) * bw;
      const y0 = H - (r + 1) * bh;
      const idx = k++;
      const on = idx < filled;
      const isNew = idx === filled - 1 && add < 1;
      const tt = Math.max(0, tumble * 1.6 - rnd(idx, 4) * 0.6);
      const dy = (isNew ? -(1 - ease(add)) * 40 : 0) + (on && tt > 0 ? 160 * tt * tt : 0);
      const rot = on && tt > 0 ? (rnd(idx, 6) - 0.5) * 120 * tt : 0;
      const op = on ? (isNew ? Math.min(1, add * 3) : 1) * (tt > 0 ? Math.max(0, 1 - tt) : 1) : 1;
      slots.push(
        on ? (
          <rect key={idx} x={x0 + 1.5} y={y0 + 1.5} width={x1 - x0 - 3} height={bh - 3} rx={2} fill={mixHex(brickCol, '#ffffff', rnd(idx, 2) * 0.12)} opacity={op}
            transform={`translate(0 ${dy}) rotate(${rot} ${(x0 + x1) / 2} ${y0 + bh / 2})`} />
        ) : (
          <rect key={idx} x={x0 + 1.5} y={y0 + 1.5} width={x1 - x0 - 3} height={bh - 3} rx={2} fill="none" stroke="#5a6372" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.6} />
        ),
      );
    }
  }
  return (
    <div style={{
      position: 'absolute', right, top, width: 236, opacity, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      background: warm > 0.5 ? 'rgba(40,24,12,0.86)' : 'rgba(14,18,26,0.84)', borderRadius: 28, padding: '14px 0 14px',
      boxShadow: `0 6px 24px rgba(0,0,0,0.5), 0 0 ${18 + 26 * Math.max(cold, warm)}px ${glowCol}`,
      border: `2px solid ${warm > 0.5 ? 'rgba(255,190,120,0.6)' : 'rgba(120,140,160,0.35)'}`,
    }}>
      <div style={{fontFamily: HAND, fontSize: 32, color: warm > 0.5 ? '#ffe3b8' : '#cfd6e2', letterSpacing: 4, whiteSpace: 'nowrap', textShadow: '0 0 8px rgba(0,0,0,0.9)'}}>SILENCE</div>
      <svg width={W + 12} height={H + 12} viewBox={`-6 -6 ${W + 12} ${H + 12}`} style={{overflow: 'visible'}}>
        {slots}
      </svg>
      <div style={{
        fontFamily: HAND, fontSize: 44, whiteSpace: 'nowrap', lineHeight: 1.1,
        color: warm > 0.5 ? '#ffe3b8' : cold > 0.6 ? '#bdefff' : '#ffffff',
        textShadow: `0 0 ${6 + 14 * Math.max(cold, warm)}px ${glowCol}, 0 0 4px rgba(0,0,0,0.9)`,
        filter: roll > 0 && roll < 1 ? 'blur(0.6px)' : undefined,
      }}>
        {daysText(shown)}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ split screen with the wall as the divider */

/**
 * Two full-frame scenes side by side. `lx` / `rx` = the world x that lands in the middle of each half.
 * The divider is drawn by the caller (usually a face-on BrickWall) on top.
 */
export const SplitScreen: React.FC<{left: React.ReactNode; right: React.ReactNode; lx?: number; rx?: number; gap?: number; children?: React.ReactNode}> = ({
  left, right, lx = 960, rx = 960, gap = 0, children,
}) => (
  <AbsoluteFill style={{background: '#07090c'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 960 - gap / 2, height: 1080, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 480 - lx, top: 0, width: 1920, height: 1080}}>{left}</div>
    </div>
    <div style={{position: 'absolute', left: 960 + gap / 2, top: 0, width: 960 - gap / 2, height: 1080, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 480 - rx - gap / 2, top: 0, width: 1920, height: 1080}}>{right}</div>
    </div>
    {children}
  </AbsoluteFill>
);
