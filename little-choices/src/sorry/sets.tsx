import React from 'react';
import {COLD, WARM} from '../theme';
import {LightPool} from '../ui/UI';
import {Snowfall} from '../later/props';
import {Balloon, BlossomTree, ChampsPhoto, Chair, Firework, Glass, Guitar, mixHex, NumberBalloons, Pillow, Plate, RainOnGlass, rnd, StringLights} from './props';

/* ================================================================== MOM'S GARAGE */

/**
 * One warm bulb, shelves, an old sofa, the framed CHAMPS photo, the big sectional garage door (centre right)
 * and the side door (far right). `day` = the grey February thaw; `doorUp` rolls the garage door up.
 */
export const GARAGE_DOOR = {x0: 1130, x1: 1650, y0: 250, y1: 800};
export const MomGarage: React.FC<{day?: boolean; doorUp?: number; f?: number; sun?: number; sideDoor?: number}> = ({day = false, doorUp = 0, f = 0, sun = 0.5, sideDoor = 0}) => {
  const D = GARAGE_DOOR;
  const wallC = day ? ['#8b8174', '#4e473f', '#221f1b'] : ['#946d4b', '#47331f', '#150f0a'];
  const openH = (D.y1 - D.y0) * doorUp;
  return (
    <g>
      <defs>
        <radialGradient id="gWall" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor={wallC[0]} />
          <stop offset="0.55" stopColor={wallC[1]} />
          <stop offset="1" stopColor={wallC[2]} />
        </radialGradient>
        <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? '#4d4842' : '#4b3a2b'} />
          <stop offset="1" stopColor={day ? '#25221f' : '#1a130d'} />
        </linearGradient>
        <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aab4bd" />
          <stop offset="1" stopColor="#d9dee2" />
        </linearGradient>
        <linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd59a" stopOpacity={0.32} />
          <stop offset="1" stopColor="#ffd59a" stopOpacity={0} />
        </linearGradient>
        <clipPath id="gOpen">
          <rect x={D.x0} y={D.y0} width={D.x1 - D.x0} height={D.y1 - D.y0} />
        </clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#gWall)" />
      {/* block wall */}
      {Array.from({length: 13}).map((_, r) => (
        <g key={r} opacity={0.1}>
          <line x1={0} y1={90 + r * 56} x2={1920} y2={90 + r * 56} stroke="#000" strokeWidth={3} />
          {Array.from({length: 16}).map((__, k) => (
            <line key={k} x1={k * 128 + (r % 2) * 64} y1={90 + r * 56} x2={k * 128 + (r % 2) * 64} y2={146 + r * 56} stroke="#000" strokeWidth={3} />
          ))}
        </g>
      ))}
      {/* ceiling + beams */}
      <rect width={1920} height={70} fill="#140e0a" />
      <rect y={62} width={1920} height={14} fill="#2a1d14" />
      {/* the opening behind the garage door: thaw outside */}
      <g clipPath="url(#gOpen)">
        <rect x={D.x0} y={D.y0} width={D.x1 - D.x0} height={D.y1 - D.y0} fill="url(#gSky)" />
        {/* bare trees + a house across the street, wet driveway with old snow */}
        <path d={`M${D.x0 + 60},640 C${D.x0 + 70},520 ${D.x0 + 50},450 ${D.x0 + 80},380 M${D.x0 + 70},500 C${D.x0 + 120},470 ${D.x0 + 140},440 ${D.x0 + 170},420 M${D.x0 + 66},560 C${D.x0 + 20},530 ${D.x0},510 ${D.x0 - 20},480`} stroke="#5b5f63" strokeWidth={9} fill="none" strokeLinecap="round" />
        <rect x={D.x0 + 260} y={470} width={240} height={180} fill="#8e9398" />
        <path d={`M${D.x0 + 240},480 L${D.x0 + 380},400 L${D.x0 + 520},480 Z`} fill="#767b80" />
        <rect x={D.x0 + 300} y={520} width={50} height={60} fill="#b9bec2" />
        <rect x={D.x0} y={640} width={D.x1 - D.x0} height={170} fill="#7d8186" />
        <path d={`M${D.x0},700 C${D.x0 + 120},690 ${D.x0 + 200},720 ${D.x0 + 330},705 S${D.x0 + 470},690 ${D.x1},710 L${D.x1},810 L${D.x0},810 Z`} fill="#6a6e72" />
        <ellipse cx={D.x0 + 120} cy={668} rx={90} ry={12} fill="#e6eaed" opacity={0.8} />
        <ellipse cx={D.x1 - 90} cy={662} rx={70} ry={9} fill="#e6eaed" opacity={0.7} />
        <ellipse cx={(D.x0 + D.x1) / 2} cy={760} rx={160} ry={14} fill="#c9d0d6" opacity={0.35} />
      </g>
      {/* garage door panels (roll up into the ceiling) */}
      <g clipPath="url(#gOpen)">
        <g transform={`translate(0 ${-openH})`}>
          <rect x={D.x0} y={D.y0} width={D.x1 - D.x0} height={D.y1 - D.y0} fill={day ? '#6c6a66' : '#3a3530'} />
          {Array.from({length: 5}).map((_, i) => (
            <g key={i}>
              <rect x={D.x0} y={D.y0 + i * 110} width={D.x1 - D.x0} height={6} fill="#000" opacity={0.3} />
              {i === 0 && [0, 1, 2, 3].map((k) => (
                <rect key={k} x={D.x0 + 40 + k * 120} y={D.y0 + 30} width={80} height={46} rx={4} fill={day ? '#c8d0d6' : '#1b2638'} opacity={0.85} />
              ))}
            </g>
          ))}
        </g>
      </g>
      <rect x={D.x0 - 16} y={D.y0 - 16} width={D.x1 - D.x0 + 32} height={16} fill="#2a1d14" />
      <rect x={D.x0 - 16} y={D.y0} width={16} height={D.y1 - D.y0} fill="#2a1d14" />
      <rect x={D.x1} y={D.y0} width={16} height={D.y1 - D.y0} fill="#2a1d14" />
      {/* icicles on the header (outside), dripping in the thaw */}
      {day && doorUp > 0.6 && Array.from({length: 14}).map((_, i) => {
        const ix = D.x0 + 20 + i * 36 + rnd(i, 3) * 10;
        const len = 18 + rnd(i, 4) * 34;
        const drip = ((f * 1.3 + i * 37) % 90) / 90;
        return (
          <g key={i}>
            <path d={`M${ix - 6},${D.y0} L${ix + 6},${D.y0} L${ix},${D.y0 + len} Z`} fill="#e8f1f6" opacity={0.85} />
            {drip < 0.7 && <circle cx={ix} cy={D.y0 + len + drip * 400} r={2.4} fill="#e8f1f6" opacity={0.8} />}
          </g>
        );
      })}
      {/* shelves (left) */}
      <g>
        <rect x={70} y={290} width={12} height={510} fill="#2a1d14" />
        <rect x={402} y={290} width={12} height={510} fill="#2a1d14" />
        {[400, 520, 640].map((sy) => <rect key={sy} x={70} y={sy} width={344} height={12} fill="#3a281a" />)}
        {/* boxes + paint cans */}
        <rect x={96} y={330} width={110} height={70} fill="#6b5137" />
        <rect x={220} y={350} width={80} height={50} fill="#5a4630" />
        <rect x={316} y={340} width={70} height={60} fill="#7a5f40" />
        {[110, 160, 210].map((cx, i) => (
          <g key={cx}>
            <rect x={cx - 20} y={470} width={40} height={50} rx={3} fill={['#5a6b78', '#7a3f2c', '#8a7a4a'][i]} />
            <rect x={cx - 21} y={466} width={42} height={8} rx={2} fill="#2a2a2a" />
          </g>
        ))}
        <rect x={262} y={455} width={120} height={65} fill="#4a3a28" />
        <path d="M100,640 L100,590 L190,590 L190,640 Z M210,640 L230,580 L330,580 L350,640 Z" fill="#3e2f20" />
      </g>
      {/* pegboard with tools */}
      <g>
        <rect x={470} y={330} width={200} height={170} fill="#5e4a34" />
        {Array.from({length: 6}).map((_, i) => Array.from({length: 5}).map((__, k) => <circle key={`${i}-${k}`} cx={490 + i * 32} cy={350 + k * 32} r={2.5} fill="#2a1d14" />))}
        <path d="M510,360 L510,450 M500,360 L520,360" stroke="#1a1410" strokeWidth={8} strokeLinecap="round" />
        <path d="M560,355 L560,440 M548,440 L572,440" stroke="#1a1410" strokeWidth={7} strokeLinecap="round" />
        <circle cx={625} cy={400} r={26} fill="none" stroke="#1a1410" strokeWidth={8} />
      </g>
      {/* the CHAMPS photo */}
      <ChampsPhoto x={830} y={380} w={120} tone={day ? 0.75 : 1} />
      {/* side door (far right) */}
      <g>
        <rect x={1720} y={300} width={170} height={500} fill="#2a1d14" />
        <rect x={1732} y={312} width={146} height={488} fill={sideDoor > 0 ? '#0a0d14' : day ? '#6e655a' : '#4e3a28'} />
        {sideDoor > 0 && <rect x={1732} y={312} width={146} height={488} fill="#1a2436" />}
        <g transform={`translate(1732 0) scale(${1 - sideDoor * 0.85} 1) translate(-1732 0)`}>
          <rect x={1732} y={312} width={146} height={488} fill={day ? '#6e655a' : '#4e3a28'} />
          <rect x={1760} y={340} width={90} height={120} rx={4} fill={day ? '#c8d0d6' : '#141c2a'} />
          <circle cx={1858} cy={560} r={8} fill="#c9a06a" />
        </g>
      </g>
      {/* floor */}
      <rect y={800} width={1920} height={280} fill="url(#gFloor)" />
      <rect y={796} width={1920} height={8} fill="#1a120c" />
      <ellipse cx={1560} cy={990} rx={120} ry={16} fill="#000" opacity={0.08} />
      {/* daylight through the open door, moving across the floor as time passes */}
      {day && doorUp > 0.3 && (
        <polygon
          points={`${D.x0},800 ${D.x1},800 ${D.x1 - 260 + sun * 300},1080 ${D.x0 - 520 + sun * 300},1080`}
          fill="#e6ecf0" opacity={0.16 * Math.min(1, (doorUp - 0.3) / 0.4)}
        />
      )}
      {/* the bulb */}
      <line x1={980} y1={70} x2={980} y2={236} stroke="#0e0a07" strokeWidth={3} />
      <rect x={972} y={232} width={16} height={18} rx={2} fill="#2a2016" />
      {!day && (
        <>
          <polygon points="980,260 640,800 1320,800" fill="url(#gCone)" />
          <LightPool id="gBulb" x={980} y={300} rx={760} ry={520} color={WARM.lamp} opacity={0.32} />
          <ellipse cx={980} cy={870} rx={520} ry={90} fill="#ffc77a" opacity={0.08} />
        </>
      )}
      <circle cx={980} cy={262} r={16} fill={day ? '#d8d2c4' : '#fff1c9'} />
      {!day && <circle cx={980} cy={262} r={40} fill="#ffd59a" opacity={0.35} />}
    </g>
  );
};

