import type { ReactNode } from 'react';
import type { Challenge } from '../../core/giaicuu';

/** Hình minh họa 2D vẽ bằng SVG (không tải ảnh ngoài, chạy được khi offline). Cùng một bảng màu và nét viền cho cả game. */
export const ZONE_THEME: Record<number, { sky: string; ground: string; accent: string; ink: string }> = {
  1: { sky: '#9fd3ff', ground: '#9aa7b8', accent: '#ffd36b', ink: '#33405a' },
  2: { sky: '#0c4f45', ground: '#1c7a52', accent: '#b8ff7a', ink: '#06352c' },
  3: { sky: '#7a2318', ground: '#4a1d14', accent: '#ff7a2f', ink: '#3a0f0a' },
  4: { sky: '#241a4a', ground: '#3a2c66', accent: '#b07bff', ink: '#150f33' },
};
const OUT = '#2b2140';

export const Heart = ({ full = true, size = 28 }: { full?: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={full ? 'gc-heart full' : 'gc-heart'}>
    <path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" fill={full ? '#ff4d6d' : '#c9ced8'} stroke={full ? '#a8183a' : '#9aa1ae'} strokeWidth="1.6" strokeLinejoin="round" />
    {full && <path d="M7 8.500a2 2 0 0 1 2-1.600" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" fill="none" opacity="0.8" />}
  </svg>
);
export const Hearts = ({ n, max = 3 }: { n: number; max?: number }) => (
  <span className="gc-hearts" role="img" aria-label={`${Math.max(0, n)} trên ${max} trái tim`}>{Array.from({ length: max }, (_, i) => <Heart key={i} full={i < n} />)}</span>
);
export const Crystal = ({ on, size = 34, n = 1 }: { on: boolean; size?: number; n?: number }) => {
  const c = ['#6fe3ff', '#7bffa8', '#ff9b5c'][n - 1] ?? '#c28bff';
  return (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={on ? 'gc-crystal on' : 'gc-crystal'}><path d="M12 2l6 6-2 13H8L6 8z" fill={on ? c : '#cfd4dd'} stroke={on ? OUT : '#9aa1ae'} strokeWidth="1.400" strokeLinejoin="round" /><path d="M12 2l-2 6 2 13M12 2l2 6-2 13M6 8h12" stroke="#fff" strokeWidth="0.900" fill="none" opacity={on ? 0.7 : 0.3} /></svg>);
};

/** Nhân vật chính: nhà thám hiểm trẻ với áo choàng đỏ và kiếm ánh sáng. */
export function Hero({ pose = 'idle' }: { pose?: 'idle' | 'attack' | 'hurt' | 'cheer' }) {
  return (
    <g className={`gc-hero ${pose}`}>
      <ellipse cx="0" cy="62" rx="22" ry="5" fill="#0003" />
      <path d="M-14 18 -22 56 -6 52 0 24Z" fill="#d6303f" stroke={OUT} strokeWidth="2.200" strokeLinejoin="round" />
      <rect x="-12" y="20" width="24" height="26" rx="7" fill="#3b82f6" stroke={OUT} strokeWidth="2.200" />
      <rect x="-12" y="34" width="24" height="5" fill="#ffc83d" />
      <rect x="-11" y="44" width="9" height="16" rx="3" fill="#7a4a21" stroke={OUT} strokeWidth="2" /><rect x="2" y="44" width="9" height="16" rx="3" fill="#7a4a21" stroke={OUT} strokeWidth="2" />
      <circle cx="0" cy="8" r="14" fill="#ffd9b3" stroke={OUT} strokeWidth="2.200" />
      <path d="M-15 6a15 15 0 0 1 30 0c-6-5-14-7-30 0z" fill="#5a3418" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="-5" cy="9" r="2.200" fill={OUT} /><circle cx="5" cy="9" r="2.200" fill={OUT} /><path d={pose === 'hurt' ? 'M-4 16q4-3 8 0' : 'M-4 14q4 4 8 0'} stroke={OUT} strokeWidth="1.800" fill="none" strokeLinecap="round" />
      <g className="gc-sword"><rect x="14" y="24" width="4" height="9" rx="1" fill="#7a4a21" stroke={OUT} strokeWidth="1.500" /><rect x="10" y="22" width="12" height="3" rx="1" fill="#ffc83d" stroke={OUT} strokeWidth="1.500" /><path d="M16 22V-6l-3-4-3 4" fill="none" /><rect x="14.500" y="-12" width="3" height="34" rx="1.500" fill="#e8f6ff" stroke={OUT} strokeWidth="1.500" /></g>
    </g>
  );
}

const Eyes = ({ x = 0, y = 0, s = 1, angry = true }: { x?: number; y?: number; s?: number; angry?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx="-8" cy="0" r="5" fill="#fff" stroke={OUT} strokeWidth="1.600" /><circle cx="8" cy="0" r="5" fill="#fff" stroke={OUT} strokeWidth="1.600" /><circle cx="-7" cy="1" r="2.200" fill={OUT} /><circle cx="9" cy="1" r="2.200" fill={OUT} />{angry && <path d="M-14-6 -3-3M14-6 3-3" stroke={OUT} strokeWidth="2.200" strokeLinecap="round" />}</g>
);
/** Quái vật theo từng vùng: lính canh bóng tối, thú rừng, quái dung nham, hiệp sĩ bóng đêm. */
export function Monster({ zone, hit = false }: { zone: number; hit?: boolean }) {
  const inner: ReactNode = zone === 1 ? (<>
    <rect x="-18" y="18" width="36" height="38" rx="8" fill="#4b4f6b" stroke={OUT} strokeWidth="2.400" /><rect x="-20" y="50" width="16" height="12" rx="4" fill="#33364d" stroke={OUT} strokeWidth="2" /><rect x="4" y="50" width="16" height="12" rx="4" fill="#33364d" stroke={OUT} strokeWidth="2" />
    <path d="M-22 6a22 22 0 0 1 44 0v14h-44z" fill="#6b7089" stroke={OUT} strokeWidth="2.400" /><rect x="-16" y="4" width="32" height="8" rx="3" fill="#1a1a2e" /><circle cx="-7" cy="8" r="2.600" fill="#ff4d4d" /><circle cx="7" cy="8" r="2.600" fill="#ff4d4d" /><path d="M0-16v-8" stroke={OUT} strokeWidth="3" /><path d="M0-24l10 4-10 4z" fill="#7b3fe4" />
    <rect x="-34" y="10" width="5" height="44" fill="#8d6b3a" stroke={OUT} strokeWidth="1.600" /><path d="M-34 10l2.500-10 2.500 10z" fill="#cfd8e6" stroke={OUT} strokeWidth="1.500" /></>)
  : zone === 2 ? (<>
    <ellipse cx="0" cy="30" rx="32" ry="28" fill="#2f9e5a" stroke={OUT} strokeWidth="2.400" /><circle cx="-24" cy="6" r="9" fill="#2f9e5a" stroke={OUT} strokeWidth="2.200" /><circle cx="24" cy="6" r="9" fill="#2f9e5a" stroke={OUT} strokeWidth="2.200" /><path d="M-12 4l-4-14 8 8 4-12 4 12 8-8-4 14z" fill="#8bdc4a" stroke={OUT} strokeWidth="1.800" strokeLinejoin="round" />
    <Eyes y={22} s={1.300} /><path d="M-12 40q12 12 24 0" fill="#fff" stroke={OUT} strokeWidth="2" /><path d="M-6 40v4M0 40v5M6 40v4" stroke={OUT} strokeWidth="1.500" /><circle cx="-18" cy="34" r="2" fill="#b8ff7a" /><circle cx="20" cy="26" r="2" fill="#b8ff7a" /></>)
  : zone === 3 ? (<>
    <path d="M-34 58q-4-40 12-48 10-14 22-14t22 14q16 8 12 48z" fill="#ff6a1a" stroke={OUT} strokeWidth="2.400" strokeLinejoin="round" /><path d="M-18 56q-2-26 8-32 6 8 10-2 4 10 10 2 10 6 8 32z" fill="#ffb300" opacity="0.85" />
    <Eyes y={26} s={1.300} /><path d="M-10 42q10 8 20 0" stroke={OUT} strokeWidth="2.400" fill="none" strokeLinecap="round" /><path d="M-22-2l-4-12M0-8v-14M22-2l4-12" stroke="#ff3d00" strokeWidth="4" strokeLinecap="round" /></>)
  : (<>
    <path d="M-24 62 -30 22q0-26 30-26t30 26l-6 40z" fill="#2a1f55" stroke={OUT} strokeWidth="2.400" strokeLinejoin="round" /><path d="M-26 8a26 26 0 0 1 52 0v6H-26z" fill="#4a3a8f" stroke={OUT} strokeWidth="2.400" /><rect x="-18" y="2" width="36" height="9" rx="3" fill="#0c0820" />
    <circle cx="-7" cy="6.500" r="2.800" fill="#c28bff" /><circle cx="7" cy="6.500" r="2.800" fill="#c28bff" /><path d="M-26 2l-8-14 12 6zM26 2l8-14-12 6z" fill="#4a3a8f" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
    <rect x="30" y="-6" width="5" height="56" fill="#7b3fe4" stroke={OUT} strokeWidth="1.600" /><path d="M30-6l2.500-14 2.500 14z" fill="#e0d4ff" stroke={OUT} strokeWidth="1.500" /></>);
  return (<g className={`gc-monster${hit ? ' hit' : ''}`}><ellipse cx="0" cy="64" rx="30" ry="6" fill="#0003" />{inner}</g>);
}

/** Chúa tể Bóng Đêm: nhân vật trùm cuối, to hơn quái thường. */
export function Boss({ hit = false, down = false }: { hit?: boolean; down?: boolean }) {
  return (
    <g className={`gc-boss${hit ? ' hit' : ''}${down ? ' down' : ''}`}>
      <ellipse cx="0" cy="70" rx="46" ry="8" fill="#0004" />
      <path d="M-44 70-52 16q0-44 52-44t52 44l-8 54z" fill="#1c1240" stroke={OUT} strokeWidth="3" strokeLinejoin="round" /><path d="M-30 70-34 30h68l-4 40z" fill="#2c1d66" />
      <circle cx="0" cy="-2" r="30" fill="#3a2a7a" stroke={OUT} strokeWidth="3" /><path d="M-26-16-36-48l22 14M26-16l10-32-22 14M-8-30 0-56l8 26" fill="#3a2a7a" stroke={OUT} strokeWidth="2.600" strokeLinejoin="round" />
      <path d="M-20 -4l12 4M20-4l-12 4" stroke="#ff4d8d" strokeWidth="5" strokeLinecap="round" /><circle cx="-12" cy="2" r="4" fill="#ff4d8d" /><circle cx="12" cy="2" r="4" fill="#ff4d8d" /><path d="M-12 16q12 8 24 0" stroke="#ff4d8d" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M52 70V-20" stroke="#6b4a1c" strokeWidth="5" strokeLinecap="round" /><circle cx="52" cy="-26" r="10" fill="#9b5cff" stroke={OUT} strokeWidth="2.400" /><circle cx="52" cy="-26" r="16" fill="#9b5cff" opacity="0.25" />
    </g>
  );
}

/** Chướng ngại vật của từng vùng. solved = đã vượt qua. */
export function Obstacle({ zone, solved }: { zone: number; solved: boolean }) {
  const c = `gc-obst${solved ? ' solved' : ''}`;
  if (zone === 1) return (<g className={c}><rect x="-34" y="-20" width="12" height="84" fill="#7a8398" stroke={OUT} strokeWidth="2.400" /><rect x="22" y="-20" width="12" height="84" fill="#7a8398" stroke={OUT} strokeWidth="2.400" /><path d="M-34-20a34 34 0 0 1 68 0" fill="#7a8398" stroke={OUT} strokeWidth="2.400" />
    <g className="gc-door"><rect x="-22" y="-6" width="44" height="70" fill="#8d5a2b" stroke={OUT} strokeWidth="2.400" /><path d="M-8-6v70M8-6v70" stroke="#5a3a18" strokeWidth="2" /><circle cx="14" cy="30" r="4" fill="#ffc83d" stroke={OUT} strokeWidth="1.400" /></g>
    {!solved && <g><rect x="-8" y="22" width="16" height="14" rx="3" fill="#ffc83d" stroke={OUT} strokeWidth="2" /><path d="M-4 22v-6a4 4 0 0 1 8 0v6" fill="none" stroke={OUT} strokeWidth="2.200" /></g>}</g>);
  if (zone === 2) return (<g className={c}><path d="M-40 64V-4M-14 64V10M14 64V-4M40 64V14" stroke="#1d6b3a" strokeWidth="10" strokeLinecap="round" /><g className="gc-door"><path d="M-40 20h80M-40 40h80M-40 0h80" stroke="#2f9e5a" strokeWidth="8" strokeLinecap="round" /><path d="M-30 10l6-8 6 8M2 30l6-8 6 8M20 4l6-8 6 8" stroke="#0e4a24" strokeWidth="3" fill="none" /></g><circle cx="-26" cy="-6" r="3" fill="#b8ff7a" /><circle cx="30" cy="48" r="3" fill="#b8ff7a" /></g>);
  if (zone === 3) return (<g className={c}><rect x="-44" y="30" width="30" height="34" fill="#5a4038" stroke={OUT} strokeWidth="2.400" /><rect x="14" y="30" width="30" height="34" fill="#5a4038" stroke={OUT} strokeWidth="2.400" /><path d="M-44 64h88v12H-44z" fill="#ff5a1f" opacity="0.9" />
    <g className="gc-door"><path d="M-14 30h28v12h-28z" fill="#8a6a5a" stroke={OUT} strokeWidth="2.400" /></g>{!solved && <path d="M-14 30l-6 14 10-3 4 12 6-14 8 2 4-11" stroke="#ff8a2f" strokeWidth="3" fill="none" strokeLinejoin="round" opacity="0" />}</g>);
  return (<g className={c}><circle cx="0" cy="22" r="36" fill="#1a1238" stroke={OUT} strokeWidth="2.400" /><g className="gc-door"><circle cx="0" cy="22" r="26" fill="none" stroke="#b07bff" strokeWidth="4" /><path d="M0-4l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z" fill="#b07bff" opacity="0.85" stroke={OUT} strokeWidth="1.600" strokeLinejoin="round" /></g></g>);
}
/** Dân làng bị nhốt trong lồng; solved = lồng đã mở. */
export function Cage({ zone, solved }: { zone: number; solved: boolean }) {
  const skin = ['#ffd9b3', '#f3c49b', '#ffd9b3', '#e8b98e'][zone - 1], cloth = ['#e8604c', '#3fa0e0', '#f2a33a', '#9b6cff'][zone - 1];
  return (
    <g className={`gc-cage${solved ? ' solved' : ''}`}>
      <ellipse cx="0" cy="64" rx="30" ry="6" fill="#0003" />
      <g className="gc-villager"><rect x="-12" y="30" width="24" height="30" rx="8" fill={cloth} stroke={OUT} strokeWidth="2.200" /><circle cx="0" cy="22" r="13" fill={skin} stroke={OUT} strokeWidth="2.200" /><path d="M-13 18a13 13 0 0 1 26 0c-8-4-18-4-26 0z" fill="#6b4220" stroke={OUT} strokeWidth="1.800" /><circle cx="-4" cy="23" r="1.800" fill={OUT} /><circle cx="4" cy="23" r="1.800" fill={OUT} /><path d={solved ? 'M-4 28q4 5 8 0' : 'M-4 30q4-3 8 0'} stroke={OUT} strokeWidth="1.600" fill="none" strokeLinecap="round" /></g>
      <g className="gc-bars"><rect x="-26" y="2" width="52" height="6" rx="2" fill="#8a8fa3" stroke={OUT} strokeWidth="1.600" />{[-20, -10, 0, 10, 20].map((x) => <rect key={x} x={x - 1.500} y="2" width="3" height="58" fill="#a3a8bd" stroke={OUT} strokeWidth="1.200" />)}<rect x="-26" y="56" width="52" height="6" rx="2" fill="#8a8fa3" stroke={OUT} strokeWidth="1.600" /></g>
    </g>
  );
}
export const Target = ({ zone, kind, solved }: { zone: number; kind: Challenge; solved: boolean }) => (kind === 'fight' ? <Monster zone={zone} hit={solved} /> : kind === 'obstacle' ? <Obstacle zone={zone} solved={solved} /> : <Cage zone={zone} solved={solved} />);

/** Bối cảnh từng vùng (khung 400 × 200). */
export function Backdrop({ zone, id = 'bd' }: { zone: number; id?: string }) {
  const g = `${id}${zone}`;
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`${g}s`} x1="0" y1="0" x2="0" y2="1">{zone === 1 ? <><stop offset="0" stopColor="#6fb8ff" /><stop offset="1" stopColor="#d9efff" /></> : zone === 2 ? <><stop offset="0" stopColor="#06352c" /><stop offset="1" stopColor="#1f9a80" /></> : zone === 3 ? <><stop offset="0" stopColor="#3a0f0a" /><stop offset="0.6" stopColor="#d2461a" /><stop offset="1" stopColor="#ffb347" /></> : <><stop offset="0" stopColor="#0d0824" /><stop offset="1" stopColor="#4b2f8f" /></>}</linearGradient>
        <radialGradient id={`${g}o`}><stop offset="0" stopColor="#f6ffb5" /><stop offset="1" stopColor="#b8ff7a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#${g}s)`} />
      {zone === 1 && <><circle cx="330" cy="40" r="22" fill="#fff3a0" /><path d="M0 120h30v-30h14v30h24v-40h16v40h30v-22h20v22h40v-50h18v50h30v-26h18v26h28v-34h16v34h30v-20h20v20H400v80H0z" fill="#7b86a1" /><path d="M0 130h400v70H0z" fill="#9aa7b8" /><path d="M0 150h400" stroke="#7b86a1" strokeWidth="2" /></>}
      {zone === 2 && <><circle cx="90" cy="60" r="40" fill={`url(#${g}o)`} /><circle cx="310" cy="80" r="50" fill={`url(#${g}o)`} opacity="0.8" />{[30, 120, 210, 300, 380].map((x, i) => <g key={x} transform={`translate(${x} 150) scale(${1 + (i % 2) * 0.3})`}><rect x="-7" y="-80" width="14" height="80" fill="#2f1d12" /><path d="M-34-50 0-120 34-50z" fill="#0c4e3a" /><path d="M-28-76 0-136 28-76z" fill="#136a4b" /></g>)}<path d="M0 140h400v60H0z" fill="#1c7a52" />{[[60, 120], [180, 100], [250, 130], [350, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fffde0" />)}</>}
      {zone === 3 && <><path d="M60 140 140 40q20-14 40 0l80 100z" fill="#4a1d14" /><path d="M140 40q20-14 40 0l-6 12q-14-8-28 0z" fill="#ff8a2f" /><path d="M158 50l-4 40 8 20-6 30h20l-4-30 8-20-4-40z" fill="#ff6a1a" opacity="0.95" /><circle cx="170" cy="20" r="12" fill="#555" opacity="0.5" /><path d="M0 150h400v50H0z" fill="#4a1d14" /><path d="M0 176q100-12 200 0t200 0v24H0z" fill="#ff5a1f" />{[[40, 100], [330, 90], [260, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#ffd36b" />)}</>}
      {zone === 4 && <><circle cx="330" cy="38" r="20" fill="#e7dcff" opacity="0.9" /><g fill="#1a1238"><rect x="0" y="70" width="60" height="130" /><rect x="340" y="70" width="60" height="130" /><rect x="100" y="40" width="26" height="160" /><rect x="274" y="40" width="26" height="160" /><path d="M93 40l20-30 20 30zM267 40l20-30 20 30zM-4 70l34-34 34 34zM336 70l34-34 34 34z" /></g><path d="M60 200V90h280v110z" fill="#2a1f55" /><path d="M0 150h400v50H0z" fill="#3a2c66" /><g fill="#c28bff"><rect x="14" y="94" width="10" height="16" rx="5" /><rect x="364" y="94" width="10" height="16" rx="5" /><rect x="108" y="80" width="10" height="16" rx="5" /><rect x="282" y="80" width="10" height="16" rx="5" /></g></>}
    </g>
  );
}
export const BackdropSvg = ({ zone, className }: { zone: number; className?: string }) => (<svg className={className} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><Backdrop zone={zone} id={`b${className ?? ''}`} /></svg>);

/** Cảnh chiến đấu/giải cứu: nhân vật bên trái, mục tiêu bên phải. mode: kết quả hành động vừa xảy ra. */
export function BattleScene({ zone, kind, solved, mode, boss = false, bossDown = false }: { zone: number; kind: Challenge; solved: boolean; mode: 'idle' | 'win' | 'lose'; boss?: boolean; bossDown?: boolean }) {
  const hero = mode === 'win' && (kind === 'fight' || boss) ? 'attack' : mode === 'lose' ? 'hurt' : mode === 'win' ? 'cheer' : 'idle';
  return (
    <div className="gc-stage">
    <BackdropSvg zone={zone} className="gc-stage-bg" />
    <svg className={`gc-scene mode-${mode}`} viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Cảnh phiêu lưu" focusable="false">
      <g transform="translate(96 118)"><Hero pose={hero} /></g>
      <g transform={boss ? 'translate(300 110)' : `translate(300 ${kind === 'fight' ? 118 : 112})`} className={`gc-target ${mode}`}>{boss ? <Boss hit={mode === 'win'} down={bossDown} /> : <Target zone={zone} kind={kind} solved={solved} />}</g>
      {mode === 'win' && <g className="gc-spark" aria-hidden="true">{kind === 'fight' || boss ? <path d="M150 90 250 110M150 110 250 90" stroke="#fff" strokeWidth="5" strokeLinecap="round" /> : <g fill="#ffd75e"><circle cx="300" cy="60" r="5" /><circle cx="270" cy="80" r="4" /><circle cx="330" cy="82" r="4" /></g>}</g>}
      {mode === 'lose' && <g className="gc-spark lose" aria-hidden="true"><path d="M230 100 120 112" stroke="#ff4d6d" strokeWidth="6" strokeLinecap="round" /></g>}
    </svg>
    </div>
  );
}

/** Ảnh mở đầu: vương quốc Ánh Sáng, nhân vật chính và viên pha lê. */
export function KingdomArt({ restored = false }: { restored?: boolean }) {
  return (
    <svg className="gc-kingdom" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="kg-sky" x1="0" y1="0" x2="0" y2="1">{restored ? <><stop offset="0" stopColor="#4aa8ff" /><stop offset="1" stopColor="#fff4c4" /></> : <><stop offset="0" stopColor="#1b1445" /><stop offset="0.7" stopColor="#5b3aa8" /><stop offset="1" stopColor="#c28bff" /></>}</linearGradient>
        <radialGradient id="kg-glow"><stop offset="0" stopColor="#fffbd0" /><stop offset="1" stopColor="#7be7ff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="800" height="340" fill="url(#kg-sky)" />
      {restored ? <circle cx="400" cy="120" r="150" fill="url(#kg-glow)" /> : <>{[[80, 40], [200, 80], [320, 30], [560, 60], [700, 36], [640, 120]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.500" fill="#fff" />)}</>}
      <path d="M0 250 120 150 220 230 340 130 470 240 600 140 720 230 800 190V340H0z" fill={restored ? '#8aa7d8' : '#3b2c7a'} opacity="0.7" />
      <g transform="translate(400 250)"><rect x="-90" y="-110" width="180" height="110" fill={restored ? '#fff3d0' : '#4a3a8f'} stroke={OUT} strokeWidth="3" /><rect x="-120" y="-150" width="46" height="150" fill={restored ? '#ffe9a8' : '#3a2c75'} stroke={OUT} strokeWidth="3" /><rect x="74" y="-150" width="46" height="150" fill={restored ? '#ffe9a8' : '#3a2c75'} stroke={OUT} strokeWidth="3" /><path d="M-128-150-97-196-66-150zM66-150 97-196 128-150z" fill={restored ? '#ff6b6b' : '#241a4a'} stroke={OUT} strokeWidth="3" strokeLinejoin="round" /><path d="M-40-110-0-170 40-110z" fill={restored ? '#ffc83d' : '#2c1f66'} stroke={OUT} strokeWidth="3" strokeLinejoin="round" /><rect x="-18" y="-44" width="36" height="44" rx="18" fill="#7a4a21" stroke={OUT} strokeWidth="3" />{[-96, 96].map((x) => <rect key={x} x={x - 6} y="-100" width="12" height="20" rx="6" fill={restored ? '#7be7ff' : '#c28bff'} />)}</g>
      <path d="M0 290q200-30 400-10t400 0v60H0z" fill={restored ? '#58b85a' : '#2a1f55'} />
      <g transform="translate(400 70)"><circle r="38" fill="url(#kg-glow)" className="gc-glow" /><path d="M0-30 20-8 12 28h-24L-20-8z" fill="#7be7ff" stroke={OUT} strokeWidth="3" strokeLinejoin="round" /><path d="M0-30-6-8 0 28M0-30 6-8 0 28M-20-8h40" stroke="#fff" strokeWidth="1.800" fill="none" opacity="0.8" /></g>
      <g transform="translate(150 212) scale(1.3)"><Hero pose={restored ? 'cheer' : 'idle'} /></g>
    </svg>
  );
}

const NODES = [{ x: 140, y: 470 }, { x: 330, y: 360 }, { x: 540, y: 270 }, { x: 330, y: 150 }, { x: 600, y: 80 }];
export const MAP_NODES = NODES;
/** Nền bản đồ (khung 800 × 600): đường đi nối 4 vùng đất và trận trùm cuối. */
export function MapBackdrop() {
  const p = `M${NODES[0].x} ${NODES[0].y} C ${NODES[0].x + 100} ${NODES[0].y - 20}, ${NODES[1].x - 100} ${NODES[1].y + 40}, ${NODES[1].x} ${NODES[1].y} S ${NODES[2].x - 120} ${NODES[2].y + 40}, ${NODES[2].x} ${NODES[2].y} S ${NODES[3].x + 160} ${NODES[3].y + 40}, ${NODES[3].x} ${NODES[3].y} S ${NODES[4].x - 160} ${NODES[4].y + 40}, ${NODES[4].x} ${NODES[4].y}`;
  return (
    <g aria-hidden="true">
      <defs><linearGradient id="gm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd0ff" /><stop offset="0.6" stopColor="#e3f4ff" /><stop offset="1" stopColor="#bfe6a8" /></linearGradient></defs>
      <rect width="800" height="600" fill="url(#gm-sky)" />
      <path d="M0 540 120 440 200 500 330 400 450 510 600 410 720 500 800 450V600H0z" fill="#9fc0a2" opacity="0.5" />
      <path d="M0 570q200-50 400-10t400-10v50H0z" fill="#a8d98a" />
      <path d="M520 20h160v110H520z" fill="#4b2f8f" opacity="0.18" />
      <path d={p} stroke="#fff" strokeWidth="26" fill="none" strokeLinecap="round" opacity="0.9" /><path d={p} stroke="#e7cd8a" strokeWidth="18" fill="none" strokeLinecap="round" /><path d={p} stroke="#fff6d6" strokeWidth="2.500" strokeDasharray="4 12" fill="none" strokeLinecap="round" />
    </g>
  );
}
