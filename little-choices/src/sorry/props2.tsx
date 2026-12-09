import React from 'react';
import {HAND} from '../fonts';
import {INK} from '../theme';
import {ease} from '../time';
import {SH, SW} from '../props/Inserts';
import {BLUE, GREEN} from './cast';
import {DISPLAY, mixHex, rnd, TABLE_TOP} from './props';

/**
 * SORRY — phase 2 props: Leo's car, the score cards, the cardboard trophy, the brick pile, Mom's tea,
 * Ben's dining table, the book net, the folded table, round portrait insets and the "Rematch?" chat.
 */

/** World point → frame px under a Camera (zoom about (ox, oy)). */
export const scr = (x: number, y: number, zoom: number, ox = 960, oy = 540): [number, number] => [ox + (x - ox) * zoom, oy + (y - oy) * zoom];

/* ------------------------------------------------------------------ Leo's car, seen from behind */

/** (x, y) = ground under the rear bumper (world px). brake / reverse = light levels 0..1. */
export const CarRear: React.FC<{x: number; y: number; s?: number; color?: string; brake?: number; reverse?: number; skew?: number}> = ({
  x, y, s = 1, color = '#2c4a3c', brake = 0, reverse = 0, skew = 0,
}) => {
  const tail = 0.65 + 0.35 * brake;
  return (
    <g transform={`translate(${x} ${y}) skewX(${skew}) scale(${s})`}>
      <defs>
        <radialGradient id="carTail">
          <stop offset="0" stopColor="#ff3a2a" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ff3a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={200} ry={18} fill="#000" opacity={0.55} />
      <rect x={-156} y={-50} width={52} height={50} rx={12} fill="#0b0c0e" />
      <rect x={104} y={-50} width={52} height={50} rx={12} fill="#0b0c0e" />
      <path d="M-172,-42 L-172,-122 Q-170,-144 -150,-150 L150,-150 Q170,-144 172,-122 L172,-42 Q172,-28 156,-28 L-156,-28 Q-172,-28 -172,-42 Z" fill={color} />
      <path d="M-132,-150 L-110,-226 Q-102,-240 -86,-240 L86,-240 Q102,-240 110,-226 L132,-150 Z" fill={mixHex(color, '#000000', 0.25)} />
      <path d="M-116,-158 L-97,-218 Q-91,-228 -79,-228 L79,-228 Q91,-228 97,-218 L116,-158 Z" fill="#0c171e" />
      <path d="M-90,-170 L-70,-216 L-40,-216 L-62,-170 Z" fill="#9fb8c8" opacity={0.12} />
      <rect x={-172} y={-60} width={344} height={8} fill="#000" opacity={0.25} />
      <rect x={-46} y={-92} width={92} height={28} rx={4} fill="#cfcabd" opacity={0.75} />
      {/* tail lights */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <ellipse cx={k * 132} cy={-112} rx={70 + 40 * brake} ry={44 + 20 * brake} fill="url(#carTail)" opacity={0.55 * tail} />
          <rect x={k > 0 ? 100 : -164} y={-128} width={64} height={30} rx={9} fill="#ff2a22" opacity={tail} />
          <rect x={k > 0 ? 108 : -156} y={-122} width={30} height={10} rx={4} fill="#ffd0c8" opacity={0.5 * tail} />
          {reverse > 0 && <rect x={k > 0 ? 112 : -150} y={-82} width={36} height={14} rx={5} fill="#f4f6ff" opacity={reverse} />}
        </g>
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ score cards */

const FlipCard: React.FC<{x: number; y: number; w: number; h: number; from: number; to: number; t: number; color: string}> = ({x, y, w, h, from, to, t, color}) => {
  // first half: the old number folds away; second half: the new one unfolds
  const k = Math.max(0, Math.min(1, t));
  const show = k < 0.5 ? from : to;
  const sy = k < 0.5 ? 1 - ease(k * 2) : ease((k - 0.5) * 2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={14} fill="#1a1612" />
      <g transform={`scale(1 ${Math.max(0.02, sy)})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#f4efe4" />
        <rect x={-w / 2} y={-3} width={w} height={6} fill="#000" opacity={0.18} />
        <text x={0} y={h * 0.3} textAnchor="middle" fontFamily={DISPLAY} fontSize={h * 0.78} fill={color}>{show}</text>
      </g>
      <rect x={-w / 2 - 8} y={-h / 2 - 16} width={w + 16} height={12} rx={5} fill="#3a2a1e" />
    </g>
  );
};

/** Flip scoreboard (world px, (x, y) = centre). Ben's card on the left (blue digits), Leo's on the right (green). */
export const ScoreCards: React.FC<{x: number; y: number; s?: number; l: [number, number]; r: [number, number]; tl?: number; tr?: number}> = ({x, y, s = 1, l, r, tl = 0, tr = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-250,150 L250,150 L220,120 L-220,120 Z" fill="#2a1d14" />
    <rect x={-230} y={-130} width={460} height={252} rx={18} fill="#3a2a1e" />
    <FlipCard x={-110} y={-4} w={170} h={200} from={l[0]} to={l[1]} t={tl} color="#1f5fa8" />
    <FlipCard x={110} y={-4} w={170} h={200} from={r[0]} to={r[1]} t={tr} color="#23804a" />
    <circle cx={0} cy={-34} r={9} fill="#f4efe4" />
    <circle cx={0} cy={26} r={9} fill="#f4efe4" />
  </g>
);

/* ------------------------------------------------------------------ the cardboard CHAMPS trophy */

export const CardboardTrophy: React.FC<{x: number; y: number; s?: number; label?: boolean; rotate?: number}> = ({x, y, s = 1, label = true, rotate = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
    <path d="M-80,-120 L80,-120 L62,-20 Q0,22 -62,-20 Z" fill="#d8a94a" />
    <path d="M-80,-100 q-46,4 -40,46 q6,28 44,22 M80,-100 q46,4 40,46 q-6,28 -44,22" stroke="#d8a94a" strokeWidth={14} fill="none" />
    <rect x={-16} y={4} width={32} height={46} fill="#c99a3e" />
    <rect x={-56} y={46} width={112} height={26} rx={4} fill="#b9882e" />
    <path d="M-80,-120 L80,-120 L62,-20 Q0,22 -62,-20 Z" fill="none" stroke="#8a6420" strokeWidth={4} strokeDasharray="10 6" opacity={0.6} />
    {label && <text x={0} y={-58} textAnchor="middle" fontFamily={HAND} fontSize={44} fill="#4a3010">CHAMPS</text>}
  </g>
);

/* ------------------------------------------------------------------ the old bricks */

/** A heap of old bricks (world px, (x, y) = floor centre). n = how many are left. */
export const BrickPile: React.FC<{x: number; y: number; n: number; s?: number}> = ({x, y, n, s = 1}) => {
  const out: React.ReactNode[] = [];
  let k = 0;
  const rows = [7, 6, 5, 4, 3, 2];
  rows.forEach((cnt, r) => {
    for (let i = 0; i < cnt; i++) {
      if (k >= n) return;
      const bx = (i - (cnt - 1) / 2) * 54 + (rnd(k, 3) - 0.5) * 10;
      const by = -r * 22 - 11;
      out.push(<rect key={k} x={bx - 25} y={by - 11} width={50} height={22} rx={2} fill={mixHex('#a5573c', '#c06e4c', rnd(k, 4))} stroke="#3f2417" strokeWidth={2.5}
        transform={`rotate(${(rnd(k, 5) - 0.5) * 14} ${bx} ${by})`} />);
      k++;
    }
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={210} ry={18} fill="#000" opacity={0.28} />
      {out}
    </g>
  );
};

/** One brick in the hand (figure units). */
export const HandBrick: React.FC<{n?: number; small?: boolean}> = ({n = 1, small = false}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <rect key={i} x={small ? -3.5 : -6} y={-3 - i * (small ? 3 : 4.4)} width={small ? 7 : 12} height={small ? 3 : 4.4} rx={0.6} fill={mixHex('#a5573c', '#c06e4c', rnd(i, 7))} stroke="#3f2417" strokeWidth={0.5} />
    ))}
  </g>
);

/* ------------------------------------------------------------------ Mom's favourite tea (generic, no brand) */

export const TeaBox: React.FC<{x: number; y: number; s?: number; glow?: number; tilt?: number}> = ({x, y, s = 1, glow = 0, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    {glow > 0 && <ellipse cx={0} cy={-44} rx={70} ry={70} fill="#ffcf7a" opacity={0.22 * glow} />}
    <rect x={-30} y={-84} width={60} height={84} rx={4} fill="#c9603a" />
    <rect x={-30} y={-84} width={60} height={20} rx={4} fill="#e8b45a" />
    <path d="M-14,-42 L14,-42 L11,-22 Q0,-16 -11,-22 Z" fill="#f6ead2" />
    <path d="M14,-38 q9,1 7,9 q-2,5 -9,3" stroke="#f6ead2" strokeWidth={3} fill="none" />
    <path d="M-4,-50 q-4,-6 0,-12 M4,-50 q-4,-6 0,-12" stroke="#f6ead2" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <path d="M-20,-10 q10,-8 20,0 t20,0" stroke="#3f7a3a" strokeWidth={4} fill="none" />
  </g>
);

/* ------------------------------------------------------------------ Ben's dining table (wood, no cloth) */

export const WoodTable: React.FC<{x0: number; x1: number; y: number; dx?: number; dy?: number; h?: number; color?: string; children?: React.ReactNode}> = ({
  x0, x1, y, dx = 90, dy = 50, h = 110, color = '#8a6a4a', children,
}) => (
  <g>
    <ellipse cx={(x0 + x1) / 2 + dx / 2} cy={y + h - 6} rx={(x1 - x0) * 0.6} ry={22} fill="#000" opacity={0.28} />
    {[x0 + 24 + dx, x1 - 24 + dx].map((lx) => <rect key={lx} x={lx - 7} y={y - dy + 12} width={14} height={h - 12} fill={mixHex(color, '#000000', 0.55)} />)}
    <polygon points={`${x0},${y} ${x1},${y} ${x1 + dx},${y - dy} ${x0 + dx},${y - dy}`} fill={color} />
    <polygon points={`${x0},${y} ${x1},${y} ${x1 + dx},${y - dy} ${x0 + dx},${y - dy}`} fill="#fff" opacity={0.06} />
    <rect x={x0} y={y} width={x1 - x0} height={14} fill={mixHex(color, '#000000', 0.3)} />
    <polygon points={`${x1},${y} ${x1 + dx},${y - dy} ${x1 + dx},${y - dy + 14} ${x1},${y + 14}`} fill={mixHex(color, '#000000', 0.45)} />
    {[x0 + 24, x1 - 24].map((lx) => <rect key={lx} x={lx - 8} y={y + 14} width={16} height={h - 14} fill={mixHex(color, '#000000', 0.4)} />)}
    {children}
  </g>
);

/** A row of books standing across the table as a ping-pong net (world px, along the depth from (x, y)). */
export const BookNet: React.FC<{x: number; y: number; dx: number; dy: number; n?: number}> = ({x, y, dx, dy, n = 6}) => {
  const colors = ['#c9433a', '#3d6ab0', '#e0b13a', '#4a8a5a', '#8a4a9a', '#d87a3a'];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const k = 1 - (i + 0.5) / n; // far first
        const bx = x + dx * k;
        const by = y - dy * k;
        const hh = 30 + rnd(i, 3) * 12;
        return <rect key={i} x={bx - 7} y={by - hh} width={14 + rnd(i, 4) * 6} height={hh} rx={2} fill={colors[i % colors.length]} stroke="#000" strokeOpacity={0.25} strokeWidth={1.5} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ the folded table (Ben's garage, Feb 7) */

/** Ping-pong table with its right half folded up into a backboard (world px, same geometry idea as PingPongTable). */
export const FoldedTable: React.FC<{x: number; y: number; len: number; dx: number; dy: number; h: number; shake?: number}> = ({x, y, len, dx, dy, h, shake = 0}) => {
  const th = Math.max(8, h * 0.07);
  const xm = x + len / 2;
  const H = len / 2;
  const sx = Math.sin(shake * 40) * shake * 2;
  return (
    <g>
      <ellipse cx={x + len / 2 + dx / 2} cy={y + h - dy / 2 + 6} rx={len * 0.55} ry={dy * 0.75 + 14} fill="#000" opacity={0.32} />
      {/* back legs */}
      <rect x={x + dx + 21} y={y - dy + th} width={10} height={h - th} fill="#0d0f12" />
      <rect x={xm + dx - 14} y={y - dy + th} width={10} height={h - th} fill="#0d0f12" />
      {/* the folded half: a vertical board */}
      <g transform={`translate(${sx} 0)`}>
        <polygon points={`${xm},${y} ${xm + dx},${y - dy} ${xm + dx},${y - dy - H} ${xm},${y - H}`} fill={mixHex(TABLE_TOP, '#0e2a21', 0.25)} />
        <polygon points={`${xm + 4},${y - 6} ${xm + dx - 4},${y - dy - 4} ${xm + dx - 4},${y - dy - H + 6} ${xm + 4},${y - H + 8}`} fill="none" stroke="#e9f2ee" strokeWidth={3} opacity={0.85} />
        <line x1={xm + dx / 2} y1={y - dy / 2 - 4} x2={xm + dx / 2} y2={y - dy / 2 - H + 6} stroke="#e9f2ee" strokeWidth={2} opacity={0.7} />
        <rect x={xm - 6} y={y - H} width={6} height={H} fill="#123a2e" />
      </g>
      {/* the flat half */}
      <rect x={x} y={y} width={len / 2} height={th} fill="#15402f" />
      <polygon points={`${x},${y} ${xm},${y} ${xm + dx},${y - dy} ${x + dx},${y - dy}`} fill={TABLE_TOP} />
      <polygon points={`${x + 5},${y - 3} ${xm - 3},${y - 3} ${xm + dx - 3},${y - dy + 3} ${x + dx + 5},${y - dy + 3}`} fill="none" stroke="#e9f2ee" strokeWidth={3.2} opacity={0.9} />
      <rect x={x + 21} y={y + th} width={10} height={h - th} fill="#16191e" />
      <rect x={xm - 16} y={y + th} width={10} height={h - th} fill="#16191e" />
    </g>
  );
};

/* ------------------------------------------------------------------ round portrait insets (who is on the phone) */

/** A round inset with a character's head (frame px). Pass a StickFigure placed in a 200x200 box as children. */
export const PortraitBubble: React.FC<{x: number; y: number; r?: number; bg: string; ring: string; opacity?: number; id: string; children: React.ReactNode}> = ({x, y, r = 110, bg, ring, opacity = 1, id, children}) => (
  <svg style={{position: 'absolute', left: x - r - 10, top: y - r - 10, opacity, overflow: 'visible'}} width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
    <defs>
      <clipPath id={`pb${id}`}>
        <circle r={r} />
      </clipPath>
    </defs>
    <circle r={r + 8} fill="#000" opacity={0.35} />
    <g clipPath={`url(#pb${id})`}>
      <circle r={r} fill={bg} />
      <g transform={`scale(${r / 100})`}>{children}</g>
    </g>
    <circle r={r} fill="none" stroke={ring} strokeWidth={5} />
  </svg>
);

/* ------------------------------------------------------------------ the "Rematch?" chat (local 400x820 phone screen) */

const MSG = ['Rematch?', 'Sunday, 3 PM.', "Mom's garage."];

/** The paddles photo as a little picture (local px). */
const PaddlesPic: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={16} fill="#6b4a32" />
    {Array.from({length: 5}).map((_, i) => <rect key={i} x={0} y={(i + 0.5) * (h / 5)} width={w} height={2} fill="#000" opacity={0.15} />)}
    <g transform={`translate(${w * 0.34} ${h * 0.52}) rotate(-62)`}>
      <rect x={-6} y={18} width={12} height={34} rx={4} fill="#c99a62" />
      <ellipse cx={0} cy={0} rx={30} ry={33} fill={BLUE} />
    </g>
    <g transform={`translate(${w * 0.66} ${h * 0.5}) rotate(58)`}>
      <rect x={-6} y={18} width={12} height={34} rx={4} fill="#c99a62" />
      <ellipse cx={0} cy={0} rx={30} ry={33} fill={GREEN} />
    </g>
  </g>
);

/**
 * typed 0..1 = how much of the message is in the input field; sent 0..1 = it flies up into a blue bubble.
 * Text is 34 px local (the insert draws the phone at >= 1.1, so it stays over 32 px on screen).
 */
export const RematchChat: React.FC<{typed: number; sent: number}> = ({typed, sent}) => {
  const total = MSG.join(' ').length;
  let left = Math.round(total * Math.max(0, Math.min(1, typed)));
  const lines = MSG.map((l) => {
    const take = Math.max(0, Math.min(l.length, left));
    left -= l.length + 1;
    return l.slice(0, take);
  });
  const k = ease(Math.max(0, Math.min(1, sent)));
  const caret = typed > 0 && typed < 1;
  return (
    <g>
      <rect width={SW} height={SH} fill="#121b24" />
      <rect width={SW} height={124} fill="#1b2733" />
      <circle cx={62} cy={90} r={26} fill={GREEN} />
      <text x={62} y={103} textAnchor="middle" fontFamily={HAND} fontSize={36} fill="#0f2416">L</text>
      <text x={104} y={102} fontFamily={HAND} fontSize={38} fill="#fff">Leo</text>
      {/* the last message, from before the fight */}
      <rect x={28} y={170} width={290} height={70} rx={26} fill="#2b3642" />
      <text x={50} y={216} fontFamily={HAND} fontSize={34} fill="#dfe8f0">See you at Mom's!</text>
      {sent <= 0 ? (
        <g>
          {/* compose: the photo + the typed text */}
          <rect x={18} y={436} width={364} height={360} rx={26} fill="#1e2a36" />
          <PaddlesPic x={36} y={452} w={190} h={140} />
          {lines.map((l, i) => (
            <text key={i} x={40} y={650 + i * 44} fontFamily={HAND} fontSize={34} fill="#fff">{l}{caret && l.length && (i === lines.length - 1 || !lines[i + 1]) ? '|' : ''}</text>
          ))}
          <circle cx={334} cy={742} r={34} fill={typed >= 1 ? '#3c8dd6' : '#3a4654'} />
          <path d="M318,742 L350,742 M338,728 L352,742 L338,756" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <g transform={`translate(0 ${(1 - k) * 160})`} opacity={Math.min(1, sent * 3)}>
          <rect x={120} y={280} width={262} height={340} rx={28} fill="#3c8dd6" />
          <PaddlesPic x={136} y={296} w={230} h={150} />
          {MSG.map((l, i) => <text key={i} x={140} y={500 + i * 42} fontFamily={HAND} fontSize={34} fill="#fff">{l}</text>)}
          <path d="M322,640 l10,10 l20,-22 M340,640 l10,10 l20,-22" stroke="#9fd0ff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={k} />
        </g>
      )}
    </g>
  );
};

/** A thumb hovering over a phone (frame/world px); `press` 0..1 dips it in. */
export const Thumb: React.FC<{x: number; y: number; rotate?: number; press?: number}> = ({x, y, rotate = -28, press = 0}) => (
  <g transform={`translate(${x} ${y + press * 12}) rotate(${rotate})`}>
    <rect x={-34} y={0} width={68} height={360} rx={34} fill={INK} stroke="#9aa6bb" strokeOpacity={0.35} strokeWidth={3} />
  </g>
);