/** The old sofa the boys watch from (world px, (x, y) = floor at the left end). */
export const OldSofa: React.FC<{x: number; y: number; w?: number; color?: string}> = ({x, y, w = 380, color = '#5a4a33'}) => (
  <g>
    <rect x={x + 10} y={y - 190} width={w - 20} height={120} rx={26} fill={mixHex(color, '#000000', 0.15)} />
    <rect x={x} y={y - 110} width={w} height={86} rx={22} fill={color} />
    <rect x={x - 12} y={y - 150} width={56} height={130} rx={24} fill={mixHex(color, '#ffffff', 0.06)} />
    <rect x={x + w - 44} y={y - 150} width={56} height={130} rx={24} fill={mixHex(color, '#ffffff', 0.06)} />
    <rect x={x + 16} y={y - 26} width={14} height={26} fill="#1a120c" />
    <rect x={x + w - 30} y={y - 26} width={14} height={26} fill="#1a120c" />
  </g>
);

/* ================================================================== MOM'S DINING ROOM */

export const DINING = {ceil: 70, tableY: 690, tx0: 330, tx1: 1590, depthX: 110, depthY: 62};

/** Mom's dining room. mode: 'party' (Oct 17 birthday) or 'nye' (Dec 31, fireworks in the window). */
export const MomDining: React.FC<{mode?: 'party' | 'nye' | 'nyeDay'; f?: number; lamp?: number; lamps?: number[]}> = ({mode = 'party', f = 0, lamp = 1, lamps = [960]}) => {
  const T = DINING;
  const fw = mode === 'nye';
  const day = mode === 'nyeDay'; // New Year's Eve afternoon: grey snowy daylight in the window
  return (
    <g>
      <defs>
        <radialGradient id="dWall" cx="0.5" cy="0.32" r="0.85">
          <stop offset="0" stopColor={fw ? '#8a5a3a' : '#a46e45'} />
          <stop offset="0.55" stopColor={fw ? '#4d3020' : '#5e3d27'} />
          <stop offset="1" stopColor="#1e140d" />
        </radialGradient>
        <linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? '#8e9bb0' : '#0b1222'} />
          <stop offset="1" stopColor={day ? '#cdd4de' : fw ? '#1d2a46' : '#26304a'} />
        </linearGradient>
        <clipPath id="dWin">
          <rect x={1250} y={190} width={330} height={360} />
        </clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#dWall)" />
      {/* wallpaper stripes */}
      {Array.from({length: 30}).map((_, i) => (
        <rect key={i} x={i * 66} y={T.ceil} width={22} height={560} fill="#000" opacity={0.05} />
      ))}
      {/* ceiling + crown moulding */}
      <rect width={1920} height={T.ceil} fill="#24170f" />
      <rect y={T.ceil - 8} width={1920} height={14} fill="#6b4a32" />
      {/* wainscot */}
      <rect y={630} width={1920} height={250} fill="#3f2a1c" />
      <rect y={626} width={1920} height={10} fill="#6b4a32" />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={30 + i * 162} y={660} width={130} height={190} rx={4} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={4} />
      ))}
      {/* window with curtains */}
      <rect x={1236} y={176} width={358} height={388} rx={6} fill="#5a3f2a" />
      <rect x={1250} y={190} width={330} height={360} fill="url(#dSky)" />
      <g clipPath="url(#dWin)">
        {fw ? (
          <>
            {[0, 1, 2, 3, 4].map((i) => {
              const period = 70 + i * 13;
              const t = ((f + i * 31) % period) / period;
              const colors = ['#ffd27a', '#ff7aa8', '#7ad4ff', '#b6ff7a', '#ffb05c'];
              return <Firework key={i} x={1290 + rnd(i, 3) * 250 + (Math.floor((f + i * 31) / period) % 3) * 40} y={250 + rnd(i, 4) * 170} t={t} r={48 + rnd(i, 5) * 40} color={colors[i]} />;
            })}
            <Snowfall w={1920} h={1080} f={f} n={120} seed={7} size={0.9} />
          </>
        ) : day ? (
          <Snowfall w={1920} h={1080} f={f} n={90} seed={7} size={0.9} />
        ) : (
          <circle cx={1500} cy={260} r={24} fill="#e9eef5" opacity={0.85} />
        )}
        <path d="M1250,520 L1330,470 L1400,500 L1480,450 L1580,490 L1580,550 L1250,550 Z" fill={day ? '#4a5262' : '#0a0e16'} />
        {day && <path d="M1250,520 L1330,470 L1400,500 L1480,450 L1580,490 L1580,500 L1480,462 L1400,512 L1330,482 L1250,532 Z" fill="#eef2f6" />}
      </g>
      <rect x={1408} y={190} width={12} height={360} fill="#5a3f2a" />
      <rect x={1250} y={364} width={330} height={12} fill="#5a3f2a" />
      {day && <LightPool id="dDayWin" x={1415} y={420} rx={520} ry={420} color="#dfe8f2" opacity={0.22} />}
      <path d="M1206,150 C1226,300 1196,460 1222,600 L1262,600 C1242,460 1268,300 1254,150 Z" fill="#8a3f34" />
      <path d="M1624,150 C1604,300 1634,460 1608,600 L1568,600 C1588,460 1562,300 1576,150 Z" fill="#8a3f34" />
      {/* sideboard with photos (left) */}
      <g>
        <rect x={90} y={540} width={360} height={150} rx={6} fill="#4a3020" />
        <rect x={90} y={530} width={360} height={16} rx={4} fill="#6b4a32" />
        <rect x={110} y={570} width={150} height={100} rx={4} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={4} />
        <rect x={280} y={570} width={150} height={100} rx={4} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={4} />
        <ChampsPhoto x={170} y={488} w={78} tilt={-3} />
        <rect x={250} y={448} width={70} height={84} rx={3} fill="#3a2a1e" />
        <rect x={258} y={456} width={54} height={68} fill="#d9c49c" />
        <circle cx={285} cy={482} r={13} fill="#1c1712" />
        <rect x={274} y={494} width={22} height={30} rx={8} fill="#1c1712" />
        <path d="M370,530 L360,470 Q380,450 400,470 L390,530 Z" fill="#6b8a9a" />
        <path d="M380,470 C370,420 350,410 340,390 M384,468 C394,420 420,400 430,380" stroke="#3a5a3a" strokeWidth={5} fill="none" />
      </g>
      {/* pendant lamp(s) */}
      {lamps.map((lx, i) => (
        <g key={lx}>
          <line x1={lx} y1={T.ceil} x2={lx} y2={250} stroke="#140e0a" strokeWidth={3} />
          <path d={`M${lx - 60},300 L${lx + 60},300 L${lx + 30},250 L${lx - 30},250 Z`} fill="#c99a64" />
          <ellipse cx={lx} cy={300} rx={60} ry={8} fill="#ffe0a8" opacity={0.9 * lamp} />
          <LightPool id={`dLamp${i}`} x={lx} y={420} rx={lamps.length > 1 ? 620 : 900} ry={520} color={WARM.lamp} opacity={(lamps.length > 1 ? 0.26 : 0.34) * lamp} />
        </g>
      ))}
      {/* floor */}
      <rect y={880} width={1920} height={200} fill="#2a1c12" />
      {Array.from({length: 10}).map((_, i) => <line key={i} x1={0} y1={890 + i * 20} x2={1920} y2={890 + i * 20} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />)}
      <rect y={876} width={1920} height={8} fill="#140e0a" />
    </g>
  );
};

