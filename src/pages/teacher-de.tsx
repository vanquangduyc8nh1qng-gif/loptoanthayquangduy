import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Screen } from '../components/ui';
import { downloadText } from '../components/download';
import { DE_MAU, docDe, type CauDe } from '../core/dauTriDe.js';
import { docxToText } from '../core/docx';

interface De { id: string; lop: number; luc: string; txt: string; de: { ten: string; tron: number; giay: number; cau: CauDe[] } }
const LOPS = [3, 4, 5, 6, 7, 8, 9], NHAP = 'lop-toan:nhap-de-dau-tri';
interface Nhap { id: string; goc: string; lop: number; giay: number; tron: boolean; txt: string }
const TRONG: Nhap = { id: '', goc: '', lop: 0, giay: 30, tron: true, txt: '' };
const docNhap = (): Nhap => { try { const x = JSON.parse(localStorage.getItem(NHAP) ?? 'null') as Partial<Nhap> | null; return x && typeof x.txt === 'string' ? { ...TRONG, ...x } : TRONG; } catch { return TRONG; } };

/** Hiện ký hiệu toán giống trong trò: {a/b} là phân số, ^{n} là số mũ, √[n] là căn. */
function Toan({ s }: { s: string }): ReactNode {
  return s.split(/(\{(?:\^\{[^{}]*\}|[^{}/])+\/(?:\^\{[^{}]*\}|[^{}])+\}|\^\{[^}]*\}|√\[[^\]]*\]|\n)/).map((p, i) => {
    if (p === '\n') return <br key={i} />;
    if (p.startsWith('^{')) return <sup key={i}>{p.slice(2, -1)}</sup>;
    if (p.startsWith('√[')) return <span key={i} className="can">√<span>{p.slice(2, -1)}</span></span>;
    const m = p.match(/^\{((?:\^\{[^{}]*\}|[^{}/])+)\/(.+)\}$/);
    return m ? <span key={i} className="phan-so"><span><Toan s={m[1]} /></span><span><Toan s={m[2]} /></span></span> : p;
  });
}
const goi = async (init?: RequestInit) => {
  let r: Response; try { r = await fetch(init ? '/api/de' : '/api/de?view=teacher', { cache: 'no-store', credentials: 'same-origin', ...init }); } catch { throw new Error('Mất kết nối mạng. Đề đang soạn vẫn còn trên máy này.'); }
  const j = await r.json().catch(() => null) as { ds?: De[]; id?: string; error?: string } | null;
  if (!r.ok || !j?.ds) throw Object.assign(new Error(j?.error ?? 'Máy chủ chưa trả lời được. Hãy thử lại.'), { status: r.status });
  return { ds: j.ds, id: j.id ?? '' };
};

