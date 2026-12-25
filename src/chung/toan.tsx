import type { ReactNode } from 'react';

const TACH = /(\{(?:\^\{[^{}]*\}|[^{}/])+\/(?:\^\{[^{}]*\}|[^{}])+\}|\^\{[^}]*\}|√\[[^\]]*\]|\*\*[^*]+\*\*|\n)/;
const DAU_CAU = /^[.,;:!?)…]+/;
/** Hiện kí hiệu toán, giống trong trò Đấu Trí: {a/b} phân số, ^{n} số mũ, √[n] căn, **chữ** tô đậm. */
export function Toan({ s }: { s: string }): ReactNode {
  const ds = s.split(TACH);
  return ds.map((p, i) => {
    // dấu câu ngay sau phân số, số mũ, căn thì đi liền với nó, không rớt một mình xuống dòng
    const lien = i % 2 && p !== '\n' && !p.startsWith('**') ? DAU_CAU.exec(ds[i + 1] ?? '')?.[0] : '';
    if (lien) return <span key={i} className="lien"><Toan s={p} />{lien}</span>;
    if (i && i % 2 === 0 && ds[i - 1] !== '\n' && !ds[i - 1].startsWith('**')) p = p.replace(DAU_CAU, '');
    if (p === '\n') return <br key={i} />;
    if (p.startsWith('^{')) return <sup key={i}>{p.slice(2, -1)}</sup>;
    if (p.startsWith('√[')) return <span key={i} className="can">√<span><Toan s={p.slice(2, -1)} /></span></span>;
    if (p.startsWith('**') && p.length > 4) return <b key={i}><Toan s={p.slice(2, -2)} /></b>;
    const m = p.match(/^\{((?:\^\{[^{}]*\}|[^{}/])+)\/(.+)\}$/);
    if (m) return <span key={i} className="phan-so"><span><Toan s={m[1]} /></span><span><Toan s={m[2]} /></span></span>;
    return p.split(/(_[A-Z])/).map((x, j) => (/^_[A-Z]$/.test(x) ? <sub key={j}>{x[1]}</sub> : x));
  });
}