/**
 * Mom's long table, front view with an oblique top (world px). The far chairs are drawn by the caller
 * behind it; `places` puts a plate (+ glass) at each x (top surface, mid depth).
 */
export const LongTable: React.FC<{x0?: number; x1?: number; y?: number; dx?: number; dy?: number; places?: {x: number; food?: number}[]; cloth?: string; children?: React.ReactNode}> = ({
  x0 = DINING.tx0, x1 = DINING.tx1, y = DINING.tableY, dx = DINING.depthX, dy = DINING.depthY, places = [], cloth = '#efe6d6', children,
}) => (
  <g>
    <ellipse cx={(x0 + x1) / 2 + dx / 2} cy={y + 196} rx={(x1 - x0) * 0.56} ry={30} fill="#000" opacity={0.3} />
    {/* legs */}
    {[x0 + 30, x1 - 30].map((lx) => <rect key={lx} x={lx - 9} y={y + 60} width={18} height={130} fill="#2a1a10" />)}
    {[x0 + 30 + dx, x1 - 30 + dx].map((lx) => <rect key={lx} x={lx - 8} y={y - dy + 60} width={16} height={110} fill="#1d120b" />)}
    {/* top + cloth drape */}
    <polygon points={`${x0},${y} ${x1},${y} ${x1 + dx},${y - dy} ${x0 + dx},${y - dy}`} fill={cloth} />
    <polygon points={`${x0},${y} ${x1},${y} ${x1 + dx},${y - dy} ${x0 + dx},${y - dy}`} fill="#000" opacity={0.06} />
    <path d={`M${x0 - 6},${y} L${x1 + 6},${y} L${x1 + 6},${y + 74} Q${(x0 + x1) / 2},${y + 84} ${x0 - 6},${y + 74} Z`} fill={mixHex(cloth, '#000000', 0.12)} />
    <polygon points={`${x1 + 6},${y} ${x1 + dx + 4},${y - dy} ${x1 + dx + 4},${y - dy + 66} ${x1 + 6},${y + 74}`} fill={mixHex(cloth, '#000000', 0.25)} />
    {places.map((p, i) => (
      <g key={i}>
        <Plate x={p.x + dx / 2} y={y - dy / 2 + 4} w={74} food={p.food ?? 0} />
        <Glass x={p.x + dx / 2 + 50} y={y - dy / 2 - 6} h={34} />
      </g>
    ))}
    {children}
  </g>
);

