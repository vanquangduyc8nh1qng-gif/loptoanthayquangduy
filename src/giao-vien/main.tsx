import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import '../chung/giao-dien.css';
import { Screen } from '../chung/ui';
import { NHAP, TeacherDe } from './de';
import { TeacherHocSinh } from './hoc-sinh';

const MUC: [string, string][] = [['#/giao-vien', 'Tổng quan'], ['#/giao-vien/hoc-sinh', 'Học sinh'], ['#/giao-vien/de', 'Đề và điểm']];
interface Lop { ma: string; trung: boolean; ds: { quen: string; vao: boolean }[] }

function TongQuan() {
  const [lop, setLop] = useState<Lop | null>(null), [de, setDe] = useState<number | null>(null), [nop, setNop] = useState<number | null>(null), [loi, setLoi] = useState('');
  useEffect(() => {
    const lay = async (u: string) => { const r = await fetch(`${u}?view=teacher`, { cache: 'no-store', credentials: 'same-origin' }), x = await r.json(); if (!r.ok) throw new Error(x.error); return x; };
    lay('/api/hoc-sinh').then(setLop).catch((e: Error) => setLoi(e.message || 'Chưa tải được dữ liệu. Hãy tải lại trang.'));
    lay('/api/de').then(async (d) => { setDe(d.ds.length); const con = new Set(d.ds.map((x: { id: string }) => x.id)); setNop((await lay('/api/nop')).ds.filter((b: { de: string }) => con.has(b.de)).length); }).catch(() => { /* ô đó hiện dấu gạch */ });
  }, []);
  const quen = lop?.ds.filter((h) => h.quen).length ?? 0;
  return <Screen title="Góc giáo viên">
    {loi && <p className="note bad" role="alert">{loi}</p>}
    {lop && !lop.ma && <p className="note bad">Chưa đặt mã vào lớp nên chưa em nào vào học được. <a href="#/giao-vien/hoc-sinh">Đặt mã</a></p>}
    {lop?.trung && <p className="note bad"><b>Mã vào lớp đang trùng với mật khẩu giáo viên.</b> Em nào biết mã cũng vào được trang này. Nên đổi mã ở mục Học sinh, hoặc đổi mật khẩu giáo viên.</p>}
    {quen > 0 && <p className="note">{quen} em quên mật khẩu, đang chờ thầy cấp mật khẩu mới. <a href="#/giao-vien/hoc-sinh">Xem</a></p>}
    <div className="o-viec">
      <a href="#/giao-vien/hoc-sinh"><b>{lop ? lop.ds.length : '–'}</b><h2>Học sinh</h2><p>{lop ? `${lop.ds.filter((h) => h.vao).length} em đã nhập mã vào lớp. ` : ''}Đổi mã, cấp mật khẩu mới, khóa tài khoản.</p></a>
      <a href="#/giao-vien/de"><b>{de ?? '–'}</b><h2>Đề đã giao</h2><p>{nop === null ? '' : `${nop} bài đã nộp. `}Tải đề từ Word, xem bảng điểm từng đề.</p></a>
      <a href="/"><h2>Xem trang học sinh</h2><p>Bài học, luyện tập, đề ôn học kỳ và Đấu Trí, đúng như các em thấy.</p></a>
    </div>
  </Screen>;
}

/** Đăng xuất thì xóa luôn đề đang soạn trên máy này: trong đó có đáp án, mà máy có thể là máy của học sinh. */
const raVe = (e: FormEvent) => {
  let co = false; try { co = !!(JSON.parse(localStorage.getItem(NHAP) ?? 'null') as { txt?: string } | null)?.txt?.trim(); } catch { /* không đọc được thì cứ xóa */ }
  if (co && !confirm('Đăng xuất sẽ xóa đề đang soạn trong máy này để không lộ đáp án. Đề đã đăng vẫn còn. Đăng xuất?')) return e.preventDefault();
  try { localStorage.removeItem(NHAP); } catch { /* máy chặn bộ nhớ thì cũng không có gì để xóa */ }
};

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => { setHash(location.hash); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { // hết phiên thì về trang đăng nhập
    const xem = async () => { if (document.hidden) return; try { const r = await fetch('/api/teacher?action=session', { cache: 'no-store', credentials: 'same-origin' }); if (r.status === 401) location.reload(); } catch { /* mất mạng thì đợi lần sau */ } };
    const h = setInterval(xem, 60000); document.addEventListener('visibilitychange', xem); return () => { clearInterval(h); document.removeEventListener('visibilitychange', xem); };
  }, []);
  const muc = hash.endsWith('/hoc-sinh') ? 1 : /\/de(-dau-tri)?$/.test(hash) ? 2 : 0;
  return <>
    <header className="dau giao-vien"><div><a className="ten-lop" href="#/giao-vien"><b>Góc giáo viên</b><span>Thầy Quang Duy</span></a>
      <nav className="muc" aria-label="Các mục">{MUC.map(([h, c], i) => <a key={h} href={h} aria-current={i === muc ? 'page' : undefined}>{c}</a>)}</nav>
      <form className="em" method="post" action="/api/teacher?action=logout" onSubmit={raVe}><button className="small" type="submit">Đăng xuất</button></form></div></header>
    <main>{muc === 1 ? <TeacherHocSinh /> : muc === 2 ? <TeacherDe /> : <TongQuan />}</main>
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
