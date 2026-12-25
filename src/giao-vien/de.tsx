import { useEffect, useMemo, useRef, useState } from 'react';
import { LOPS, NHAP, Screen, downloadText } from '../chung/ui';
import { DE_MAU, docDe, type CauDe } from '../chung/docDe.js';
import { docxToText } from '../chung/docx';
import { Toan } from '../chung/toan';
import { vietDiem } from '../chung/cham';
import type { BaiNop } from '../hoc-sinh/so';

interface De { id: string; lop: number; luc: string; mo: boolean; ban: string; txt: string; de: { ten: string; tron: number; giay: number; cau: CauDe[] } }
interface Nhap { id: string; goc: string; lop: number; giay: number; tron: boolean; mo: boolean; txt: string }
const TRONG: Nhap = { id: '', goc: '', lop: 0, giay: 30, tron: true, mo: false, txt: '' };
const docNhap = (): Nhap => { try { const x = JSON.parse(localStorage.getItem(NHAP) ?? 'null') as Partial<Nhap> | null; return x && typeof x.txt === 'string' ? { ...TRONG, ...x } : TRONG; } catch { return TRONG; } };

const goi = async (init?: RequestInit) => {
  let r: Response; try { r = await fetch('/api/de?view=teacher', { cache: 'no-store', credentials: 'same-origin', ...init }); } catch { throw new Error('Mất kết nối mạng. Đề đang soạn vẫn còn trên máy này.'); }
  const j = await r.json().catch(() => null) as { ds?: De[]; id?: string; error?: string } | null;
  if (!r.ok || !j?.ds) throw Object.assign(new Error(j?.error ?? 'Máy chủ chưa trả lời được. Hãy thử lại.'), { status: r.status });
  return { ds: j.ds, id: j.id ?? '' };
};