/* ================================================================== BEN'S KITCHEN (cold, modern) */

export const BenKitchen: React.FC<{f?: number; night?: boolean; bare?: boolean}> = ({f = 0, night = false, bare = false}) => (
  <g>
    <defs>
      <linearGradient id="bkWall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={night ? '#1c222b' : '#56616f'} />
        <stop offset="1" stopColor={night ? '#12161c' : '#323a46'} />
      </linearGradient>
      <linearGradient id="bkSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={night ? '#0b1120' : '#a8bfd2'} />
        <stop offset="1" stopColor={night ? '#18243a' : '#dfe8ef'} />
      </linearGradient>
      <clipPath id="bkWin"><rect x={170} y={200} width={360} height={360} /></clipPath>
    </defs>
    <rect width={1920} height={1080} fill="url(#bkWall)" />
    {/* window, cold October morning */}
    <rect x={156} y={186} width={388} height={388} rx={4} fill="#c9d2dc" />
    <rect x={170} y={200} width={360} height={360} fill="url(#bkSky)" />
    <g clipPath="url(#bkWin)">
      <path d="M520,560 C480,470 470,380 420,300 M470,440 C520,410 540,380 560,340 M440,360 C390,330 360,300 330,250" stroke="#2c3138" strokeWidth={10} fill="none" strokeLinecap="round" />
      {!night && !bare && [[392, 318], [498, 392], [356, 268]].map(([lx, ly], i) => (
        <ellipse key={i} cx={lx} cy={ly + Math.sin(f * 0.05 + i) * 2} rx={9} ry={5} fill="#d9823b" transform={`rotate(${30 + i * 40} ${lx} ${ly})`} />
      ))}
      <rect x={170} y={490} width={360} height={70} fill={night ? '#0e1420' : '#8696a6'} />
      {bare && <path d="M170,500 Q260,488 350,498 T530,494 L530,512 L170,512 Z" fill={night ? '#3a4658' : '#eef3f7'} />}
    </g>
    <rect x={344} y={200} width={12} height={360} fill="#c9d2dc" />
    {!night && <polygon points="170,560 530,560 760,1000 300,1000" fill="#e6f0f8" opacity={0.08} />}
    {/* upper cabinets */}
    <rect x={620} y={170} width={620} height={200} fill={night ? '#20262e' : '#6e7a88'} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={628 + i * 153} y={178} width={145} height={184} fill={night ? '#252c35' : '#7c8896'} />
        <rect x={628 + i * 153 + 64} y={340} width={18} height={4} rx={2} fill="#c9d2dc" />
      </g>
    ))}
    {/* pendant lamps (off in the morning) */}
    {[760, 1060].map((px) => (
      <g key={px}>
        <line x1={px} y1={0} x2={px} y2={410} stroke="#14181e" strokeWidth={3} />
        <path d={`M${px - 34},440 Q${px},380 ${px + 34},440 Z`} fill={night ? '#ffd59a' : '#1f252d'} />
      </g>
    ))}
    {/* counter */}
    <rect x={560} y={640} width={860} height={22} fill={night ? '#3a414a' : '#e3e8ec'} />
    <rect x={570} y={662} width={840} height={218} fill={night ? '#1a1f26' : '#4b5562'} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={590 + i * 166} y={680} width={150} height={180} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={3} />)}
    {/* kettle + mug */}
    <path d="M700,640 L708,586 Q735,570 762,586 L770,640 Z" fill={night ? '#2a3038' : '#9aa6b4'} />
    <path d="M770,600 q22,4 18,30" stroke={night ? '#2a3038' : '#9aa6b4'} strokeWidth={8} fill="none" />
    <rect x={1080} y={604} width={34} height={36} rx={6} fill="#e9eef2" />
    <path d="M1114,612 q14,4 0,20" stroke="#e9eef2" strokeWidth={5} fill="none" />
    {/* fridge with the CHAMPS print */}
    <rect x={1440} y={240} width={230} height={640} rx={10} fill={night ? '#2a3038' : '#c3ccd5'} />
    <rect x={1440} y={460} width={230} height={6} fill="#000" opacity={0.2} />
    <rect x={1452} y={300} width={8} height={120} rx={4} fill="#000" opacity={0.25} />
    <ChampsPhoto x={1560} y={360} w={86} tilt={4} tone={night ? 0.6 : 0.95} />
    <rect x={1500} y={520} width={110} height={84} fill="#f4f1e8" transform="rotate(-5 1555 562)" />
    <path d="M1515,585 L1535,550 L1555,575 L1580,540 L1600,580" stroke="#4f9ff0" strokeWidth={5} fill="none" transform="rotate(-5 1555 562)" />
    <circle cx={1590} cy={545} r={10} fill="#ffcc4a" transform="rotate(-5 1555 562)" />
    {/* floor */}
    <rect y={880} width={1920} height={200} fill={night ? '#14181d' : '#3a414b'} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={i * 180} y1={880} x2={i * 180 - 120} y2={1080} stroke="#000" strokeOpacity={0.15} strokeWidth={2} />)}
    <rect y={876} width={1920} height={6} fill="#14181d" />
  </g>
);

