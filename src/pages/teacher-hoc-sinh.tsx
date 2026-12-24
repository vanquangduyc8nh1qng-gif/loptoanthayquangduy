import { useEffect, useState } from 'react';
import { Screen } from '../components/ui';

interface Hs { id: string; v: number; tk: string; ten: string; lop: number; khoa: boolean; tao: string; quen: string; vao: boolean }
interface Cap { ten: string; lop: number; tk: string; mk: string }
interface Lop { ma: string; luc: string; trung: boolean; ds: Hs[]; cap?: Cap | null }
const LOPS = [3, 4, 5, 6, 7, 8, 9];
const goi = async (than?: object) => {
  let r: Response; try { r = await fetch('/api/hoc-sinh?view=teacher', { cache: 'no-store', credentials: 'same-origin', ...(than ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) } : {}) }); } catch { throw new Error('Mất kết nối mạng. Hãy thử lại.'); }
  const j = await r.json().catch(() => null) as (Lop & { error?: string }) | null;
  if (!r.ok || !j?.ds) throw new Error(j?.error ?? 'Máy chủ chưa trả lời được. Hãy thử lại.');
  return j;
};
const ngay = (s: string) => new Date(s).toLocaleString('vi-VN');

/** Trang giáo viên: mã vào lớp và tài khoản học sinh tự đăng ký. Có tài khoản mà chưa nhập đúng mã thì vẫn chưa vào học được. */
export function TeacherHocSinh() {
  const [lop, setLop] = useState<Lop | null>(null);
  const [moi, setMoi] = useState('');
  const [cap, setCap] = useState<Cap | null>(null);
  const [loc, setLoc] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { goi().then(setLop).catch((e: Error) => setMsg({ ok: false, text: e.message })); }, []);

  const lam = async (than: object, xong: (r: Lop) => string) => {
    setBusy(true); setMsg(null);
    try { const r = await goi(than); setLop(r); setMsg({ ok: true, text: xong(r) }); if (r.cap) { setCap(r.cap); window.scrollTo(0, 0); } }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const chep = async (t: string) => { try { await navigator.clipboard.writeText(t); setMsg({ ok: true, text: 'Đã chép. Dán vào Zalo để gửi cho học sinh.' }); } catch { setMsg({ ok: true, text: t }); } };
  const luuMa = () => { if (!lop?.ma || window.confirm('Đổi mã vào lớp? Mọi học sinh sẽ phải nhập mã mới.')) void lam({ lam: 'ma', ma: moi, goc: lop?.luc ?? '' }, (r) => { setMoi(''); return `Mã vào lớp bây giờ là ${r.ma}. Em nào đang mở trang thì chậm nhất 30 phút nữa sẽ bị hỏi mã mới.`; }); };
  const capMk = (h: Hs) => { if (window.confirm(`Cấp mật khẩu mới cho ${h.ten} (${h.tk})? Mật khẩu cũ sẽ không dùng được nữa.`)) void lam({ lam: 'mat-khau', id: h.id, v: h.v }, () => `Đã cấp mật khẩu mới cho ${h.ten}, xem ở khung bên dưới.`); };
  const ds = lop?.ds ?? [], quen = ds.filter((h) => h.quen), hien = ds.filter((h) => !loc || h.lop === loc).sort((a, b) => a.lop - b.lop || a.ten.localeCompare(b.ten, 'vi'));

  return (
    <Screen title="Học sinh và mã vào lớp" back="#/giao-vien">
      <p className="note">Học sinh tự đăng ký tài khoản, sau đó phải gõ đúng mã vào lớp mới xem được bài học và chơi các trò.</p>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      {cap && <section className="panel">
        <h2>Mật khẩu mới của {cap.ten}</h2>
        <p>Tài khoản <code className="ma-nho">{cap.tk}</code> · mật khẩu <code className="ma-nho">{cap.mk}</code></p>
        <p>Gửi cho em ngay: rời trang này là không xem lại được.</p>
        <div className="actions"><button type="button" className="small" onClick={() => void chep(`${cap.ten} (lớp ${cap.lop})\nTài khoản: ${cap.tk}\nMật khẩu mới: ${cap.mk}\nVào học: ${window.location.origin}`)}>Chép để gửi</button><button type="button" className="small" onClick={() => setCap(null)}>Đã gửi xong</button></div>
      </section>}
      {quen.length > 0 && <section className="panel">
        <h2>Quên mật khẩu ({quen.length})</h2>
        <p>Hỏi đúng em đó rồi hãy cấp, phòng khi bạn khác bấm nghịch.</p>
        <ul className="de-ds">{quen.map((h) => <li key={h.id}><span><b>{h.ten}</b><br /><small>Lớp {h.lop} · tài khoản <code>{h.tk}</code> · báo lúc {ngay(h.quen)}</small></span>
          <span className="rowbtns"><button type="button" className="small" disabled={busy} onClick={() => capMk(h)}>Cấp mật khẩu mới</button><button type="button" className="small" disabled={busy} onClick={() => void lam({ lam: 'bo-qua', id: h.id, quen: h.quen }, () => `Đã bỏ qua yêu cầu của ${h.ten}.`)}>Bỏ qua</button></span></li>)}</ul>
      </section>}
      {lop?.trung && <p className="note bad" role="alert"><b>Mã vào lớp đang trùng với mật khẩu giáo viên.</b> Học sinh nào biết mã cũng có thể vào Góc giáo viên để sửa, xóa câu hỏi và đổi mã. Nên đổi mã vào lớp hoặc đổi mật khẩu giáo viên.</p>}
      <section className="panel">
        <h2>Mã vào lớp</h2>
        {!lop && !msg && <p>Đang tải…</p>}
        {lop && (lop.ma ? <><p className="ma-lop"><code>{lop.ma}</code></p><p>Đặt lúc {ngay(lop.luc)}. Gõ hoa hay thường, có dấu hay không dấu đều được.</p>
          <div className="actions"><button type="button" className="small" onClick={() => void chep(`Vào ${window.location.origin}, đăng ký tài khoản rồi nhập mã vào lớp: ${lop.ma}`)}>Chép để gửi học sinh</button></div></> : <p>Chưa đặt mã, nên chưa học sinh nào vào học được.</p>)}
        <form onSubmit={(e) => { e.preventDefault(); luuMa(); }}>
          <label className="field">{lop?.ma ? 'Đổi mã khi bị lộ ra ngoài lớp' : 'Đặt mã'} (4 đến 40 chữ hoặc số)<input value={moi} maxLength={60} autoCapitalize="none" autoComplete="off" spellCheck={false} onChange={(e) => setMoi(e.target.value)} /></label>
          <button type="submit" className="button" disabled={busy || !lop || moi.trim().length < 4}>{busy ? 'Đang lưu…' : 'Lưu mã'}</button>
        </form>
      </section>
      <section className="panel">
        <h2>Tài khoản đã đăng ký{lop ? ` (${ds.length})` : ''}</h2>
        {lop && !ds.length && <p>Chưa có học sinh nào đăng ký.</p>}
        {ds.length > 0 && <label>Xem lớp <select value={loc} onChange={(e) => setLoc(Number(e.target.value))}><option value={0}>Tất cả</option>{LOPS.map((g) => <option key={g} value={g}>Lớp {g} ({ds.filter((h) => h.lop === g).length})</option>)}</select></label>}
        <ul className="de-ds">{hien.map((h) => <li key={h.id}><span><b>{h.ten}</b>{h.khoa && <em className="hs-khoa"> Đang khóa</em>}<br /><small>Lớp {h.lop} · tài khoản <code>{h.tk}</code> · {h.vao ? 'đã nhập mã' : 'chưa nhập mã'}</small></span>
          <span className="rowbtns">
            <button type="button" className="small" disabled={busy} onClick={() => capMk(h)}>Mật khẩu mới</button>
            <button type="button" className="small" disabled={busy} onClick={() => void lam({ lam: 'khoa', id: h.id, khoa: !h.khoa }, () => h.khoa ? `Đã mở khóa cho ${h.ten}.` : `Đã khóa ${h.ten}. Nếu em đang mở trang thì chậm nhất 30 phút nữa, khi tải lại trang, sẽ bị chặn.`)}>{h.khoa ? 'Mở khóa' : 'Khóa'}</button>
            <button type="button" className="small" disabled={busy} onClick={() => { if (window.confirm(`Xóa tài khoản của ${h.ten}? Em sẽ phải đăng ký lại.`)) void lam({ lam: 'xoa', id: h.id }, () => { setCap((c) => c?.tk === h.tk ? null : c); return `Đã xóa tài khoản của ${h.ten}.`; }); }}>Xóa</button></span></li>)}</ul>
      </section>
    </Screen>
  );
}
