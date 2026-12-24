import type { ReactNode } from 'react';
import { HeroArt, SceneSvg } from '../games/dinh-toan/art';
import { KingdomArt } from '../games/giai-cuu/art';
import { CityArt } from '../games/tham-tu/art';

/** Đa giác đều n cạnh, luôn có một cạnh nằm ngang ở đáy. */
const polygon = (n: number, r: number) => Array.from({ length: n }, (_, i) => {
  const a = Math.PI / 2 + Math.PI / n + (i * 2 * Math.PI) / n;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

/** Mỗi lớp là một hình có số cạnh đúng bằng số lớp: lớp 3 là tam giác, lớp 9 là hình chín cạnh. Lớp ngoài 3–9 dùng hình tròn. */
export function GradeShape({ grade, className = '' }: { grade: number; className?: string }) {
  const raw = polygon(grade >= 3 && grade <= 9 ? grade : 48, 40);
  const bottom = Math.max(...raw.map((p) => p[1]));
  const pts = raw.map(([x, y]) => `${(x + 50).toFixed(1)},${(y - bottom + 90).toFixed(1)}`).join(' ');
  const centre = 90 - bottom;
  return (
    <svg className={`grade-shape ${className}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <polygon points={pts} />
      <text x="50" y={centre + 11}>{grade}</text>
    </svg>
  );
}

/** Bạn Cú, linh vật của lớp. */
export function Owl() {
  return (
    <g className="owl">
      <path className="owl-body" d="M-23 21-29-10-12-4 0-17 12-4 29-10 23 21Q15 35 0 35T-23 21Z" />
      <path className="owl-belly" d="M-11 22q11 14 22 0-4 11-11 11t-11-11Z" />
      <circle className="owl-eye" cx="-10" cy="8" r="8" /><circle className="owl-eye" cx="10" cy="8" r="8" />
      <g className="owl-look"><circle className="owl-pupil" cx="-9" cy="8" r="3.4" /><circle className="owl-pupil" cx="11" cy="8" r="3.4" /></g>
      <path className="owl-beak" d="m-4 17 4 6 4-6Z" />
      <path className="owl-cap" d="M-24-14 0-25 24-14 0-4Z" /><path className="owl-tassel" d="M18-15v13" />
    </g>
  );
}

const deg = (a: number, r: number) => `${(400 - Math.cos((a * Math.PI) / 180) * r).toFixed(1)} ${(430 - Math.sin((a * Math.PI) / 180) * r).toFixed(1)}`;
const Balloon = ({ x, y, sign, tone, late = 0 }: { x: number; y: number; sign: string; tone: string; late?: number }) => (
  <g transform={`translate(${x} ${y})`}><g className="float" style={{ animationDelay: `${late}s` }}>
    <path className="string" d="M0 34q-7 22 2 40t-3 32" /><path className={tone} d="M0 34C-20 24-29 8-29-6A29 29 0 0 1 29-6C29 8 20 24 0 34Z" /><path className={tone} d="m0 32-6 9h12Z" /><text y="6">{sign}</text>
  </g></g>
);
const Pencil = ({ x, h, tone }: { x: number; h: number; tone: string }) => (
  <g transform={`translate(${x} 430)`}><path className={tone} d={`M-11 0V${-h}H11V0Z`} /><path className="pencil-side" d={`M3 0V${-h}H11V0Z`} /><path className="pencil-wood" d={`M-11 ${-h} 0 ${-h - 30} 11 ${-h}Z`} /><path className="pencil-lead" d={`M-4 ${-h - 19} 0 ${-h - 30} 4 ${-h - 19}Z`} /></g>
);

/** Phong cảnh ghép từ bộ dụng cụ hình học: thước đo độ là mặt trời, ê ke là núi, compa là ngọn tháp. */
export function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 800 430" role="img" aria-label="Phong cảnh ghép từ thước đo độ, ê ke, compa và bút chì, có bạn Cú đứng trên đỉnh">
      <path className="protractor" d="M155 430A245 245 0 0 1 645 430Z" /><path className="protractor-in" d="M275 430A125 125 0 0 1 525 430Z" />
      <path className="ticks" d={Array.from({ length: 35 }, (_, i) => (i + 1) * 5).map((a) => `M${deg(a, 240)}L${deg(a, a % 10 ? 230 : 222)}`).join('')} />
      {[30, 60, 90, 120, 150].map((a) => { const [x, y] = deg(a, 203).split(' '); return <text className="degree" key={a} x={x} y={Number(y) + 5}>{a}</text>; })}
      <g className="needle"><path d="M400 430V200" /><circle cx="400" cy="200" r="7" /></g>
      <g className="cloud"><path d="M560 92h92a20 20 0 0 0 0-40 14 14 0 0 0-9 3 33 33 0 0 0-62-4 21 21 0 0 0-21 41Z" /></g>
      <g className="cloud slow"><path d="M20 210h74a16 16 0 0 0 0-32 12 12 0 0 0-7 2 27 27 0 0 0-50-3 17 17 0 0 0-17 33Z" /></g>
      <path className="set-a" fillRule="evenodd" d="M30 430 145 231 490 430ZM112 398H352L152 283Z" />
      <path className="edge" d="M60 430v-8m20 8v-8m20 8v-13m20 13v-8m20 8v-8m20 8v-8m20 8v-8m20 8v-13m20 13v-8m20 8v-8m20 8v-8m20 8v-8m20 8v-13m20 13v-8m20 8v-8m20 8v-8" />
      <path className="set-b" fillRule="evenodd" d="M430 430 600 260 770 430ZM508 398H692L600 306Z" />
      <Pencil x={452} h={74} tone="tone-red" /><Pencil x={477} h={112} tone="tone-blue" /><Pencil x={742} h={92} tone="tone-violet" />
      <g className="compass"><path d="M262 116 212 414M262 116 316 392" /><path className="point" d="m212 414-3 16M316 392l7 38" /><path className="arc" d="M214 312q52 26 90 4" /><circle cx="262" cy="112" r="17" /><path d="M262 95V72" /></g>
      <Balloon x={66} y={76} sign="+" tone="tone-red" /><Balloon x={398} y={56} sign="×" tone="tone-green" late={-1.6} /><Balloon x={716} y={182} sign="÷" tone="tone-orange" late={-3} />
      <g transform="translate(600 204) scale(1.55)"><Owl /></g>
      <path className="flight" d="M10 150C120 40 230 10 330 60S520 190 610 130 740 20 790 30" />
      <g className="plane"><path d="M22 0-18-15-9 0Z" /><path className="fold" d="M22 0-9 0-18 13Z" /></g>
    </svg>
  );
}

/** Bìa của từng trò chơi, dùng lại hình có sẵn của trò chơi đó. */
export function GameCover({ id }: { id: string }): ReactNode {
  switch (id) {
    case 'dau-tri': return <div className="cover cover-dt" aria-hidden="true"><img className="dt-hero" src="/dau-tri/anh/h4_0_danh.webp" alt="" loading="lazy" /><img className="dt-foe" src="/dau-tri/anh/q_ronglua.webp" alt="" loading="lazy" /></div>;
    case 'dinh-toan': return <div className="cover"><HeroArt /></div>;
    case 'vuong-quoc': return <div className="cover"><KingdomArt restored /></div>;
    case 'tham-tu': return <div className="cover" aria-hidden="true"><CityArt className="cover-art" /></div>;
    case 'phep-tinh': return (
      <div className="cover" aria-hidden="true"><svg className="cover-art cover-pt" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
        <rect className="board" width="400" height="200" /><path className="chalk" d="M36 150q80-120 180-76t150-44" />
        {['7 × 8', '56', '63', '48'].map((t, i) => <g key={t} transform={`translate(${[128, 268, 330, 212][i]} ${[96, 72, 132, 146][i]})`}><rect className={i === 1 ? 'tile right' : i ? 'tile' : 'tile big'} x={i ? -29 : -62} y={i ? -23 : -36} width={i ? 58 : 124} height={i ? 46 : 72} rx="12" /><text className={i ? '' : 'big'} y={i ? 8 : 14}>{t}</text></g>)}
      </svg></div>);
    default: return <div className="cover"><SceneSvg stage={1} className="cover-art" /></div>;
  }
}
