import React from 'react';
import {WARM} from '../theme';
import {LightPool} from '../ui/UI';
import {ChampsPhoto, mixHex, RainOnGlass, rnd} from './props';
import {TeaBox} from './props2';

/**
 * SORRY — phase 2 sets: the driveway in the first rain (S6), Mom's kitchen (Oct 31), the supermarket aisle (Nov 21),
 * Ben's garage (Feb 7), the summer yard of the flashbacks and Ben's fridge door at night (S11).
 */

/* ================================================================== RAIN (frame-wide streaks) */

export const Rain: React.FC<{f: number; n?: number; slant?: number; color?: string; opacity?: number; seed?: number}> = ({f, n = 150, slant = 0.16, color = '#b8c8dc', opacity = 0.5, seed = 3}) => (
  <g opacity={opacity}>
    {Array.from({length: n}).map((_, i) => {
      const sp = 26 + rnd(i, seed) * 14;
      const len = 26 + rnd(i, seed + 1) * 30;
      const y = ((rnd(i, seed + 2) * 1300 + f * sp) % 1300) - 120;
      const x = rnd(i, seed + 3) * 2100 - 90 - y * slant;
      return <line key={i} x1={x} y1={y} x2={x - len * slant} y2={y + len} stroke={color} strokeWidth={1.6 + rnd(i, seed + 4)} strokeLinecap="round" opacity={0.35 + rnd(i, seed + 5) * 0.5} />;
    })}
  </g>
);

/* ================================================================== S6: MOM'S DRIVEWAY, NIGHT, THE FIRST RAIN */

/** Opening of the garage seen from the street (world px). */
export const DRIVE_GARAGE = {x0: 920, x1: 1300, y0: 600, y1: 880};

