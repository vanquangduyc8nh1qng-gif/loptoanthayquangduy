import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../chung/giao-dien.css';
import { LOPS, raVe } from '../chung/ui';
import { Logo, Dau } from '../chung/dau';
import { CAU_LOP } from '../chung/hat-dau.js';
import { CHU_DE } from '../chung/mayRaDe.js';
import { TrangVo } from './trang-vo';
import { TrangBai } from './trang-bai';
import { TrangKiemTra } from './trang-kiem-tra';
import { TrangSoDiem } from './trang-so-diem';
import { TrangVuon } from './trang-vuon';
import { moVuon } from './vuon-em';
import { LamBai } from './lam-bai';
import { ghiSo, luotHien, moSo, useSo } from './so';
import type { Luot } from './du-lieu';

export interface Em { id: string; ten: string; lop: number }
const TAB: [string, string, string][] = [
  ['#/', 'Bài học', 'M4 5h7v14H4zM13 5h7v14h-7z'], ['#/kiem-tra', 'Kiểm tra', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3'],
  ['/dau-tri', 'Đấu Trí', 'M5 19L17 7M14 4l6 6M19 19L7 7M10 4L4 10'], ['#/vuon', 'Vườn đậu', 'M12 21V9M12 13C6 13 4 9 4 5C9 5 12 8 12 13M12 10C12 6 15 3 20 3C20 8 17 11 12 11'], ['#/so-diem', 'Sổ điểm', 'M4 20V10M10 20V4M16 20v-8M21 20H3'],
];

function App({ em }: { em: Em }) {
  const [hash, setHash] = useState(location.hash);
  const so = useSo();
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { // tab khác đã đổi tài khoản: tải lại để không xem nhầm sổ và điểm của bạn khác
    const xem = async () => { if (document.hidden) return; try { const r = await fetch('/api/hoc-sinh?action=toi', { cache: 'no-store', credentials: 'same-origin' }), x = await r.json() as Em & { vao?: boolean }; if (r.ok && (x.vao === false || (x.id ?? '') !== em.id)) location.reload(); } catch { /* mất mạng thì thôi */ } };
    document.addEventListener('visibilitychange', xem); return () => document.removeEventListener('visibilitychange', xem);
  }, [em.id]);
  const [a = '', b, c] = hash.replace(/^#\/?/, '').split('/'), n = Number(b), t = Number(c);
  useEffect(() => { scrollTo(0, 0); document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }); }, [hash]);
  const lopTot = LOPS.includes(n), lop = so.lop || (LOPS.includes(em.lop) ? em.lop : 3);
  useEffect(() => { if (a === 'lop' && lopTot && so.lop !== n) ghiSo({ lop: n }); }, [a, n]);
  const giu = useRef<Luot | null>(null); giu.current = a === 'lam-bai' ? luotHien(giu.current) : null; // chấm xong thì sổ bỏ lượt đang làm, vẫn giữ lại để xem kết quả
  const trang = a === 'lam-bai' ? giu.current ? <LamBai key={giu.current.bat} luot={giu.current} em={em} /> : <TrangKiemTra lop={lop} em={em} />
    : a === 'bai' && lopTot && CHU_DE[n][t] ? <TrangBai key={hash} lop={n} t={t} />
    : a === 'kiem-tra' ? <TrangKiemTra lop={lop} em={em} />
    : a === 'so-diem' ? <TrangSoDiem lop={lop} />
    : a === 'vuon' ? <TrangVuon lop={lop} />
    : <TrangVo lop={a === 'lop' && lopTot ? n : lop} em={em} />;
  const kieu = giu.current?.kieu, tab = a === 'kiem-tra' || (a === 'lam-bai' && !kieu) || kieu === 'thi' || kieu === 'thay' ? 1 : a === 'vuon' ? 3 : a === 'so-diem' || kieu === 'sua' ? 4 : 0, thanh = TAB.map(([h, chu, d], i) => <a key={h} href={h} aria-current={i === tab ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{chu}</a>);
  return <>
    <header className="dau"><div>
      <a className="ten-lop" href="#/" aria-label="Lớp Toán Thầy Quang Duy"><Logo /></a>
      <nav className="muc" aria-label="Các mục">{thanh}</nav>
      <form className="em" method="post" action="/api/hoc-sinh?action=ra" onSubmit={em.id ? undefined : raVe}><span className={em.id ? undefined : 'thu'} title={em.ten || 'Đang đăng nhập bằng tài khoản giáo viên'}>{em.id ? em.ten.split(' ').slice(-2).join(' ') : 'Xem thử'}</span><button className="small" type="submit">Thoát</button></form>
    </div></header>
    <main className={`trang-${a || 'vo'}`}>{trang}</main>
    <footer className="chan"><div><Dau the="doc" c="lop-3" /><p><b>{CAU_LOP}</b><br />Lớp Toán Thầy Quang Duy, Toán lớp 3 đến lớp 9.</p><a href="/giao-vien#/giao-vien">Góc giáo viên</a></div></footer>
    <nav className="thanh-duoi" aria-label="Các mục">{thanh}</nav>
  </>;
}

(async () => {
  const goc = createRoot(document.getElementById('root')!); let em: Em | null = null;
  // Phải biết chắc em nào đang đăng nhập rồi mới mở sổ, nếu không bài làm sẽ ghi nhầm vào sổ khách và không nộp được.
  for (let lan = 0; lan < 3 && !em; lan++) {
    if (lan) await new Promise((r) => setTimeout(r, 1000 * lan));
    try { const r = await fetch('/api/hoc-sinh?action=toi', { cache: 'no-store', credentials: 'same-origin' }), x = await r.json() as Em & { vao?: boolean }; if (r.ok && x.vao === false) return location.reload(); if (r.ok) em = { id: x.id ?? '', ten: x.ten ?? '', lop: x.lop ?? 0 }; } catch { /* thử lại */ }
  }
  if (!em) return goc.render(<main><section className="to-giay trong"><Dau the="dongvien" /><h1>Chưa kết nối được</h1><p>Mạng đang yếu hoặc máy chủ đang bận. Bài em đã làm trên máy này vẫn còn.</p><button type="button" className="button" onClick={() => location.reload()}>Tải lại trang</button></section></main>);
  moSo(em.id); moVuon(em);
  goc.render(<StrictMode><App em={em} /></StrictMode>);
})();