/* ================================================================== LEO'S STUDIO (teal + magenta neon, rain) */

export const LeoStudio: React.FC<{f?: number}> = ({f = 0}) => (
  <g>
    <defs>
      <linearGradient id="lsWall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0d2a2f" />
        <stop offset="1" stopColor="#174047" />
      </linearGradient>
      <linearGradient id="lsSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a1018" />
        <stop offset="1" stopColor="#1c1f33" />
      </linearGradient>
      <clipPath id="lsWin"><rect x={1180} y={170} width={460} height={470} /></clipPath>
    </defs>
    <rect width={1920} height={1080} fill="url(#lsWall)" />
    {/* window: night street, neon, rain */}
    <rect x={1166} y={156} width={488} height={498} rx={4} fill="#0a1214" />
    <rect x={1180} y={170} width={460} height={470} fill="url(#lsSky)" />
    <g clipPath="url(#lsWin)">
      {/* building opposite with lit windows */}
      <rect x={1200} y={300} width={260} height={360} fill="#121826" />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={1220 + (i % 4) * 60} y={330 + Math.floor(i / 4) * 80} width={36} height={44} fill={rnd(i, 2) > 0.5 ? '#ffcf8a' : '#1d2638'} opacity={0.7} />
      ))}
      {/* neon sign: an abstract wave, no letters */}
      <path d="M1490,250 q20,-30 40,0 t40,0 t40,0" stroke="#ff4fd8" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9 + 0.1 * Math.sin(f * 0.4)} />
      <path d="M1490,250 q20,-30 40,0 t40,0 t40,0" stroke="#ff4fd8" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.25} />
      <RainOnGlass x={1180} y={170} w={460} h={470} f={f} n={60} color="#d8c8ef" seed={2} />
    </g>
    <rect x={1404} y={170} width={10} height={470} fill="#0a1214" />
    {/* magenta + teal spill */}
    <LightPool id="lsNeon" x={1300} y={480} rx={700} ry={480} color="#ff4fd8" opacity={0.22} />
    <LightPool id="lsTeal" x={600} y={420} rx={700} ry={420} color="#3fd0c9" opacity={0.12} />
    {/* guitars on the wall */}
    <rect x={560} y={210} width={420} height={10} fill="#0a1a1c" />
    <Guitar x={640} y={420} s={1.15} body="#a46a3a" />
    <Guitar x={850} y={430} s={1.05} body="#2f6f73" />
    {/* shelf with records + a plant */}
    <rect x={180} y={420} width={300} height={10} fill="#0a1a1c" />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={196 + i * 18} y={330} width={12} height={90} fill={['#e0635a', '#1a1a1a', '#d8b34a', '#4a7ad8'][i % 4]} opacity={0.85} />)}
    <path d="M400,420 L390,380 L450,380 L440,420 Z" fill="#7a4a3a" />
    <path d="M420,380 C400,330 380,320 370,300 M424,378 C440,330 470,320 480,300 M420,380 L420,320" stroke="#3f8a5a" strokeWidth={6} fill="none" />
    {/* bed-sofa */}
    <rect x={560} y={680} width={600} height={70} rx={20} fill="#2a4d52" />
    <rect x={560} y={600} width={600} height={100} rx={30} fill="#23434a" />
    <rect x={570} y={750} width={580} height={80} rx={12} fill="#1a3438" />
    <Pillow x={1090} y={650} w={110} h={60} color="#c74a7a" rotate={8} />
    {/* amp */}
    <rect x={1240} y={760} width={150} height={130} rx={8} fill="#1a1a1a" />
    <rect x={1256} y={780} width={118} height={80} rx={6} fill="#2a2a2a" />
    <circle cx={1270} cy={872} r={5} fill="#c9a06a" />
    <circle cx={1290} cy={872} r={5} fill="#c9a06a" />
    {/* floor */}
    <rect y={880} width={1920} height={200} fill="#0d1a1c" />
    <rect y={876} width={1920} height={6} fill="#081214" />
    <ellipse cx={1340} cy={960} rx={380} ry={40} fill="#ff4fd8" opacity={0.06} />
  </g>
);