export const Driveway: React.FC<{f: number; momWindow?: number}> = ({f, momWindow = 1}) => {
  const G = DRIVE_GARAGE;
  return (
    <g>
      <defs>
        <linearGradient id="dwSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b14" />
          <stop offset="1" stopColor="#1c2638" />
        </linearGradient>
        <linearGradient id="dwGarage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98a4e" />
          <stop offset="1" stopColor="#5a3a22" />
        </linearGradient>
        <linearGradient id="dwRefl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc77a" stopOpacity={0.5} />
          <stop offset="1" stopColor="#ffc77a" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="dwLamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe2ff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#cfe2ff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#dwSky)" />
      {/* trees behind the houses */}
      {Array.from({length: 10}).map((_, i) => <circle key={i} cx={900 + i * 120} cy={470 - rnd(i, 2) * 60} r={80 + rnd(i, 3) * 40} fill="#0c1220" />)}
      {/* the house */}
      <path d="M30,262 L450,70 L870,262 Z" fill="#17130f" />
      <rect x={60} y={250} width={780} height={630} fill="#2a241e" />
      <rect x={60} y={556} width={780} height={8} fill="#1a1612" />
      {/* Mom's window (upper left): curtain pulled aside */}
      <rect x={168} y={308} width={184} height={184} rx={4} fill="#1a1612" />
      <rect x={180} y={320} width={160} height={160} fill="#ffcf8a" opacity={0.25 + 0.75 * momWindow} />
      <LightPool id="dwMomWin" x={260} y={400} rx={190} ry={170} color={WARM.lamp} opacity={0.3 * momWindow} />
      <path d="M180,320 C210,380 200,440 214,480 L180,480 Z" fill="#8a3f34" />
      <path d="M340,320 C300,360 290,420 300,480 L340,480 Z" fill="#8a3f34" />
      <rect x={256} y={320} width={8} height={160} fill="#1a1612" opacity={0.6} />
      {/* second upper window, curtain drawn */}
      <rect x={510} y={320} width={160} height={160} fill="#3a2a1c" />
      <rect x={522} y={332} width={136} height={136} fill="#c98a4e" opacity={0.35} />
      {/* ground floor: window + front door with a porch light */}
      <rect x={140} y={640} width={190} height={150} fill="#ffcf8a" opacity={0.6} />
      <rect x={232} y={640} width={6} height={150} fill="#2a241e" />
      <rect x={420} y={690} width={110} height={190} fill="#3a2a1c" />
      <circle cx={508} cy={790} r={6} fill="#c9a06a" />
      <circle cx={475} cy={664} r={10} fill="#ffe2a6" />
      <LightPool id="dwPorch" x={475} y={700} rx={150} ry={140} color={WARM.lamp} opacity={0.35} />
      {/* the garage, door rolled up, the bulb on inside */}
      <path d="M860,470 L1100,400 L1360,470 Z" fill="#17130f" />
      <rect x={880} y={466} width={460} height={414} fill="#2a241e" />
      <rect x={G.x0} y={G.y0} width={G.x1 - G.x0} height={G.y1 - G.y0} fill="url(#dwGarage)" />
      <line x1={1110} y1={G.y0} x2={1110} y2={650} stroke="#1a120c" strokeWidth={3} />
      <circle cx={1110} cy={660} r={12} fill="#fff1c9" />
      <circle cx={1110} cy={660} r={44} fill="#ffd59a" opacity={0.35} />
      <rect x={940} y={700} width={110} height={10} fill="#3a281a" opacity={0.8} />
      <rect x={940} y={760} width={110} height={10} fill="#3a281a" opacity={0.8} />
      <polygon points="1000,820 1240,820 1270,800 1030,800" fill="#173a2c" />
      <rect x={1000} y={820} width={240} height={8} fill="#0f241b" />
      <rect x={G.x0 - 14} y={G.y0 - 14} width={G.x1 - G.x0 + 28} height={14} fill="#17130f" />
      <LightPool id="dwGar" x={1110} y={760} rx={420} ry={300} color={WARM.lamp} opacity={0.4} />
      {/* lawn, driveway, curb, street */}
      <rect y={880} width={1920} height={80} fill="#0d1612" />
      <polygon points={`${G.x0},880 ${G.x1},880 1440,960 800,960`} fill="#1d222b" />
      <rect y={955} width={1920} height={10} fill="#3a404a" />
      <rect y={965} width={1920} height={115} fill="#14181f" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={60 + i * 340} y={1030} width={160} height={8} fill="#c9c2a8" opacity={0.25} />)}
      {/* wet reflections: the garage light, the porch, the street lamp */}
      <rect x={G.x0 + 20} y={880} width={G.x1 - G.x0 - 40} height={80} fill="url(#dwRefl)" />
      {Array.from({length: 7}).map((_, i) => (
        <rect key={i} x={G.x0 + 40 + i * 50 + Math.sin(f * 0.2 + i) * 3} y={885} width={10} height={60 + rnd(i, 4) * 60} fill="#ffc77a" opacity={0.12 + 0.06 * Math.sin(f * 0.3 + i * 2)} />
      ))}
      <rect x={455} y={965} width={40} height={90} fill="url(#dwRefl)" opacity={0.6} />
      {/* street lamp (far right) */}
      <rect x={1736} y={500} width={10} height={460} fill="#0a0d12" />
      <path d="M1741,504 Q1741,470 1700,470 L1660,470" stroke="#0a0d12" strokeWidth={8} fill="none" />
      <rect x={1630} y={466} width={50} height={14} rx={6} fill="#dfe8ff" />
      <polygon points="1640,480 1670,480 1760,960 1550,960" fill="url(#dwLamp)" />
      <rect x={1640} y={965} width={30} height={110} fill="#cfe2ff" opacity={0.12} />
      {/* foreground tree (left), a few last leaves */}
      <path d="M-20,1080 C20,900 10,760 60,620 M40,760 C100,700 140,660 200,640 M30,860 C-10,820 -30,800 -60,780 M58,660 C80,600 70,560 90,500" stroke="#05070a" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[[200, 640], [150, 668], [96, 520], [120, 700]].map(([lx, ly], i) => (
        <ellipse key={i} cx={lx} cy={ly} rx={12} ry={7} fill="#b8652a" opacity={0.85} transform={`rotate(${30 + i * 50} ${lx} ${ly})`} />
      ))}
      {Array.from({length: 12}).map((_, i) => (
        <ellipse key={`l${i}`} cx={rnd(i, 21) * 1900} cy={890 + rnd(i, 22) * 170} rx={9} ry={5} fill="#a8562a" opacity={0.6} transform={`rotate(${rnd(i, 23) * 180} ${rnd(i, 21) * 1900} ${890 + rnd(i, 22) * 170})`} />
      ))}
    </g>
  );
};

