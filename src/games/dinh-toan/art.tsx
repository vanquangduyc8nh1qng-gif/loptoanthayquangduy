import type { ReactNode } from 'react';

/** Hình minh họa vẽ bằng SVG (không cần tải ảnh từ Internet, dùng được khi offline). Chỉ để trang trí, không chứa nội dung Toán. */
export const THEME: Record<number, { a: string; b: string; ink: string; glow: string }> = {
  1: { a: '#b8e986', b: '#fff3b0', ink: '#245c1f', glow: '#ffe066' },
  2: { a: '#0f6b57', b: '#35c4a3', ink: '#06352c', glow: '#b8ff7a' },
  3: { a: '#2a2a8f', b: '#8f5fe0', ink: '#16154f', glow: '#7be7ff' },
  4: { a: '#ff7a2f', b: '#ffcf4d', ink: '#6a1608', glow: '#ff5a1f' },
  5: { a: '#7fc8ff', b: '#ffffff', ink: '#355d8c', glow: '#ffd75e' },
};

const Defs = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={`${id}-s1`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="1" stopColor="#fff6cf" /></linearGradient>
    <linearGradient id={`${id}-s2`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#073b3a" /><stop offset="1" stopColor="#1f9a80" /></linearGradient>
    <linearGradient id={`${id}-s3`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141043" /><stop offset="1" stopColor="#6a45c0" /></linearGradient>
    <linearGradient id={`${id}-s4`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a1a14" /><stop offset="0.55" stopColor="#e2561f" /><stop offset="1" stopColor="#ffc247" /></linearGradient>
    <linearGradient id={`${id}-s5`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4aa8ff" /><stop offset="1" stopColor="#f4fbff" /></linearGradient>
    <radialGradient id={`${id}-orb`}><stop offset="0" stopColor="#f6ffb5" /><stop offset="0.5" stopColor="#b8ff7a" stopOpacity="0.8" /><stop offset="1" stopColor="#b8ff7a" stopOpacity="0" /></radialGradient>
    <radialGradient id={`${id}-sun`}><stop offset="0" stopColor="#fff9c4" /><stop offset="1" stopColor="#ffd54a" /></radialGradient>
    <radialGradient id={`${id}-ray`}><stop offset="0" stopColor="#fff3a8" stopOpacity="0.95" /><stop offset="1" stopColor="#fff3a8" stopOpacity="0" /></radialGradient>
    <linearGradient id={`${id}-lava`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff3d00" /><stop offset="1" stopColor="#ffb300" /></linearGradient>
  </defs>
);

const Tree = ({ x, y, s = 1, c = '#2e8b3d' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-3" y="-4" width="6" height="16" rx="2" fill="#7a4a21" /><circle cx="0" cy="-16" r="15" fill={c} /><circle cx="-9" cy="-8" r="10" fill={c} opacity="0.9" /><circle cx="9" cy="-8" r="10" fill={c} opacity="0.9" /></g>
);
const House = ({ x, y, c = '#e8604c' }: { x: number; y: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}><rect x="-12" y="-14" width="24" height="16" fill="#fff0d2" /><path d="M-15-14 0-28 15-14Z" fill={c} /><rect x="-4" y="-8" width="8" height="10" fill="#8b5a2b" /></g>
);
const Crystal = ({ x, y, h, c, w = 14 }: { x: number; y: number; h: number; c: string; w?: number }) => (
  <g transform={`translate(${x} ${y})`}><path d={`M${-w / 2} 0 L${-w / 2 + 2} ${-h * 0.7} L0 ${-h} L${w / 2 - 2} ${-h * 0.7} L${w / 2} 0Z`} fill={c} /><path d={`M0 ${-h} L${w / 2 - 2} ${-h * 0.7} L${w / 2} 0 L0 0Z`} fill="#fff" opacity="0.28" /><path d={`M${-w / 4} ${-h * 0.6} L0 ${-h * 0.9}`} stroke="#fff" strokeWidth="1.6" opacity="0.7" /></g>
);
const Cloud = ({ x, y, s = 1, o = 0.95 }: { x: number; y: number; s?: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#fff"><ellipse cx="0" cy="0" rx="30" ry="11" /><circle cx="-12" cy="-8" r="12" /><circle cx="8" cy="-12" r="15" /><circle cx="22" cy="-4" r="9" /></g>
);

/** Cảnh của từng vùng đất. Khung 400 × 220. */
export function Scene({ stage, id }: { stage: number; id: string }): ReactNode {
  switch (stage) {
    case 1: return (<g>
      <rect width="400" height="220" fill={`url(#${id}-s1)`} />
      <circle cx="320" cy="48" r="26" fill={`url(#${id}-sun)`} /><Cloud x={90} y={44} s={0.9} /><Cloud x={230} y={30} s={0.6} o={0.8} />
      <path d="M0 140 Q90 96 190 132 T400 118 V220 H0Z" fill="#8bd46e" /><path d="M0 170 Q120 130 230 164 T400 150 V220 H0Z" fill="#58b85a" />
      <path d="M150 220 Q190 176 250 160 T330 140" stroke="#f6e3a1" strokeWidth="14" fill="none" strokeLinecap="round" /><path d="M150 220 Q190 176 250 160 T330 140" stroke="#e5c97a" strokeWidth="2" strokeDasharray="6 8" fill="none" />
      <House x={70} y={128} /><House x={104} y={136} c="#3f7fd1" /><House x={290} y={122} c="#f2a33a" />
      <Tree x={30} y={150} s={1.1} /><Tree x={175} y={140} s={0.8} /><Tree x={350} y={150} s={1} /><Tree x={252} y={134} s={0.7} c="#3a9a49" />
    </g>);
    case 2: return (<g>
      <rect width="400" height="220" fill={`url(#${id}-s2)`} />
      <circle cx="90" cy="70" r="46" fill={`url(#${id}-orb)`} /><circle cx="300" cy="110" r="58" fill={`url(#${id}-orb)`} opacity="0.8" />
      {[[30, 220, 1.7], [120, 224, 1.3], [250, 222, 1.9], [350, 224, 1.4]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><rect x="-9" y="-110" width="18" height="110" fill="#2f1d12" /><path d="M-46-70 0-150 46-70Z" fill="#0c4e3a" /><path d="M-38-100 0-170 38-100Z" fill="#136a4b" /></g>))}
      <path d="M0 190 Q100 168 200 186 T400 178 V220 H0Z" fill="#0b3b2e" />
      {[[70, 150], [168, 120], [226, 160], [330, 138], [380, 90]].map(([x, y], i) => (<g key={i}><circle cx={x} cy={y} r="9" fill={`url(#${id}-orb)`} /><circle cx={x} cy={y} r="2.6" fill="#fffde0" /></g>))}
      <ellipse cx="200" cy="200" rx="120" ry="10" fill="#9ff5d6" opacity="0.18" />
    </g>);
    case 3: return (<g>
      <rect width="400" height="220" fill={`url(#${id}-s3)`} />
      {[[20, 38], [70, 62], [128, 30], [210, 56], [282, 34], [340, 66], [388, 40]].map(([x, h], i) => (<path key={i} d={`M${x - 18} 0 L${x} ${h} L${x + 18} 0Z`} fill="#201a63" />))}
      <path d="M0 190 Q100 170 200 188 T400 176 V220 H0Z" fill="#2a2380" />
      <circle cx="200" cy="150" r="80" fill="#7be7ff" opacity="0.12" />
      <Crystal x={80} y={196} h={92} c="#6fe3ff" w={28} /><Crystal x={118} y={200} h={56} c="#c28bff" /><Crystal x={200} y={198} h={120} c="#8fb4ff" w={34} /><Crystal x={262} y={202} h={64} c="#ff8fe0" /><Crystal x={318} y={198} h={96} c="#7bffd8" w={26} /><Crystal x={354} y={204} h={46} c="#c28bff" w={12} />
      {[[44, 100], [150, 84], [248, 92], [372, 110], [300, 52]].map(([x, y], i) => (<path key={i} d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2}Z`} fill="#fff" opacity="0.8" />))}
    </g>);
    case 4: return (<g>
      <rect width="400" height="220" fill={`url(#${id}-s4)`} />
      <circle cx="320" cy="56" r="22" fill="#ffe28a" opacity="0.8" />
      <path d="M140 60 Q170 20 200 10 Q232 20 262 60 Z" fill="#c9c2bd" opacity="0.45" /><circle cx="205" cy="24" r="16" fill="#555" opacity="0.5" /><circle cx="226" cy="8" r="12" fill="#555" opacity="0.35" />
      <path d="M70 200 L170 66 Q205 52 240 66 L340 200Z" fill="#4a1d14" /><path d="M170 66 Q205 52 240 66 L232 84 Q205 74 178 84Z" fill={`url(#${id}-lava)`} />
      <path d="M196 76 L190 120 L200 150 L188 200 L214 200 L210 150 L218 118 L214 78Z" fill={`url(#${id}-lava)`} opacity="0.95" />
      <path d="M0 196 Q120 180 200 198 T400 190 V220 H0Z" fill={`url(#${id}-lava)`} />
      <g fill="#3a2a2a"><rect x="20" y="150" width="34" height="46" /><rect x="14" y="140" width="10" height="12" /><rect x="30" y="140" width="10" height="12" /><rect x="46" y="140" width="10" height="12" /><rect x="352" y="156" width="30" height="40" /><rect x="348" y="146" width="9" height="12" /><rect x="372" y="146" width="9" height="12" /></g>
      <path d="M54 190 Q200 130 352 190" stroke="#6b5a55" strokeWidth="10" fill="none" /><path d="M54 190 Q200 138 352 190" stroke="#9a8780" strokeWidth="3" fill="none" strokeDasharray="10 8" />
      {[[110, 150], [290, 138], [60, 100], [350, 100]].map(([x, y], i) => (<circle key={i} cx={x} cy={y} r="3" fill="#ffd36b" />))}
    </g>);
    default: return (<g>
      <rect width="400" height="220" fill={`url(#${id}-s5)`} />
      <circle cx="200" cy="110" r="130" fill={`url(#${id}-ray)`} />
      {Array.from({ length: 9 }, (_, i) => (<path key={i} d={`M200 110 L${200 + 230 * Math.cos((i * 40 * Math.PI) / 180)} ${110 + 230 * Math.sin((i * 40 * Math.PI) / 180)} L${200 + 230 * Math.cos(((i * 40 + 9) * Math.PI) / 180)} ${110 + 230 * Math.sin(((i * 40 + 9) * Math.PI) / 180)}Z`} fill="#fff6c0" opacity="0.28" />))}
      <Cloud x={70} y={150} s={1.3} /><Cloud x={340} y={165} s={1.5} /><Cloud x={300} y={50} s={0.7} o={0.8} /><Cloud x={110} y={46} s={0.8} o={0.8} />
      <path d="M120 150 Q200 224 280 150Z" fill="#8a6a4a" /><path d="M150 168 Q200 226 250 168 L240 190 Q200 214 160 190Z" fill="#6f5238" />
      <ellipse cx="200" cy="150" rx="82" ry="14" fill="#5cc56a" />
      <g><rect x="170" y="96" width="60" height="52" fill="#fff8e1" /><rect x="152" y="80" width="22" height="68" fill="#ffefb0" /><rect x="226" y="80" width="22" height="68" fill="#ffefb0" />
        <path d="M146 80 163 54 180 80Z" fill="#ffc83d" /><path d="M220 80 237 54 254 80Z" fill="#ffc83d" /><path d="M176 96 200 66 224 96Z" fill="#ffd75e" />
        <rect x="193" y="118" width="14" height="30" rx="7" fill="#7a4a21" /><path d="M163 54V36M237 54V36" stroke="#8b5a2b" strokeWidth="2" /><path d="M163 36l16 5-16 5Z" fill="#e8604c" /><path d="M237 36l16 5-16 5Z" fill="#e8604c" /></g>
      {[[100, 70], [310, 96], [60, 110], [350, 60]].map(([x, y], i) => (<path key={i} d={`M${x} ${y - 7} L${x + 2.5} ${y - 2} L${x + 7} ${y} L${x + 2.5} ${y + 2} L${x} ${y + 7} L${x - 2.5} ${y + 2} L${x - 7} ${y} L${x - 2.5} ${y - 2}Z`} fill="#ffd75e" />))}
    </g>);
  }
}

export function SceneSvg({ stage, className }: { stage: number; className?: string }) {
  const id = `sc${stage}`;
  return (<svg className={className} viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><Defs id={id} /><Scene stage={stage} id={id} /></svg>);
}

export function Star({ on, size = 22 }: { on: boolean; size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={on ? 'dt-star on' : 'dt-star'}><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill={on ? '#ffc83d' : '#cdd5df'} stroke={on ? '#c98a00' : '#aab4c0'} strokeWidth="1.2" strokeLinejoin="round" /></svg>);
}
export const Stars = ({ n, max = 3, size }: { n: number; max?: number; size?: number }) => (
  <span className="dt-stars" role="img" aria-label={`${n} trên ${max} sao`}>{Array.from({ length: max }, (_, i) => <Star key={i} on={i < n} size={size} />)}</span>
);
export const Lock = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#6b7686" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#6b7686" strokeWidth="2.4" /><circle cx="12" cy="15.5" r="1.6" fill="#fff" /></svg>
);

/** Ảnh mở đầu: ngọn núi cao với lá cờ, con đường năm chặng và hòn đảo bay phía xa. */
export function HeroArt() {
  return (
    <svg className="dt-hero-art" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f7fe8" /><stop offset="0.6" stopColor="#8fd3ff" /><stop offset="1" stopColor="#fff2c2" /></linearGradient>
        <radialGradient id="hero-sun"><stop offset="0" stopColor="#fff7bd" /><stop offset="1" stopColor="#ffcf3d" /></radialGradient>
        <linearGradient id="hero-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d9e8ff" /></linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#hero-sky)" />
      <circle cx="610" cy="86" r="42" fill="url(#hero-sun)" /><circle cx="610" cy="86" r="66" fill="#fff6b0" opacity="0.28" />
      <Cloud x={120} y={74} s={1.4} /><Cloud x={420} y={52} s={0.9} o={0.85} /><Cloud x={700} y={150} s={1.1} o={0.9} />
      <g transform="translate(600 150) scale(0.55)"><path d="M-110 20 Q0 100 110 20Z" fill="#8a6a4a" /><ellipse cx="0" cy="20" rx="112" ry="18" fill="#5cc56a" /><rect x="-26" y="-34" width="52" height="54" fill="#fff8e1" /><path d="M-34-34 0-74 34-34Z" fill="#ffc83d" /></g>
      <path d="M0 300 L190 130 L270 210 L400 40 L560 230 L640 170 L800 300 V360 H0Z" fill="#5d7fb5" opacity="0.55" />
      <path d="M130 360 L330 120 L400 40 L500 190 L690 360Z" fill="#6f93cf" />
      <path d="M400 40 L360 92 L384 84 L400 104 L420 82 L444 92Z" fill="url(#hero-snow)" />
      <path d="M400 40V8" stroke="#6b3f1d" strokeWidth="3" /><path d="M400 8l30 9-30 9Z" fill="#e8604c" />
      <path d="M0 330 Q160 270 300 318 T620 300 T800 312 V360 H0Z" fill="#58b85a" /><path d="M0 346 Q200 308 420 340 T800 338 V360 H0Z" fill="#3f9a4a" />
      <path d="M90 352 Q250 300 330 318 T520 280 T690 236" stroke="#f6e3a1" strokeWidth="10" fill="none" strokeLinecap="round" /><path d="M90 352 Q250 300 330 318 T520 280 T690 236" stroke="#d6b865" strokeWidth="1.5" strokeDasharray="5 8" fill="none" />
      {[[110, 346, '#7ccf4a'], [300, 318, '#2fb89a'], [450, 296, '#8f5fe0'], [585, 264, '#ff7a2f'], [690, 236, '#ffd75e']].map(([x, y, c], i) => (<g key={i}><circle cx={Number(x)} cy={Number(y)} r="11" fill={String(c)} stroke="#fff" strokeWidth="3" /></g>))}
      <Tree x={40} y={330} s={1.5} /><Tree x={190} y={336} s={1.1} /><Tree x={740} y={320} s={1.3} />
    </svg>
  );
}

const NODES = [{ x: 150, y: 470 }, { x: 430, y: 430 }, { x: 250, y: 310 }, { x: 540, y: 230 }, { x: 340, y: 105 }];
export const MAP_NODES = NODES;
/** Nền bản đồ thế giới (khung 800 × 600): trời, núi xa, đường phiêu lưu nối 5 vùng đất. */
export function MapBackdrop() {
  const p = `M${NODES[0].x} ${NODES[0].y} C ${NODES[0].x + 140} ${NODES[0].y + 10}, ${NODES[1].x - 120} ${NODES[1].y + 30}, ${NODES[1].x} ${NODES[1].y} S ${NODES[2].x + 160} ${NODES[2].y + 40}, ${NODES[2].x} ${NODES[2].y} S ${NODES[3].x - 170} ${NODES[3].y + 30}, ${NODES[3].x} ${NODES[3].y} S ${NODES[4].x + 150} ${NODES[4].y + 40}, ${NODES[4].x} ${NODES[4].y}`;
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id="map-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="0.55" stopColor="#d7f1ff" /><stop offset="1" stopColor="#c8ecb0" /></linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#map-sky)" />
      <Cloud x={90} y={60} s={1.4} /><Cloud x={640} y={80} s={1.2} o={0.9} /><Cloud x={700} y={300} s={1} o={0.75} /><Cloud x={60} y={250} s={0.9} o={0.7} />
      <path d="M0 520 L110 420 L180 480 L300 380 L420 500 L560 400 L690 490 L800 430 V600 H0Z" fill="#9fc0a2" opacity="0.5" />
      <path d="M0 560 Q200 500 400 548 T800 530 V600 H0Z" fill="#a8d98a" />
      <path d={p} stroke="#fff" strokeWidth="26" fill="none" strokeLinecap="round" opacity="0.9" />
      <path d={p} stroke="#e7cd8a" strokeWidth="18" fill="none" strokeLinecap="round" /><path d={p} stroke="#fff6d6" strokeWidth="2.5" strokeDasharray="4 12" fill="none" strokeLinecap="round" />
    </g>
  );
}