/* ================================================================== THE BOYS' BEDROOM (night) */

export const BED_L = {x0: 110, x1: 690, y: 820};
export const BED_R = {x0: 1010, x1: 1590, y: 820};
export const KidsRoom: React.FC<{f?: number; door?: number}> = ({f = 0, door = 1}) => (
  <g>
    <defs>
      <linearGradient id="krWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141c33" />
        <stop offset="1" stopColor="#1f2a48" />
      </linearGradient>
      <linearGradient id="krDoor" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffd59a" />
        <stop offset="1" stopColor="#ffb35c" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#krWall)" />
    {/* star wallpaper */}
    {Array.from({length: 70}).map((_, i) => (
      <circle key={i} cx={rnd(i, 1) * 1920} cy={40 + rnd(i, 2) * 560} r={1.5 + rnd(i, 3) * 2} fill="#cfd8ff" opacity={0.18 + 0.12 * Math.sin(f * 0.05 + i)} />
    ))}
    {/* window with the moon */}
    <rect x={150} y={170} width={300} height={300} rx={6} fill="#2a3352" />
    <rect x={162} y={182} width={276} height={276} fill="#0b1226" />
    <circle cx={350} cy={260} r={34} fill="#eef2ff" />
    <circle cx={366} cy={250} r={30} fill="#0b1226" />
    <rect x={294} y={182} width={10} height={276} fill="#2a3352" />
    {/* poster: a rocket (abstract) */}
    <rect x={760} y={210} width={170} height={230} fill="#2b3a64" />
    <path d="M845,250 C875,290 875,350 860,390 L830,390 C815,350 815,290 845,250 Z" fill="#e9eef8" />
    <path d="M830,380 L812,410 L832,400 Z M860,380 L878,410 L858,400 Z" fill="#e0635a" />
    <circle cx={845} cy={310} r={10} fill="#7fc6e8" />
    {/* the lit doorway (far right) */}
    <rect x={1650} y={230} width={230} height={650} fill="#0c1222" />
    <rect x={1664} y={244} width={202} height={636} fill="url(#krDoor)" opacity={door} />
    <polygon points="1664,880 1866,880 1700,1080 1300,1080" fill="#ffcf8a" opacity={0.18 * door} />
    <LightPool id="krDoorGlow" x={1760} y={560} rx={360} ry={460} color={WARM.lamp} opacity={0.3 * door} />
    {/* night light */}
    <rect x={720} y={790} width={60} height={34} rx={6} fill="#2a2016" />
    <circle cx={750} cy={776} r={22} fill="#ffe8a8" opacity={0.8} />
    <LightPool id="krNight" x={750} y={780} rx={260} ry={200} color="#ffd59a" opacity={0.22} />
    {/* floor */}
    <rect y={880} width={1920} height={200} fill="#151b2c" />
    <rect y={876} width={1920} height={6} fill="#0c1120" />
    {/* beds */}
    {[BED_L, BED_R].map((b, i) => (
      <g key={i}>
        <rect x={i === 0 ? b.x0 - 24 : b.x1} y={b.y - 230} width={24} height={290} rx={8} fill="#2a2016" />
        <rect x={b.x0} y={b.y - 70} width={b.x1 - b.x0} height={80} rx={10} fill="#2a2016" />
        <rect x={b.x0 + 6} y={b.y - 120} width={b.x1 - b.x0 - 12} height={60} rx={16} fill={i === 0 ? '#3d5a9a' : '#4a8a6a'} />
        <rect x={b.x0 + 6} y={b.y - 128} width={(b.x1 - b.x0) * 0.62} height={64} rx={18} fill={i === 0 ? '#5a7ac0' : '#6aac88'} transform={i === 0 ? `translate(${(b.x1 - b.x0) * 0.38 - 12} 0)` : undefined} />
        <rect x={b.x0 + 10} y={b.y + 10} width={16} height={60} fill="#1a140e" />
        <rect x={b.x1 - 26} y={b.y + 10} width={16} height={60} fill="#1a140e" />
      </g>
    ))}
    {/* toys */}
    <circle cx={900} cy={940} r={26} fill="#e0635a" />
    <path d="M880,930 Q900,915 920,930" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />
    <rect x={540} y={950} width={80} height={30} rx={8} fill="#4f9ff0" />
    <circle cx={556} cy={984} r={9} fill="#111" />
    <circle cx={604} cy={984} r={9} fill="#111" />
  </g>
);