/* ================================================================== OCT 31: MOM'S KITCHEN (warm, rain, a pumpkin) */

export const MomKitchen: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <radialGradient id="mkWall" cx="0.45" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#b47c4c" />
        <stop offset="0.6" stopColor="#5e3d27" />
        <stop offset="1" stopColor="#21160e" />
      </radialGradient>
      <linearGradient id="mkSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a101c" />
        <stop offset="1" stopColor="#1e2a40" />
      </linearGradient>
      <clipPath id="mkWin"><rect x={1212} y={222} width={336} height={306} /></clipPath>
    </defs>
    <rect width={1920} height={1080} fill="url(#mkWall)" />
    {/* backsplash tiles */}
    <rect x={560} y={540} width={1140} height={100} fill="#d8c7a6" opacity={0.25} />
    {Array.from({length: 24}).map((_, i) => <line key={i} x1={560 + i * 48} y1={540} x2={560 + i * 48} y2={640} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />)}
    <line x1={560} y1={590} x2={1700} y2={590} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />
    {/* upper cabinets */}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={600 + i * 190} y={170} width={176} height={220} rx={6} fill="#6b4a32" />
        <rect x={614 + i * 190} y={184} width={148} height={192} rx={4} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={4} />
        <circle cx={600 + i * 190 + (i % 2 ? 22 : 154)} cy={360} r={6} fill="#c9a06a" />
      </g>
    ))}
    {/* window: rain, a carved pumpkin on the sill */}
    <rect x={1198} y={208} width={364} height={334} rx={6} fill="#5a3f2a" />
    <rect x={1212} y={222} width={336} height={306} fill="url(#mkSky)" />
    <g clipPath="url(#mkWin)">
      <path d="M1212,470 L1290,430 L1360,452 L1440,418 L1548,446 L1548,528 L1212,528 Z" fill="#070a10" />
      <rect x={1300} y={450} width={18} height={14} fill="#ffcf8a" opacity={0.6} />
      <rect x={1460} y={436} width={16} height={12} fill="#ffcf8a" opacity={0.5} />
      <RainOnGlass x={1212} y={222} w={336} h={306} f={f} n={44} />
    </g>
    <rect x={1374} y={222} width={10} height={306} fill="#5a3f2a" />
    <rect x={1190} y={540} width={380} height={16} rx={4} fill="#6b4a32" />
    <g transform="translate(1300 540)">
      <ellipse cx={0} cy={-34} rx={46} ry={36} fill="#d9782a" />
      <path d="M-20,-62 Q-24,-34 -18,-4 M0,-70 L0,0 M20,-62 Q24,-34 18,-4" stroke="#a8561e" strokeWidth={3} fill="none" opacity={0.6} />
      <rect x={-4} y={-80} width={8} height={14} rx={3} fill="#4a5a2a" />
      <path d="M-24,-42 l10,-10 l10,10 Z M4,-42 l10,-10 l10,10 Z" fill="#ffd27a" />
      <path d="M-22,-24 q22,16 44,0 l-6,6 l-6,-4 l-6,5 l-6,-5 l-6,5 l-6,-5 Z" fill="#ffd27a" />
      <ellipse cx={0} cy={-34} rx={80} ry={64} fill="#ffb35c" opacity={0.18 + 0.05 * Math.sin(f * 0.4)} />
    </g>
    {/* shelf with the framed CHAMPS photo and a plant */}
    <rect x={400} y={392} width={180} height={12} fill="#4a3020" />
    <ChampsPhoto x={470} y={344} w={86} tilt={-2} />
    <path d="M534,392 L528,366 L560,366 L554,392 Z" fill="#7a4a3a" />
    <path d="M544,366 C534,340 524,334 518,320 M546,366 C556,342 570,334 576,322" stroke="#3f8a5a" strokeWidth={5} fill="none" />
    {/* fridge with a calendar and drawings */}
    <rect x={120} y={230} width={240} height={650} rx={12} fill="#e6dcc6" />
    <rect x={120} y={470} width={240} height={6} fill="#000" opacity={0.15} />
    <rect x={134} y={290} width={8} height={130} rx={4} fill="#000" opacity={0.2} />
    <rect x={180} y={520} width={120} height={150} fill="#f4f1e8" transform="rotate(3 240 595)" />
    <path d="M196,640 L224,590 L250,620 L284,570" stroke="#e0635a" strokeWidth={5} fill="none" transform="rotate(3 240 595)" />
    {/* counter + stove */}
    <rect x={560} y={640} width={1140} height={22} fill="#e3d5bb" />
    <rect x={570} y={662} width={1120} height={218} fill="#5a3f2a" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={590 + i * 184} y={680} width={168} height={180} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={3} />)}
    <rect x={900} y={612} width={130} height={30} rx={6} fill="#2a2420" />
    <path d="M920,612 L926,560 Q965,546 1004,560 L1010,612 Z" fill="#8a3f34" />
    {Array.from({length: 3}).map((_, i) => {
      const k = ((f * 0.6 + i * 40) % 120) / 120;
      return <circle key={i} cx={965 + Math.sin(f * 0.05 + i) * 10 * k} cy={540 - k * 160} r={8 + k * 22} fill="#f4efe6" opacity={0.18 * (1 - k)} />;
    })}
    {/* pendant lamp */}
    <line x1={760} y1={0} x2={760} y2={420} stroke="#140e0a" strokeWidth={3} />
    <path d="M714,460 Q760,404 806,460 Z" fill="#c99a64" />
    <LightPool id="mkLamp" x={760} y={560} rx={720} ry={460} color={WARM.lamp} opacity={0.34} />
    {/* floor: checkered tiles */}
    <rect y={880} width={1920} height={200} fill="#3a2a1e" />
    {Array.from({length: 4}).map((_, r) => Array.from({length: 24}).map((__, c) => ((r + c) % 2 ? null : (
      <rect key={`${r}-${c}`} x={c * 80 - r * 20} y={880 + r * 50} width={80} height={50} fill="#f0e2c4" opacity={0.08} />
    ))))}
    <rect y={876} width={1920} height={8} fill="#1a120c" />
  </g>
);

