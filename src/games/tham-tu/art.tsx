import type { ReactNode } from 'react';

/** Hình minh họa vẽ bằng SVG, dùng được khi không có mạng. Chỉ để trang trí, không chứa nội dung Toán. Khung 400 × 200. */
const PAL: Record<string, [string, string]> = {
  archive: ['#ffe9b8', '#d9a35a'], door: ['#cfd9ff', '#7d8fe0'], museum: ['#ffe0d0', '#e39b7c'], vault: ['#c9e8ee', '#5aa2b4'], gallery: ['#fbd6e6', '#d97aa6'],
  lab: ['#d6f3dc', '#5fbf8a'], map: ['#f5e2b3', '#c99a4a'], school: ['#d8ecff', '#6aaee8'], room: ['#e5dcff', '#8f78d8'], city: ['#ffd9a8', '#5c6bc0'],
};
const Floor = ({ c }: { c: string }) => <rect x="0" y="150" width="400" height="50" fill={c} opacity=".55" />;

function Motif({ k }: { k: string }): ReactNode {
  switch (k) {
    case 'archive': return (<g><rect x="40" y="40" width="130" height="112" rx="6" fill="#8b5a2b" /><g fill="#f6d79a"><rect x="48" y="48" width="55" height="30" rx="3" /><rect x="108" y="48" width="55" height="30" rx="3" /><rect x="48" y="84" width="55" height="30" rx="3" /><rect x="108" y="84" width="55" height="30" rx="3" /><rect x="48" y="120" width="55" height="26" rx="3" /></g><text x="76" y="105" fontSize="16" fill="#8b5a2b" fontWeight="700">3</text><rect x="260" y="95" width="56" height="45" rx="5" fill="#a86b2f" /><rect x="260" y="95" width="56" height="12" fill="#c98d4b" /><circle cx="288" cy="116" r="4" fill="#ffd75e" /></g>);
    case 'door': return (<g><rect x="145" y="30" width="110" height="122" rx="10" fill="#4f5fc2" /><rect x="155" y="40" width="90" height="102" rx="6" fill="#6f7fe0" /><circle cx="232" cy="96" r="6" fill="#ffd75e" /><text x="165" y="76" fontSize="18" fill="#fff" fontWeight="800">3 6 9 12</text><text x="190" y="108" fontSize="26" fill="#ffe066" fontWeight="800">?</text></g>);
    case 'museum': return (<g><path d="M70 60 200 22 330 60Z" fill="#c26a4a" /><g fill="#fff3e6"><rect x="86" y="62" width="22" height="88" /><rect x="136" y="62" width="22" height="88" /><rect x="242" y="62" width="22" height="88" /><rect x="292" y="62" width="22" height="88" /></g><rect x="180" y="96" width="40" height="54" rx="4" fill="#7a4a21" /><g fill="#5b3a1f" opacity=".6"><ellipse cx="120" cy="170" rx="5" ry="3" /><ellipse cx="146" cy="176" rx="5" ry="3" /><ellipse cx="172" cy="170" rx="5" ry="3" /></g></g>);
    case 'vault': return (<g><circle cx="200" cy="92" r="60" fill="#3e7f90" /><circle cx="200" cy="92" r="48" fill="#8fd0de" /><circle cx="200" cy="92" r="20" fill="#3e7f90" /><path d="M200 92 215 80" stroke="#ffd75e" strokeWidth="5" strokeLinecap="round" /><g fill="#fff" fontSize="13" fontWeight="800"><text x="193" y="52">2</text><text x="240" y="97">5</text><text x="193" y="144">0</text><text x="153" y="97">8</text></g></g>);
    case 'gallery': return (<g><rect x="50" y="40" width="90" height="70" fill="#8b5a2b" /><rect x="58" y="48" width="74" height="54" fill="#bfe7a8" /><circle cx="95" cy="78" r="9" fill="#ff8aa8" /><rect x="170" y="40" width="90" height="70" fill="none" stroke="#8b5a2b" strokeWidth="8" strokeDasharray="6 5" /><text x="198" y="84" fontSize="26" fill="#d97aa6">?</text><rect x="290" y="46" width="64" height="56" fill="#8b5a2b" /><rect x="297" y="53" width="50" height="42" fill="#ffd9a0" /></g>);
    case 'lab': return (<g><path d="M80 70h18v30l22 40a8 8 0 0 1-7 12H65a8 8 0 0 1-7-12l22-40Z" fill="#a8e6c1" stroke="#2c7a55" strokeWidth="3" /><path d="M170 50h20v28l24 48a8 8 0 0 1-7 12h-54a8 8 0 0 1-7-12l24-48Z" fill="#86c9ff" stroke="#2c5f9a" strokeWidth="3" /><path d="M280 60h18v34l22 44a8 8 0 0 1-7 12h-48a8 8 0 0 1-7-12l22-44Z" fill="#ffb4b4" stroke="#b34a4a" strokeWidth="3" /></g>);
    case 'map': return (<g><rect x="70" y="30" width="260" height="130" rx="10" fill="#fff0c4" stroke="#b9873a" strokeWidth="4" /><path d="M100 130 160 130 160 80 230 80" fill="none" stroke="#d94a3a" strokeWidth="4" strokeDasharray="7 6" /><text x="214" y="86" fontSize="30" fill="#d94a3a" fontWeight="800">✕</text><circle cx="100" cy="130" r="6" fill="#6b6b6b" /><path d="M290 46v24M278 58h24" stroke="#b9873a" strokeWidth="3" /></g>);
    case 'school': return (<g><rect x="90" y="70" width="220" height="82" fill="#ff9d7a" /><path d="M80 72 200 28 320 72Z" fill="#b34a3a" /><rect x="185" y="100" width="30" height="52" fill="#7a4a21" /><g fill="#d8f0ff"><rect x="110" y="88" width="40" height="30" /><rect x="250" y="88" width="40" height="30" /></g><path d="M200 36a12 12 0 0 1 12 12h-24a12 12 0 0 1 12-12Z" fill="#ffd75e" /></g>);
    case 'room': return (<g><g><rect x="50" y="46" width="80" height="106" rx="8" fill="#7c5fd0" /><text x="76" y="108" fontSize="24" fill="#fff" fontWeight="800">15</text></g><g><rect x="160" y="46" width="80" height="106" rx="8" fill="#5f8fd0" /><text x="186" y="108" fontSize="24" fill="#fff" fontWeight="800">20</text></g><g><rect x="270" y="46" width="80" height="106" rx="8" fill="#d07c5f" /><text x="296" y="108" fontSize="24" fill="#fff" fontWeight="800">35</text></g></g>);
    default: return (<g><g fill="#3949ab"><rect x="30" y="100" width="40" height="52" /><rect x="76" y="80" width="34" height="72" /><rect x="290" y="90" width="38" height="62" /><rect x="334" y="110" width="36" height="42" /></g><rect x="170" y="40" width="60" height="112" fill="#7986cb" /><path d="M165 42 200 12 235 42Z" fill="#c2543d" /><circle cx="200" cy="72" r="20" fill="#fff" stroke="#3949ab" strokeWidth="4" /><path d="M200 72V58M200 72l9 5" stroke="#3949ab" strokeWidth="3" strokeLinecap="round" /></g>);
  }
}
/** Cảnh của một vụ án (nền riêng theo artKey). */
export function CaseScene({ artKey, className }: { artKey: string; className?: string }) {
  const [a, b] = PAL[artKey] ?? PAL.city;
  const id = `tt-${artKey}`;
  return (
    <svg className={className} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hình minh họa bối cảnh vụ án">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="400" height="200" fill={`url(#${id})`} /><Floor c={b} /><Motif k={artKey} />
      <circle cx="30" cy="26" r="3" fill="#fff" opacity=".8" /><circle cx="372" cy="30" r="4" fill="#fff" opacity=".7" />
    </svg>
  );
}
/** Nhân vật thám tử chính (mũ, áo choàng, kính lúp). */
export function Detective({ size = 120, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Thám tử Toán học">
      <ellipse cx="60" cy="112" rx="30" ry="6" fill="#0003" />
      <path d="M30 108c0-26 12-44 30-44s30 18 30 44Z" fill="#b5651d" /><path d="M48 70l12 20 12-20Z" fill="#fff" />
      <circle cx="60" cy="48" r="20" fill="#ffd9b0" /><circle cx="53" cy="48" r="2.6" fill="#333" /><circle cx="67" cy="48" r="2.6" fill="#333" /><path d="M53 57q7 6 14 0" fill="none" stroke="#a24b2a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M36 38c0-18 48-18 48 0Z" fill="#8a5a2b" /><rect x="30" y="36" width="60" height="7" rx="3" fill="#6d4421" /><circle cx="60" cy="22" r="4" fill="#6d4421" />
      <g transform="translate(86 78) rotate(25)"><circle cx="0" cy="0" r="12" fill="#bfe8ff" fillOpacity=".7" stroke="#6b4a1f" strokeWidth="4" /><rect x="-3" y="12" width="6" height="22" rx="3" fill="#6b4a1f" /></g>
    </svg>
  );
}
export const CityArt = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Thành phố Tri Thức">
    <defs><linearGradient id="tt-city-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5c6bc0" /><stop offset=".7" stopColor="#ffd9a8" /></linearGradient></defs>
    <rect width="400" height="200" fill="url(#tt-city-sky)" /><circle cx="320" cy="44" r="20" fill="#fff6c9" />
    <Motif k="city" /><Floor c="#3949ab" />
    <g transform="translate(210 70)"><Detective size={110} /></g>
  </svg>
);
export const Clue = ({ icon, size = 34 }: { icon: string; size?: number }) => <span className="tt-clue-icon" style={{ fontSize: size }} aria-hidden="true">{icon}</span>;