/** Cushions stacked between the beds (world px, (x, y) = floor centre). */
export const PillowWall: React.FC<{x: number; y: number; rows?: number; build?: number}> = ({x, y, rows = 6, build = 1}) => {
  const colors = ['#e0635a', '#ffcc4a', '#5a7ac0', '#6aac88', '#c74a7a', '#f4f1e8', '#7fc6e8'];
  const n = Math.round(rows * 2 * build);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const r = Math.floor(i / 2);
        const k = i % 2;
        const off = r % 2 ? 22 : 0;
        return <Pillow key={i} x={x - 52 + k * 104 - off + 11} y={y - 30 - r * 54} w={108} h={58} color={colors[(i * 3) % colors.length]} rotate={(rnd(i, 5) - 0.5) * 8} />;
      })}
    </g>
  );
};

/* ================================================================== MOM'S GARDEN (spring evening) */

/** Mom's garden. dusk 0 = golden hour → 1 = night; day 1 = a bright spring afternoon (string lights off). */
export const Garden: React.FC<{f?: number; dusk?: number; day?: number}> = ({f = 0, dusk = 0.5, day = 0}) => (
  <g>
    <defs>
      <linearGradient id="gdSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mixHex('#7fa8d8', mixHex('#5a6aa0', '#2c2f5c', dusk), 1 - day)} />
        <stop offset="0.55" stopColor={mixHex('#bcd6ea', mixHex('#e8a28a', '#c47a86', dusk), 1 - day)} />
        <stop offset="1" stopColor={mixHex('#f2efdc', mixHex('#ffd59a', '#f0a87a', dusk), 1 - day)} />
      </linearGradient>
      <linearGradient id="gdGrass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a5a32" />
        <stop offset="1" stopColor="#1c2c19" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#gdSky)" />
    {/* far rooftops + trees */}
    <path d="M520,640 L520,560 L600,500 L680,560 L680,640 Z M1180,640 L1180,540 L1280,470 L1380,540 L1380,640 Z" fill="#4a3a52" opacity={0.6} />
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={560 + i * 170} cy={630 - rnd(i, 3) * 40} r={70 + rnd(i, 4) * 40} fill="#3e3a58" opacity={0.55} />)}
    {/* fence */}
    <rect x={420} y={630} width={1500} height={12} fill="#5a4636" />
    {Array.from({length: 40}).map((_, i) => <rect key={i} x={430 + i * 38} y={600} width={26} height={150} rx={4} fill="#6b5442" />)}
    {/* blossom trees */}
    <BlossomTree x={760} y={760} s={1.1} seed={2} f={f} />
    <BlossomTree x={1720} y={770} s={1.25} seed={5} f={f} />
    {/* Mom's house (left) */}
    <rect x={0} y={170} width={470} height={760} fill="#4a3226" />
    <path d="M-20,190 L235,40 L490,190 Z" fill="#33231a" />
    <rect x={70} y={300} width={140} height={180} fill="#ffcf8a" />
    <rect x={70} y={300} width={140} height={180} fill="#ffb35c" opacity={0.3} />
    <rect x={136} y={300} width={8} height={180} fill="#4a3226" />
    <rect x={280} y={560} width={130} height={370} fill="#ffd59a" />
    <rect x={292} y={572} width={106} height={358} fill="#ffcf8a" opacity={0.7} />
    <LightPool id="gdDoor" x={345} y={760} rx={260} ry={320} color={WARM.lamp} opacity={0.3 * (1 - 0.7 * day)} />
    {/* string lights: house → pole */}
    <rect x={1880} y={180} width={10} height={600} fill="#1a120c" />
    <StringLights x1={420} y1={250} x2={1880} y2={200} sag={70} n={22} f={f} on={1 - day} />
    <StringLights x1={420} y1={330} x2={1880} y2={300} sag={60} n={20} f={f + 40} on={1 - day} />
    {/* lawn */}
    <rect y={740} width={1920} height={340} fill="url(#gdGrass)" />
    {Array.from({length: 60}).map((_, i) => (
      <path key={i} d={`M${rnd(i, 7) * 1920},${760 + rnd(i, 8) * 300} l4,-14 l4,14`} stroke="#4a7040" strokeWidth={2} fill="none" opacity={0.5} />
    ))}
    {/* falling petals */}
    {Array.from({length: 26}).map((_, i) => {
      const x = ((rnd(i, 11) * 1920 + f * (0.6 + rnd(i, 12))) % 1960) - 20;
      const y = ((rnd(i, 13) * 900 + f * (0.9 + rnd(i, 14) * 0.6)) % 900) + 100;
      return <ellipse key={i} cx={x} cy={y} rx={5} ry={3} fill="#f8c9d6" opacity={0.75} transform={`rotate(${f * 2 + i * 40} ${x} ${y})`} />;
    })}
    <rect width={1920} height={1080} fill={COLD.c0} opacity={0.12 * dusk} />
  </g>
);

export {Balloon, NumberBalloons, Chair};