/* ================================================================== NOV 21: THE SUPERMARKET AISLE (cold, fluorescent) */

export const SHELF_YS = [290, 440, 590, 735];
export const TEA = {x: 960, y: 735};

export const Supermarket: React.FC<{f: number; tea?: boolean; teaGlow?: number; teaTilt?: number}> = ({f, tea = true, teaGlow = 0, teaTilt = 0}) => {
  const palette = ['#7a8fa8', '#b8a07a', '#8aa88a', '#c98a7a', '#9a8ab8', '#d8c8a0', '#6a9aa8', '#b87a5a'];
  const items: React.ReactNode[] = [];
  SHELF_YS.forEach((sy, r) => {
    let x = 40;
    let i = 0;
    while (x < 1880) {
      const w = 44 + rnd(r * 50 + i, 3) * 40;
      const h = 60 + rnd(r * 50 + i, 4) * 60;
      const can = rnd(r * 50 + i, 5) > 0.72;
      const gap = r === 3 && x + w > 880 && x < 1040; // the tea shelf: a gap around the last box
      if (!gap) {
        const c = palette[Math.floor(rnd(r * 50 + i, 6) * palette.length)];
        items.push(can ? (
          <g key={`${r}-${i}`}>
            <rect x={x} y={sy - h * 0.8} width={w * 0.8} height={h * 0.8} rx={w * 0.2} fill={c} />
            <rect x={x} y={sy - h * 0.55} width={w * 0.8} height={h * 0.18} fill="#f4f1e8" opacity={0.35} />
          </g>
        ) : (
          <g key={`${r}-${i}`}>
            <rect x={x} y={sy - h} width={w} height={h} rx={3} fill={c} />
            <rect x={x + w * 0.15} y={sy - h * 0.7} width={w * 0.7} height={h * 0.28} rx={3} fill="#f4f1e8" opacity={0.3} />
            <rect x={x} y={sy - h} width={w * 0.18} height={h} fill="#000" opacity={0.1} />
          </g>
        ));
      }
      x += w + 6;
      i++;
    }
  });
  return (
    <g>
      <defs>
        <linearGradient id="smWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4250" />
          <stop offset="1" stopColor="#5a6472" />
        </linearGradient>
        <linearGradient id="smFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a929c" />
          <stop offset="1" stopColor="#4a525c" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#smWall)" />
      {/* ceiling + tubes */}
      <rect width={1920} height={120} fill="#1e232b" />
      {[260, 760, 1260, 1760].map((tx) => (
        <g key={tx}>
          <rect x={tx - 150} y={70} width={300} height={16} rx={8} fill="#f4f8ff" />
          <ellipse cx={tx} cy={80} rx={260} ry={40} fill="#e6f0ff" opacity={0.18 + 0.02 * Math.sin(f * 1.7 + tx)} />
        </g>
      ))}
      <LightPool id="smTop" x={960} y={300} rx={1200} ry={500} color="#e6f0ff" opacity={0.14} />
      {/* shelving unit */}
      <rect x={20} y={150} width={1880} height={720} fill="#2e343e" />
      {items}
      {SHELF_YS.map((sy) => (
        <g key={sy}>
          <rect x={20} y={sy} width={1880} height={14} fill="#c8ccd0" />
          <rect x={20} y={sy + 14} width={1880} height={16} fill="#e8ecef" opacity={0.9} />
          {Array.from({length: 16}).map((_, k) => <rect key={k} x={60 + k * 118} y={sy + 17} width={44} height={10} fill="#ffd54a" opacity={0.7} />)}
        </g>
      ))}
      <rect x={20} y={860} width={1880} height={30} fill="#c8ccd0" />
      <rect x={0} y={150} width={32} height={740} fill="#9aa2ac" />
      <rect x={1888} y={150} width={32} height={740} fill="#9aa2ac" />
      {tea && <TeaBox x={TEA.x} y={TEA.y} glow={teaGlow} tilt={teaTilt} />}
      {/* glossy floor */}
      <rect y={890} width={1920} height={190} fill="url(#smFloor)" />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={i * 280 - 200} y1={890} x2={i * 280 - 560} y2={1080} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />)}
      <line x1={0} y1={980} x2={1920} y2={980} stroke="#000" strokeOpacity={0.1} strokeWidth={2} />
      {[260, 760, 1260, 1760].map((tx) => <ellipse key={tx} cx={tx} cy={1010} rx={150} ry={10} fill="#f4f8ff" opacity={0.12} />)}
    </g>
  );
};