/** Trang giáo viên: tải tệp Word hoặc dán đề, xem trước, đăng cho học sinh chơi trong Đấu Trí. */
export function TeacherDe() {
  const [n, setN] = useState<Nhap>(docNhap);
  const [ds, setDs] = useState<De[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const khung = useRef<HTMLHeadingElement>(null);
  const luot = useRef(0); // tăng mỗi lần ô soạn chuyển sang đề khác, để lần lưu đang chạy không gắn mã đề cũ vào đề mới
  const doc = useMemo(() => docDe(n.txt), [n.txt]);
  const sua = (x: Partial<Nhap>) => { setN((o) => ({ ...o, ...x })); setMsg(null); };
  useEffect(() => { try { localStorage.setItem(NHAP, JSON.stringify(n)); } catch { /* hết chỗ thì chỉ giữ trong trang */ } }, [n]);
  useEffect(() => { goi().then((r) => setDs(r.ds)).catch((e: Error) => setMsg({ ok: false, text: e.message })); }, []);

  const moTep = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 10_000_000) { setMsg({ ok: false, text: 'Tệp quá lớn (trên 10 MB). Hãy bỏ bớt hình trong tệp rồi thử lại.' }); return; }
    if (n.txt.trim() && !window.confirm('Ô soạn đang có đề. Thay bằng nội dung trong tệp?')) return;
    try {
      let txt: string;
      if (/\.docx$/i.test(f.name)) txt = await docxToText(await f.arrayBuffer());
      else if (/\.(txt|text)$/i.test(f.name) || f.type.startsWith('text/')) { const b = new Uint8Array(await f.arrayBuffer()); txt = new TextDecoder(b[0] === 255 && b[1] === 254 ? 'utf-16le' : b[0] === 254 && b[1] === 255 ? 'utf-16be' : 'utf-8').decode(b); }
      else throw new Error(/\.doc$/i.test(f.name) ? 'Tệp .doc là kiểu Word cũ. Mở bằng Word, chọn Lưu thành .docx rồi tải lại.' : 'Chỉ đọc được tệp Word .docx hoặc .txt. Đề ở tệp PDF thì chép chữ rồi dán vào ô bên dưới.');
      if (!/^\s*tên(?: đề| bộ đề)?\s*:/i.test(txt)) txt = `Tên: ${f.name.replace(/\.[^.]+$/, '')}\n\n${txt}`;
      const r = docDe(txt); luot.current++; sua({ txt, id: '', goc: '' });
      setMsg({ ok: r.cau.length > 0, text: `Đã đọc ${f.name}: ${r.cau.length} câu dùng được${r.loi.length ? `, ${r.loi.length} chỗ cần sửa` : ''}. Hình vẽ trong tệp không lấy được. Hãy xem lại bên dưới trước khi đăng.` });
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : 'Không đọc được tệp này.' }); }
  };
  const dang = async () => {
    if (doc.loi.length && !window.confirm(`Còn ${doc.loi.length} chỗ lỗi, các câu đó sẽ bị bỏ. Vẫn đăng ${doc.cau.length} câu còn lại?`)) return;
    setBusy(true); setMsg(null); const l = luot.current;
    try {
      const r = await goi({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'luu', id: n.id || undefined, goc: n.goc, lop: n.lop, giay: n.giay, tron: n.tron, txt: n.txt }) });
      setDs(r.ds); if (l === luot.current) setN((o) => ({ ...o, id: r.id, goc: r.ds.find((d) => d.id === r.id)?.luc ?? '' })); setMsg({ ok: true, text: `Đã đăng ${doc.cau.length} câu. Học sinh mở Đấu Trí, bấm "Đề của thầy cô" là thấy đề này.` });
    } catch (e) {
      const s = (e as { status?: number }).status, tach = (s === 409 || s === 404) && !!n.id && l === luot.current;
      if (tach) { setN((o) => ({ ...o, id: '', goc: '' })); goi().then((r) => setDs(r.ds)).catch(() => { /* danh sách cũ vẫn dùng được */ }); }
      setMsg({ ok: false, text: tach ? `${s === 409 ? 'Đề này vừa được sửa' : 'Đề này đã bị xóa'} ở máy khác nên chưa lưu. Bản đang soạn vẫn còn trong ô; bấm Đăng thì thành một đề mới riêng.` : (e as Error).message });
    }
    setBusy(false);
  };
  const xoa = async (d: De) => {
    if (!window.confirm(`Xóa đề "${d.de.ten}"? Học sinh sẽ không chơi được đề này nữa.`)) return;
    setBusy(true);
    try { const r = await goi({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'xoa', id: d.id }) }); setDs(r.ds); setN((o) => (o.id === d.id ? { ...o, id: '', goc: '' } : o)); setMsg({ ok: true, text: `Đã xóa đề "${d.de.ten}".` }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const moDe = (d: De) => {
    if (n.txt.trim() && n.id !== d.id && !window.confirm('Ô soạn đang có đề khác. Mở đề này thay vào?')) return;
    luot.current++; sua({ id: d.id, goc: d.luc, lop: d.lop, giay: d.de.giay, tron: !!d.de.tron, txt: d.txt }); khung.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const chep = async (d: De) => { const u = `${window.location.origin}/dau-tri?de=${d.id}`; try { await navigator.clipboard.writeText(u); setMsg({ ok: true, text: `Đã chép đường dẫn ${u}. Gửi cho học sinh, bấm vào là mở sẵn đề này.` }); } catch { setMsg({ ok: true, text: `Đường dẫn của đề: ${u}` }); } };
  const san = !!n.lop && doc.cau.length > 0 && !busy;
  const mau = <a href="/mau/de-mau.docx" download>Tải tệp Word mẫu</a>;

  return (
    <Screen title="Nạp đề cho game Đấu Trí" back="#/giao-vien">
      <p className="note">Tải tệp Word hoặc dán đề vào ô, xem lại rồi bấm Đăng. Học sinh vào Đấu Trí, chọn <b>Đề của thầy cô</b> là chơi được. Không nạp đề thì học sinh vẫn có phần ôn thi học kỳ 1, học kỳ 2 ngẫu nhiên theo lớp.</p>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      <section className="panel">
        <h2>Đề đã đăng{ds ? ` (${ds.length})` : ''}</h2>
        {!ds && !msg && <p>Đang tải…</p>}
        {ds && !ds.length && <p>Chưa có đề nào.</p>}
        {!!ds?.length && <ul className="de-ds">{ds.map((d) => (
          <li key={d.id}><span><b>{d.de.ten}</b><br /><small>Lớp {d.lop} · {d.de.cau.length} câu · đăng {new Date(d.luc).toLocaleString('vi-VN')}</small></span>
            <span className="rowbtns"><button type="button" className="small" onClick={() => moDe(d)}>Sửa</button><button type="button" className="small" onClick={() => void chep(d)}>Chép đường dẫn</button><button type="button" className="small" disabled={busy} onClick={() => void xoa(d)}>Xóa</button></span></li>))}</ul>}
      </section>
      <section className="panel">
        <h2 ref={khung}>{n.id ? 'Sửa đề đã đăng' : 'Đề mới'}</h2>
        <div className="actions">
          <label className="small filebtn">📂 Chọn tệp Word (.docx) hoặc .txt
            <input type="file" accept=".docx,.txt" hidden onChange={(e) => { void moTep(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          {mau}
          <button type="button" className="small" onClick={() => sua({ txt: (n.txt.trim() ? `${n.txt.trimEnd()}\n\n` : '') + DE_MAU })}>Chèn đề mẫu vào ô</button>
          {n.txt.trim() && <button type="button" className="small" onClick={() => downloadText(`${doc.ten || 'bo-de'}.txt`, n.txt)}>Lưu ra tệp .txt</button>}
          {(n.txt.trim() || n.id) && <button type="button" className="small" onClick={() => { if (window.confirm('Xóa ô soạn để làm đề mới? Đề đã đăng không bị ảnh hưởng.')) { luot.current++; sua(TRONG); } }}>Soạn đề mới</button>}
        </div>
        <label className="field">Nội dung đề
          <textarea className="jsonbox" rows={16} spellCheck={false} value={n.txt} onChange={(e) => sua({ txt: e.target.value })} placeholder={DE_MAU} />
        </label>
        <details><summary>Cách gõ đề</summary>
          <ul>
            <li>Dòng đầu: <code>Tên: Ôn tập chương 1</code>. Mỗi câu bắt đầu bằng <code>Câu 1:</code>, các lựa chọn A. B. C. D. theo thứ tự.</li>
            <li>Đáp án đúng: thêm dấu * trước lựa chọn (<code>*B. 12</code>), hoặc ghi dòng <code>Đáp án: B</code>. Trong tệp Word có thể gạch chân hoặc tô đỏ chữ cái của đáp án đúng.</li>
            <li>Câu tự điền số: không ghi lựa chọn, chỉ ghi <code>Đáp án: 25 cm²</code>.</li>
            <li>Lời giải: <code>Giải: …</code>, học sinh xem lại sau trận. Câu khó để ở đường tắt: <code>Câu 5 (khó):</code>.</li>
            <li>Phân số gõ <code>3/4</code>, số mũ gõ <code>x^2</code>, căn gõ <code>√16</code> hoặc <code>√(x+1)</code>.</li>
          </ul></details>
        <div className="formgrid de-cai">
          <label>Dành cho lớp
            <select value={n.lop || ''} onChange={(e) => sua({ lop: Number(e.target.value) })}><option value="">Chọn lớp</option>{LOPS.map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select>
          </label>
          <label>Giây cho mỗi câu ở sân đấu
            <input type="number" min={10} max={180} value={n.giay} onChange={(e) => sua({ giay: Number(e.target.value) })} />
          </label>
          <label>Thứ tự câu
            <select value={n.tron ? '1' : '0'} onChange={(e) => sua({ tron: e.target.value === '1' })}><option value="1">Trộn ngẫu nhiên mỗi trận</option><option value="0">Theo thứ tự trong đề</option></select>
          </label>
        </div>
        <div className="actions"><button type="button" className="button" disabled={!san} onClick={() => void dang()}>{busy ? 'Đang lưu…' : n.id ? 'Lưu thay đổi' : 'Đăng cho học sinh chơi'}</button>
          {!n.lop && doc.cau.length > 0 && <span>Hãy chọn lớp trước.</span>}</div>
      </section>
      {n.txt.trim() && <section className="panel" aria-label="Xem trước">
        <h2>Xem trước: {doc.cau.length} câu dùng được</h2>
        {doc.cau.length > 0 && doc.cau.length < 20 && <p>Một trận thường dùng 15 đến 25 câu. Hết đề thì trò quay lại từ câu đầu.</p>}
        {(doc.loi.length > 0 || doc.nhac.length > 0) && <ul className="issues">{doc.loi.map((x, i) => <li key={`l${i}`} className="bad"><b>Cần sửa.</b> {x}</li>)}{doc.nhac.map((x, i) => <li key={`n${i}`}><b>Nên xem lại.</b> {x}</li>)}</ul>}
        <ol className="de-xem">{doc.cau.map((c, i) => <li key={i}><Toan s={c.q} />{c.kho ? <em> (câu khó)</em> : null}
          {c.type === 'fill' ? <p>Tự điền: <b>{c.a} {c.unit}</b></p> : <ul>{c.opts.map((o, k) => <li key={k} className={o === c.a ? 'dung' : ''}>{'ABCD'[k]}. <Toan s={o} />{o === c.a ? ' ✓' : ''}</li>)}</ul>}
          {c.sol && <p className="meta">Giải: <Toan s={c.sol} /></p>}</li>)}</ol>
      </section>}
    </Screen>
  );
}
