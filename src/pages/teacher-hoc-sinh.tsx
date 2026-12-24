import { useEffect, useState } from 'react';
import { Screen } from '../components/ui';
import { downloadText } from '../components/download';
import { MOI_LAN, tachTen, type HsXem } from '../../server/hs-domain';

interface Cap { ten: string; lop: number; tk: string; mk: string }
const LOPS = [3, 4, 5, 6, 7, 8, 9];
const goi = async (than?: object) => {
  let r: Response; try { r = await fetch('/api/hoc-sinh?view=teacher', { cache: 'no-store', credentials: 'same-origin', ...(than ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) } : {}) }); } catch { throw new Error('Mất kết nối mạng. Hãy thử lại.'); }
  const j = await r.json().catch(() => null) as { ds?: HsXem[]; cap?: Cap[]; boQua?: string[]; error?: string } | null;
  if (!r.ok || !j?.ds) throw new Error(j?.error ?? 'Máy chủ chưa trả lời được. Hãy thử lại.');
  return { ds: j.ds, cap: j.cap ?? [], boQua: j.boQua ?? [] };
};
const phieu = (c: Cap[]) => c.map((x) => `${x.ten} (lớp ${x.lop})\nTài khoản: ${x.tk}\nMật khẩu: ${x.mk}\nVào học: ${window.location.origin}`).join('\n\n');

/** Trang giáo viên: cấp tài khoản cho học sinh. Không có tài khoản thì không vào được trang học sinh. */
export function TeacherHocSinh() {
  const [ds, setDs] = useState<HsXem[] | null>(null);
  const [cap, setCap] = useState<Cap[]>([]);
  const [txt, setTxt] = useState('');
  const [lop, setLop] = useState(0);
  const [loc, setLoc] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const ten = tachTen(txt);
  useEffect(() => { goi().then((r) => setDs(r.ds)).catch((e: Error) => setMsg({ ok: false, text: e.message })); }, []);

  const lam = async (than: object, xong: (r: Awaited<ReturnType<typeof goi>>) => string) => {
    setBusy(true); setMsg(null);
    try { const r = await goi(than); setDs(r.ds); setMsg({ ok: true, text: xong(r) }); if (r.cap.length) setCap((o) => [...r.cap, ...o.filter((c) => !r.cap.some((m) => m.tk === c.tk))]); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const them = () => lam({ lam: 'them', lop, ten }, (r) => { setTxt(''); return `Đã tạo ${r.cap.length} tài khoản lớp ${lop}.${r.boQua.length ? ` Bỏ qua ${r.boQua.length} bạn đã có tài khoản: ${r.boQua.join(', ')}.` : ''}`; });
  const chep = async () => { try { await navigator.clipboard.writeText(phieu(cap)); setMsg({ ok: true, text: 'Đã chép. Dán vào Zalo hoặc Word để gửi cho học sinh.' }); } catch { setMsg({ ok: false, text: 'Trình duyệt không cho chép. Hãy bấm Lưu ra tệp.' }); } };
  const hien = (ds ?? []).filter((h) => !loc || h.lop === loc).sort((a, b) => a.lop - b.lop || a.ten.localeCompare(b.ten, 'vi'));

  return (
    <Screen title="Tài khoản học sinh" back="#/giao-vien">
      <p className="note">Chỉ học sinh có tài khoản ở đây mới vào được trang và chơi được các trò. Mỗi em một tài khoản riêng.</p>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      {cap.length > 0 && <section className="panel">
        <h2>Tài khoản vừa cấp ({cap.length})</h2>
        <p><b>Lưu lại ngay:</b> mật khẩu chỉ hiện ở đây một lần, rời trang là không xem lại được. Quên thì cấp mật khẩu mới.</p>
        <div className="actions"><button type="button" className="small" onClick={() => void chep()}>Chép tất cả</button><button type="button" className="small" onClick={() => downloadText('tai-khoan-hoc-sinh.txt', phieu(cap))}>Lưu ra tệp</button></div>
        <div className="hs-bang"><table><thead><tr><th>Họ tên</th><th>Lớp</th><th>Tài khoản</th><th>Mật khẩu</th></tr></thead><tbody>{cap.map((c) => <tr key={c.tk}><td>{c.ten}</td><td>{c.lop}</td><td><code>{c.tk}</code></td><td><code>{c.mk}</code></td></tr>)}</tbody></table></div>
      </section>}
      <section className="panel">
        <h2>Thêm học sinh</h2>
        <label className="field">Họ tên, mỗi dòng một em (chép từ Excel hoặc Word dán vào cũng được)
          <textarea rows={6} value={txt} spellCheck={false} onChange={(e) => setTxt(e.target.value)} placeholder={'Nguyễn Văn An\nTrần Thị Bình'} />
        </label>
        <div className="actions">
          <label>Lớp <select value={lop || ''} onChange={(e) => setLop(Number(e.target.value))}><option value="">Chọn lớp</option>{LOPS.map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
          <button type="button" className="button" disabled={busy || !lop || !ten.length || ten.length > MOI_LAN} onClick={() => void them()}>{busy ? 'Đang lưu…' : `Tạo ${ten.length || ''} tài khoản`}</button>
          {ten.length > MOI_LAN ? <span>Mỗi lần tối đa {MOI_LAN} em, hãy chia nhỏ danh sách.</span> : ten.length > 0 && !lop && <span>Hãy chọn lớp trước.</span>}
        </div>
      </section>
      <section className="panel">
        <h2>Danh sách{ds ? ` (${ds.length})` : ''}</h2>
        {!ds && !msg && <p>Đang tải…</p>}
        {ds && !ds.length && <p>Chưa có tài khoản nào, nên chưa học sinh nào vào được trang.</p>}
        {!!ds?.length && <label>Xem lớp <select value={loc} onChange={(e) => setLoc(Number(e.target.value))}><option value={0}>Tất cả</option>{LOPS.map((g) => <option key={g} value={g}>Lớp {g} ({ds.filter((h) => h.lop === g).length})</option>)}</select></label>}
        <ul className="de-ds">{hien.map((h) => <li key={h.id}><span><b>{h.ten}</b>{h.khoa && <em className="hs-khoa"> Đang khóa</em>}<br /><small>Lớp {h.lop} · tài khoản <code>{h.tk}</code></small></span>
          <span className="rowbtns">
            <button type="button" className="small" disabled={busy} onClick={() => { if (window.confirm(`Cấp mật khẩu mới cho ${h.ten}? Mật khẩu cũ sẽ không dùng được nữa.`)) void lam({ lam: 'mat-khau', id: h.id }, () => `Đã cấp mật khẩu mới cho ${h.ten}, xem ở khung phía trên.`); }}>Mật khẩu mới</button>
            <button type="button" className="small" disabled={busy} onClick={() => void lam({ lam: 'khoa', id: h.id, khoa: !h.khoa }, () => h.khoa ? `Đã mở khóa cho ${h.ten}.` : `Đã khóa ${h.ten}. Nếu em đang mở trang thì chậm nhất 15 phút nữa, khi tải lại trang, sẽ bị chặn.`)}>{h.khoa ? 'Mở khóa' : 'Khóa'}</button>
            <button type="button" className="small" disabled={busy} onClick={() => { if (window.confirm(`Xóa tài khoản của ${h.ten}? Em sẽ không vào được trang nữa.`)) void lam({ lam: 'xoa', id: h.id }, () => { setCap((o) => o.filter((c) => c.tk !== h.tk)); return `Đã xóa tài khoản của ${h.ten}.`; }); }}>Xóa</button></span></li>)}</ul>
      </section>
    </Screen>
  );
}