/* ================================================================== FEB 7: BEN'S GARAGE (cold, modern, one tube light) */

export const BenGarage: React.FC<{f?: number}> = ({f = 0}) => (
  <g>
    <defs>
      <linearGradient id="bgWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a313c" />
        <stop offset="1" stopColor="#4a5260" />
      </linearGradient>
      <linearGradient id="bgCone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef4ff" stopOpacity={0.22} />
        <stop offset="1" stopColor="#eef4ff" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#bgWall)" />
    {/* panel seams */}
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 240} y1={80} x2={i * 240} y2={800} stroke="#000" strokeOpacity={0.15} strokeWidth={3} />)}
    <rect width={1920} height={80} fill="#151920" />
    {/* small high window: grey winter light */}
    <rect x={940} y={190} width={220} height={110} fill="#1a1f27" />
    <rect x={952} y={202} width={196} height={86} fill="#a9b4c0" />
    <rect x={952} y={262} width={196} height={26} fill="#e8eef2" />
    {/* tube light */}
    <rect x={620} y={110} width={300} height={14} rx={7} fill="#f4f8ff" />
    <polygon points="620,124 920,124 1180,800 360,800" fill="url(#bgCone)" opacity={0.9 + 0.1 * Math.sin(f * 2.3)} />
    <LightPool id="bgTube" x={770} y={300} rx={700} ry={460} color="#dfe8ff" opacity={0.16} />
    {/* storage bins */}
    <rect x={1260} y={300} width={12} height={500} fill="#1a1f27" />
    <rect x={1640} y={300} width={12} height={500} fill="#1a1f27" />
    {[420, 560, 700].map((sy) => <rect key={sy} x={1260} y={sy} width={392} height={10} fill="#1a1f27" />)}
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
      <rect key={`${r}-${c}`} x={1280 + c * 122} y={340 + r * 140} width={104} height={78} rx={6} fill={['#4a5a6e', '#3a4a5e', '#5a6a7e'][(r + c) % 3]} />
    )))}
    {/* Ben's blue car (front, far left) */}
    <path d="M-40,800 L-40,600 Q40,560 160,560 L300,560 Q380,566 420,640 L430,740 Q430,800 380,800 Z" fill="#244f86" />
    <path d="M-40,600 Q20,520 120,500 L170,500 Q240,510 290,560 L-40,580 Z" fill="#1a3a64" />
    <circle cx={300} cy={790} r={56} fill="#0b0c0e" />
    <circle cx={300} cy={790} r={22} fill="#3a4250" />
    <rect x={380} y={640} width={46} height={22} rx={8} fill="#e8eef2" opacity={0.7} />
    {/* floor */}
    <rect y={800} width={1920} height={280} fill="#262b33" />
    <rect y={796} width={1920} height={8} fill="#14181d" />
    <ellipse cx={720} cy={900} rx={520} ry={70} fill="#dfe8ff" opacity={0.05} />
  </g>
);