const goiNop = async (than?: object): Promise<BaiNop[]> => {
  const r = await fetch('/api/nop?view=teacher', { cache: 'no-store', credentials: 'same-origin', ...(than ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) } : {}) }), j = await r.json().catch(() => null) as { ds?: BaiNop[]; error?: string } | null;
  if (!r.ok || !j?.ds) throw new Error(j?.error ?? 'Chưa tải được bảng điểm. Hãy tải lại trang.'); return j.ds;
};
/** Bảng điểm của một đề: ai nộp, mấy điểm, câu nào nhiều bạn sai. */
function BangDiem({ tat, ban, tong, lai }: { tat: BaiNop[]; ban: string; tong: number; lai?: (b: BaiNop) => void }) {
  const bai = tat.filter((b) => b.ban === ban), cu = tat.filter((b, i) => b.ban !== ban && !bai.some((y) => y.hs === b.hs) && !tat.slice(i + 1).some((y) => y.hs === b.hs));
  const nhac = cu.length > 0 && <p className="note">{cu.length} em nộp trước khi thầy sửa đề nên không tính ở đây: {cu.map((b) => `${b.ten} (${vietDiem(b.diem)} điểm)`).join(', ')}. Các em làm lại được bản mới.</p>;
  if (!bai.length) return <>{nhac}<p>Chưa có em nào nộp bài{cu.length > 0 && ' theo đề mới'}.</p></>;
  const tb = Math.round(bai.reduce((n, b) => n + b.diem, 0) / bai.length * 10) / 10, dem = Array.from({ length: tong }, (_, i) => [i + 1, bai.filter((b) => b.sai.includes(i + 1)).length]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return <>{nhac}<p>{bai.length} em đã nộp, điểm trung bình {vietDiem(tb)}.{dem.length > 0 && ` Câu nhiều em sai: ${dem.map(([c, n]) => `câu ${c} (${n} em)`).join(', ')}.`}</p>
    <div className="bang"><table><thead><tr><th>Học sinh</th><th>Lớp</th><th>Điểm</th><th>Sai câu</th><th>Nộp lúc</th><th></th></tr></thead><tbody>{[...bai].sort((a, b) => b.diem - a.diem || a.ten.localeCompare(b.ten, 'vi')).map((b) => <tr key={b.hs}><td>{b.ten}</td><td>{b.lop}</td><td className={b.diem >= 5 ? '' : 'thap'}>{vietDiem(b.diem)}</td><td>{b.sai.join(', ') || 'Không sai'}</td><td>{new Date(b.luc).toLocaleString('vi-VN')}</td><td>{lai && <button type="button" className="small" onClick={() => lai(b)}>Cho làm lại</button>}</td></tr>)}</tbody></table></div></>;
}

/** Trang giáo viên: tải tệp Word hoặc dán đề, xem trước, đăng cho học sinh làm và xem bảng điểm. */
export function TeacherDe() {
  const [nop, setNop] = useState<BaiNop[]>([]), [xem, setXem] = useState('');
  const [n, setN] = useState<Nhap>(docNhap);
  const [ds, setDs] = useState<De[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const khung = useRef<HTMLHeadingElement>(null);
  const luot = useRef(0); // tăng mỗi lần ô soạn chuyển sang đề khác, để lần lưu đang chạy không gắn mã đề cũ vào đề mới
  const doc = useMemo(() => docDe(n.txt), [n.txt]);
  const sua = (x: Partial<Nhap>) => { setN((o) => ({ ...o, ...x })); setMsg(null); };
  // Chỉ giữ trên máy phần chưa lưu. Đề mở ra xem mà không sửa gì thì không để lại, vì máy có thể là máy của học sinh và phiên có thể tự hết.
  const daLuu = !!n.id && !!ds?.some((d) => d.id === n.id && d.txt.trim() === n.txt.trim() && d.lop === n.lop && d.de.giay === n.giay && !!d.de.tron === n.tron && d.mo === n.mo);
  useEffect(() => { try { if (daLuu) localStorage.removeItem(NHAP); else localStorage.setItem(NHAP, JSON.stringify(n)); } catch { /* hết chỗ thì chỉ giữ trong trang */ } }, [n, daLuu]);
  useEffect(() => { goi().then((r) => setDs(r.ds)).catch((e: Error) => setMsg({ ok: false, text: e.message })); void goiNop().then(setNop).catch((e: Error) => setMsg({ ok: false, text: e.message })); }, []);
  const choLamLai = async (b: BaiNop) => { if (!window.confirm(`Xóa bài của ${b.ten} (${vietDiem(b.diem)} điểm) để em nộp lại?`)) return; try { setNop(await goiNop({ de: b.de, hs: b.hs, luc: b.luc })); setMsg({ ok: true, text: `${b.ten} có thể nộp lại đề này.` }); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); } };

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
    const moLai = !n.mo && !!ds?.find((d) => d.id === n.id)?.mo;
    if (moLai && !window.confirm('Đáp án của đề này đã công bố. Chuyển lại thành bài kiểm tra thì em đã xem đáp án vẫn nộp lấy điểm được. Vẫn chuyển?')) return;
    setBusy(true); setMsg(null); const l = luot.current;
    try {
      const r = await goi({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'luu', id: n.id || undefined, goc: n.goc, lop: n.lop, giay: n.giay, tron: n.tron, mo: n.mo, moLai, txt: n.txt }) });
      setDs(r.ds); if (l === luot.current) setN((o) => ({ ...o, id: r.id, goc: r.ds.find((d) => d.id === r.id)?.luc ?? '' })); setMsg({ ok: true, text: `Đã đăng ${doc.cau.length} câu. Học sinh vào mục Kiểm tra là thấy đề này${n.mo ? ', và chơi được trong Đấu Trí' : '. Đáp án được giấu cho tới khi thầy bấm Công bố đáp án'}.` });
    } catch (e) {
      const s = (e as { status?: number }).status, tach = (s === 409 || s === 404) && !!n.id && l === luot.current;
      if (tach) { setN((o) => ({ ...o, id: '', goc: '' })); goi().then((r) => setDs(r.ds)).catch(() => { /* danh sách cũ vẫn dùng được */ }); }
      setMsg({ ok: false, text: tach ? `${s === 409 ? 'Đề này vừa được sửa hoặc công bố đáp án' : 'Đề này đã bị xóa'} ở máy khác nên chưa lưu. Bản đang soạn vẫn còn trong ô; bấm Đăng thì thành một đề mới riêng.` : (e as Error).message });
    }
    setBusy(false);
  };
  const xoa = async (d: De) => {
    if (!window.confirm(`Xóa đề "${d.de.ten}"? Bảng điểm của đề này cũng mất theo.`)) return;
    setBusy(true);
    try { const r = await goi({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'xoa', id: d.id }) }); setDs(r.ds); setN((o) => (o.id === d.id ? { ...o, id: '', goc: '' } : o)); setMsg({ ok: true, text: `Đã xóa đề "${d.de.ten}".` }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const congBo = async (d: De) => {
    let moi = nop; try { moi = await goiNop(); setNop(moi); } catch (e) { return setMsg({ ok: false, text: (e as Error).message }); } // đếm trên bảng điểm mới nhất, vì công bố rồi thì em chưa nộp không nộp được nữa
    const n = new Set(moi.filter((b) => b.de === d.id && b.ban === d.ban).map((b) => b.hs)).size;
    if (!window.confirm(`Công bố đáp án đề "${d.de.ten}"? Đã có ${n} em nộp. Từ lúc này các em xem được đáp án, chơi được đề trong Đấu Trí, và em nào chưa nộp thì không nộp lấy điểm được nữa.`)) return;
    setBusy(true);
    try { const r = await goi({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'cong-bo', id: d.id, goc: d.luc }) }); setDs(r.ds); setN((o) => (o.id === d.id ? { ...o, mo: true } : o)); setMsg({ ok: true, text: `Đã công bố đáp án đề "${d.de.ten}".` }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); goi().then((r) => setDs(r.ds)).catch(() => { /* danh sách cũ vẫn dùng được */ }); }
    setBusy(false);
  };
  const moDe = (d: De) => {
    if (n.txt.trim() && n.id !== d.id && !window.confirm('Ô soạn đang có đề khác. Mở đề này thay vào?')) return;
    luot.current++; sua({ id: d.id, goc: d.luc, lop: d.lop, giay: d.de.giay, tron: !!d.de.tron, mo: d.mo, txt: d.txt }); khung.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const chep = async (d: De) => { const u = `${window.location.origin}/dau-tri?de=${d.id}`; try { await navigator.clipboard.writeText(u); setMsg({ ok: true, text: `Đã chép đường dẫn ${u}. Gửi cho học sinh, bấm vào là mở sẵn đề này.` }); } catch { setMsg({ ok: true, text: `Đường dẫn của đề: ${u}` }); } };
  const san = !!n.lop && doc.cau.length > 0 && !busy;
  const mau = <a href="/mau/de-mau.docx" download>Tải tệp Word mẫu</a>;

  return (
    <Screen title="Đề và bảng điểm" back="#/giao-vien">
      <p className="note">Tải tệp Word hoặc dán đề vào ô, xem lại rồi bấm Đăng. Đề <b>kiểm tra</b> thì máy chủ giữ kín đáp án, em nộp một lần và biết điểm ngay. Khi cả lớp nộp xong, bấm <b>Công bố đáp án</b> để các em xem lời giải và chơi đề đó trong Đấu Trí.</p>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      <section className="panel">
        <h2>Đề đã đăng{ds ? ` (${ds.length})` : ''}</h2>
        {!ds && !msg && <p>Đang tải…</p>}
        {ds && !ds.length && <p>Chưa có đề nào.</p>}
        {!!ds?.length && <ul className="de-ds">{ds.map((d) => (
          <li key={d.id}><span><b>{d.de.ten}</b><br /><small>Lớp {d.lop} · {d.de.cau.length} câu · {d.mo ? 'luyện tập, có đáp án' : 'kiểm tra, đang giấu đáp án'} · đăng {new Date(d.luc).toLocaleString('vi-VN')}</small></span>
            <span className="rowbtns"><button type="button" className="small" aria-expanded={xem === d.id} onClick={() => { setXem(xem === d.id ? '' : d.id); if (xem !== d.id) goiNop().then(setNop).catch((e: Error) => setMsg({ ok: false, text: e.message })); }}>Bảng điểm ({new Set(nop.filter((b) => b.de === d.id).map((b) => b.hs)).size})</button><button type="button" className="small" onClick={() => moDe(d)}>Sửa</button>{d.mo ? <button type="button" className="small" onClick={() => void chep(d)}>Đường dẫn Đấu Trí</button> : <button type="button" className="small" disabled={busy} onClick={() => void congBo(d)}>Công bố đáp án</button>}<button type="button" className="small" disabled={busy} onClick={() => void xoa(d)}>Xóa</button></span>{xem === d.id && <div className="bang-diem"><BangDiem tat={nop.filter((b) => b.de === d.id)} ban={d.ban} tong={d.de.cau.length} lai={d.mo ? undefined : (b) => void choLamLai(b)} /></div>}</li>))}</ul>}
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
            <li>Lời giải: <code>Giải: …</code>, học sinh xem được khi thầy công bố đáp án. Câu khó để ở đường tắt: <code>Câu 5 (khó):</code>.</li>
            <li>Phân số gõ <code>3/4</code>, số mũ gõ <code>x^2</code>, căn gõ <code>√16</code> hoặc <code>√(x+1)</code>.</li>
          </ul></details>
        <div className="formgrid de-cai">
          <label>Dành cho lớp
            <select value={n.lop || ''} onChange={(e) => sua({ lop: Number(e.target.value) })}><option value="">Chọn lớp</option>{LOPS.map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select>
          </label>
          <label>Dùng để
            <select value={n.mo ? '1' : '0'} onChange={(e) => sua({ mo: e.target.value === '1' })}><option value="0">Kiểm tra lấy điểm</option><option value="1">Luyện tập, chơi Đấu Trí</option></select>
          </label>
          <label>Giây cho mỗi câu (trong Đấu Trí)
            <input type="number" min={10} max={180} value={n.giay} onChange={(e) => sua({ giay: Number(e.target.value) })} />
          </label>
          <label>Thứ tự câu (trong Đấu Trí)
            <select value={n.tron ? '1' : '0'} onChange={(e) => sua({ tron: e.target.value === '1' })}><option value="1">Trộn ngẫu nhiên mỗi trận</option><option value="0">Theo thứ tự trong đề</option></select>
          </label>
        </div>
        <div className="actions"><button type="button" className="button" disabled={!san} onClick={() => void dang()}>{busy ? 'Đang lưu…' : n.id ? 'Lưu thay đổi' : 'Đăng cho học sinh'}</button>
          {!n.lop && doc.cau.length > 0 && <span>Hãy chọn lớp trước.</span>}</div>
      </section>
      {n.txt.trim() && <section className="panel" aria-label="Xem trước">
        <h2>Xem trước: {doc.cau.length} câu dùng được</h2>
        {(doc.loi.length > 0 || doc.nhac.length > 0) && <ul className="issues">{doc.loi.map((x, i) => <li key={`l${i}`} className="bad"><b>Cần sửa.</b> {x}</li>)}{doc.nhac.map((x, i) => <li key={`n${i}`}><b>Nên xem lại.</b> {x}</li>)}</ul>}
        <ol className="de-xem">{doc.cau.map((c, i) => <li key={i}><Toan s={c.q} />{c.kho ? <em> (câu khó)</em> : null}
          {c.type === 'fill' ? <p>Tự điền: <b>{c.a} {c.unit}</b></p> : <ul>{c.opts.map((o, k) => <li key={k} className={o === c.a ? 'dung' : ''}>{'ABCD'[k]}. <Toan s={o} />{o === c.a ? ' ✓' : ''}</li>)}</ul>}
          {c.sol && <p className="meta">Giải: <Toan s={c.sol} /></p>}</li>)}</ol>
      </section>}
    </Screen>
  );
}