/* ================================================================== FLASHBACK: THE SUMMER YARD */

export const SummerYard: React.FC<{f?: number}> = ({f = 0}) => (
  <g>
    <defs>
      <linearGradient id="syS" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fc4e8" />
        <stop offset="1" stopColor="#f0e2b8" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#syS)" />
    <circle cx={1580} cy={190} r={70} fill="#fff6d0" />
    {Array.from({length: 7}).map((_, i) => <circle key={i} cx={400 + i * 220} cy={560 - rnd(i, 2) * 40} r={90 + rnd(i, 3) * 40} fill="#6a8a5a" opacity={0.7} />)}
    <rect x={0} y={150} width={520} height={760} fill="#b9895a" />
    <path d="M-20,170 L260,30 L540,170 Z" fill="#7a5a3a" />
    <rect x={120} y={520} width={300} height={390} fill="#8a6a4a" />
    {Array.from({length: 5}).map((_, i) => <rect key={i} x={120} y={540 + i * 74} width={300} height={6} fill="#000" opacity={0.15} />)}
    <rect x={520} y={600} width={1400} height={10} fill="#d8c8a0" />
    {Array.from({length: 34}).map((_, i) => <rect key={i} x={530 + i * 42} y={570} width={28} height={150} rx={5} fill="#e8dcc0" />)}
    <rect y={720} width={1920} height={360} fill="#6a9a4a" />
    <polygon points="100,910 440,910 700,1080 -100,1080" fill="#b8b0a0" />
    {Array.from({length: 40}).map((_, i) => (
      <path key={i} d={`M${rnd(i, 7) * 1920},${740 + rnd(i, 8) * 320} l5,-16 l5,16`} stroke="#4a7a3a" strokeWidth={3} fill="none" opacity={0.6} />
    ))}
    {/* a small bike on its side */}
    <g transform="translate(560 960) rotate(-8)">
      <circle cx={-60} cy={0} r={38} fill="none" stroke="#2a2a2a" strokeWidth={7} />
      <circle cx={60} cy={0} r={38} fill="none" stroke="#2a2a2a" strokeWidth={7} />
      <path d="M-60,0 L-10,-40 L40,-40 L60,0 M-10,-40 L0,0 L-60,0 M40,-40 L46,-62 M30,-62 L60,-62" stroke="#c9433a" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
    <circle cx={1480 + Math.sin(f * 0.05) * 4} cy={300} r={0} />
  </g>
);

/* ================================================================== S11: BEN'S FRIDGE DOOR, NIGHT (close-up) */

export const FridgeDoor: React.FC<{photoGone?: boolean}> = ({photoGone = false}) => (
  <g>
    <defs>
      <linearGradient id="fdDoor" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#202733" />
        <stop offset="0.6" stopColor="#323b49" />
        <stop offset="1" stopColor="#1a2029" />
      </linearGradient>
      <linearGradient id="fdWin" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9fc0ff" stopOpacity={0.16} />
        <stop offset="1" stopColor="#9fc0ff" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#fdDoor)" />
    {Array.from({length: 40}).map((_, i) => <line key={i} x1={i * 50} y1={0} x2={i * 50 + 20} y2={1080} stroke="#fff" strokeOpacity={0.015} strokeWidth={8} />)}
    <polygon points="0,0 900,0 600,1080 0,1080" fill="url(#fdWin)" />
    {/* handle */}
    <rect x={1730} y={0} width={60} height={1080} rx={20} fill="#5a6474" />
    <rect x={1738} y={0} width={14} height={1080} fill="#fff" opacity={0.12} />
    {/* a child's drawing (Max's): a rocket */}
    <g transform="translate(420 260) rotate(-6)">
      <rect x={-150} y={-120} width={300} height={240} fill="#ece6d6" />
      <path d="M0,-80 C40,-30 40,40 22,80 L-22,80 C-40,40 -40,-30 0,-80 Z" fill="none" stroke="#4f9ff0" strokeWidth={8} />
      <path d="M-22,70 L-50,100 M22,70 L50,100" stroke="#e0635a" strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={-10} r={16} fill="none" stroke="#ffcc4a" strokeWidth={7} />
      <circle cx={-120} cy={-100} r={12} fill="#e0635a" />
    </g>
    {/* a school timetable (blank lines) */}
    <g transform="translate(1420 840) rotate(4)">
      <rect x={-170} y={-130} width={340} height={260} fill="#dfe6ee" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-140} y={-100 + i * 38} width={280} height={8} rx={4} fill="#8a9aae" opacity={0.6} />)}
      <circle cx={0} cy={-136} r={14} fill="#5fd27c" />
    </g>
    {/* the magnet that held the CHAMPS print */}
    <circle cx={960} cy={240} r={22} fill="#e0635a" />
    <circle cx={954} cy={234} r={7} fill="#fff" opacity={0.4} />
    {photoGone && <rect x={680} y={250} width={560} height={438} fill="#000" opacity={0.08} />}
  </g>
);
