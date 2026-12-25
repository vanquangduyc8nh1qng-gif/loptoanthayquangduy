import { useEffect, useRef, useState } from 'react';
import { Toan } from '../chung/toan';
import { Dau } from '../chung/dau';
import { dungCau, laSo, vietDiem, type Cau } from '../chung/cham';
import { luotLuyen, luotThi, type Luot } from './du-lieu';
import { batDau } from './trang-bai';
import { catBai, ghiDapAn, ghiKetQua, laySo, nopBai, useSo, type KqNop } from './so';
import { HatDau } from './trang-vuon';
import type { Em } from './main';

const CHU = 'ABCD', phutGiay = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const LOI_PHE = (d: number) => d === 10 ? 'Xuất sắc!' : d >= 8 ? 'Làm tốt lắm!' : d >= 6.5 ? 'Khá, sửa lại câu sai nhé.' : d >= 5 ? 'Đạt. Cần luyện thêm.' : 'Đọc lại bài rồi làm lại nhé.';
type Xong = ReturnType<typeof ghiKetQua>;
const DuocHat = ({ hat, het }: { hat?: number; het?: boolean }) => hat || het ? <p className="duoc-hat"><HatDau /><span>{hat ? <b>+{hat} hạt đậu. </b> : ''}{het ? 'Hôm nay em đã kiếm đủ hạt, mai lại tiếp nhé. ' : ''}<a href="#/vuon">Ra vườn đậu</a></span></p> : null;

/** Một câu hỏi. cham: hiện đúng sai và lời giải bằng bút đỏ. may: máy chủ chấm đúng hay sai, dùng cho đề chưa công bố đáp án. */
function CauHoi({ c, i, v, chon, cham: ch, may }: { c: Cau; i: number; v: string | null; chon?: (v: string | null) => void; cham?: boolean; may?: boolean }) {
  const ok = may ?? dungCau(c, v);
  return <fieldset className={`cau${ch ? ok ? ' dung' : ' sai' : ''}`} id={`cau-${i + 1}`} disabled={!chon}>
    <legend><b>Câu {i + 1}.</b> <Toan s={c.q} /></legend>
    {c.type === 'pick' ? <div className="lua">{(c.opts ?? []).map((o, k) => <label key={o} className={ch ? may === undefined ? o === c.a ? 'la-dung' : o === v ? 'la-sai' : '' : o === v ? ok ? 'la-dung' : 'la-sai' : '' : ''}><input type="radio" name={`c${i}`} checked={v === o} onChange={() => chon?.(o)} /><span className="tron">{CHU[k]}</span><span><Toan s={o} /></span></label>)}</div>
      : <label className="dien">Đáp số: <input type="text" inputMode="text" autoComplete="off" value={v ?? ''} maxLength={30} onChange={(e) => chon?.(e.target.value || null)} /> {c.unit}{!ch && v && !laSo(v) && <span className="nhac" role="alert">Chỉ gõ số, ví dụ 12 hoặc 0,75.</span>}</label>}
    {ch && <div className="chua" role="status"><b>{ok ? 'Đúng rồi.' : v === null ? 'Em chưa trả lời.' : 'Chưa đúng.'}</b>{!ok && may === undefined && <> Đáp án: <b><Toan s={c.a} />{c.unit && ` ${c.unit}`}</b>.</>}{c.sol && <p><Toan s={c.sol} /></p>}</div>}
  </fieldset>;
}

export function LamBai({ luot, em }: { luot: Luot; em: Em }) {
  const [tl, setTl] = useState(luot.tl), [xong, setXong] = useState<Xong | 'cho' | null>(null), kin = luot.kieu === 'thay' && !luot.on; // kin: đề kiểm tra, máy chủ chấm
  const moi = useRef(tl), chon = (i: number, v: string | null) => { moi.current = moi.current.map((x, k) => (k === i ? v : x)); setTl(moi.current); ghiDapAn(luot, i, v); }; // ref: hai lần chọn sát nhau không đè mất nhau
  const [luc] = useState(luot); // sau khi chấm, lượt đang làm trong sổ đã được xóa nên giữ bản này để xem lại
  const dang = useSo().do.find((x) => x.bat === luc.bat); useEffect(() => { if (!xong && dang) { moi.current = dang.tl; setTl(dang.tl); } }, [dang]); // tab khác cũng đang làm lượt này thì gộp đáp án
  const ket = () => { const l = { ...luc, tl: moi.current }; if (kin) { catBai(l, !!em.id); setXong('cho'); } else setXong(ghiKetQua(l)); scrollTo(0, 0); };
  if (xong === 'cho') return <DaNop luot={luc} tl={tl} em={em} />;
  if (xong) return <KetQua luot={luc} tl={tl} k={xong} em={em} />;
  return luc.kieu === 'luyen' || luc.kieu === 'sua' ? <Luyen luot={luc} tl={tl} chon={chon} ket={ket} /> : <Thi luot={luc} tl={tl} chon={chon} ket={ket} em={em} />;
}

interface P { luot: Luot; tl: (string | null)[]; chon: (i: number, v: string | null) => void; ket: () => void }
/** Luyện tập: từng câu một, trả lời xong biết đúng sai ngay. */
function Luyen({ luot, tl, chon, ket }: P) {
  const dau = tl.findIndex((x) => x === null), [i, setI] = useState(dau < 0 ? tl.length - 1 : dau), [nhap, setNhap] = useState<string | null>(null);
  const c = luot.cau[i], da = tl[i] !== null, cuoi = i === luot.cau.length - 1, tiep = useRef<HTMLButtonElement>(null);
  const du = !!nhap?.trim() && (c.type === 'pick' || laSo(nhap)), traLoi = () => { if (du) chon(i, nhap); }, qua = () => { if (cuoi) return ket(); setNhap(null); setI(i + 1); scrollTo(0, 0); };
  useEffect(() => { if (da) { tiep.current?.focus({ preventScroll: true }); tiep.current?.scrollIntoView({ block: 'nearest' }); } }, [da, i]);
  return <section className={`lam luyen-tap lop-${luot.lop}`}>
    <div className="lam-dau"><h1 tabIndex={-1}>{luot.ten}</h1><a href={luot.ve}>Nghỉ, làm sau</a></div>
    <ol className="o-cau" aria-label={`Câu ${i + 1} trên ${luot.cau.length}`}>{luot.cau.map((x, k) => <li key={k} className={tl[k] === null ? k === i ? 'dang' : '' : dungCau(x, tl[k]) ? 'dung' : 'sai'}>{k + 1}</li>)}</ol>
    <form className="to-giay" onSubmit={(e) => { e.preventDefault(); if (da) qua(); else traLoi(); }}>
      <CauHoi key={i} c={c} i={i} v={da ? tl[i] : nhap} chon={da ? undefined : setNhap} cham={da} />
      <div className="nut-lam">{da ? <button ref={tiep} type="submit" className="button">{cuoi ? 'Xem điểm' : 'Câu tiếp theo'}</button> : <button type="submit" className="button" disabled={!du}>Trả lời</button>}{da && <Dau key={i} c="phan-ung" the={dungCau(c, tl[i]) ? 'vui' : 'dongvien'} lop={luot.lop} />}</div>
    </form>
  </section>;
}

/** Đề thi: cả tờ đề và phiếu tô tròn, nộp xong mới biết điểm. */
function Thi({ luot, tl, chon, ket, em }: P & { em: Em }) {
  const [gio, setGio] = useState(Date.now()), n = tl.filter((x) => x !== null).length, con = luot.phut ? Math.max(0, Math.round((luot.bat + luot.phut * 60000 - gio) / 1000)) : null, het = con === 0;
  useEffect(() => { const t = setInterval(() => setGio(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (het) ket(); }, [het]);
  const kin = luot.kieu === 'thay' && !luot.on, nop = () => { const t = tl.length - n, x = kin ? ' Mỗi em chỉ nộp được một lần.' : ''; if (confirm(t ? `Còn ${t} câu chưa làm. Vẫn nộp bài?${x}` : `Nộp bài và xem điểm?${x}`)) ket(); };
  return <section className="lam thi">
    <div className="to-giay to-de">
      <header><p><b>LỚP TOÁN THẦY QUANG DUY</b><br />Họ và tên: <span className="viet-tay">{em.ten || '……………………'}</span></p><div><h1 tabIndex={-1}>{luot.ten}</h1><p>{luot.phut ? `Thời gian làm bài: ${luot.phut} phút` : `${luot.cau.length} câu, không giới hạn thời gian`}</p></div></header>
      {luot.cau.map((c, i) => <CauHoi key={i} c={c} i={i} v={tl[i]} chon={(v) => chon(i, v)} />)}
      <button type="button" className="button" onClick={nop}>Nộp bài</button>
    </div>
    <aside className="phieu" aria-label="Phiếu trả lời">
      <div className="phieu-dau"><b>Đã làm {n}/{tl.length}</b>{con !== null && <span className={con < 300 ? 'gap' : ''} role="timer">Còn {phutGiay(con)}</span>}<button type="button" className="button" onClick={nop}>Nộp bài</button></div>
      <ol>{luot.cau.map((c, i) => <li key={i}><a href={`#cau-${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`cau-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>{i + 1}</a>{c.type === 'pick' ? (c.opts ?? []).map((o, k) => <button key={o} type="button" aria-label={`Câu ${i + 1} chọn ${CHU[k]}`} aria-pressed={tl[i] === o} onClick={() => chon(i, o)}>{CHU[k]}</button>) : <span className="phieu-dien">{tl[i] ?? '……'}</span>}</li>)}</ol>
    </aside>
  </section>;
}

/** Đầu tờ bài đã làm: tên em, tên đề, khung điểm và lời phê. */
const DauBai = ({ luot, em, k }: { luot: Luot; em: Em; k?: { diem: number; dung: number; tong: number } }) => <>
  <header><p><b>LỚP TOÁN THẦY QUANG DUY</b><br />Họ và tên: <span className="viet-tay">{em.ten || 'Khách'}</span></p><h1 tabIndex={-1}>{luot.ten}</h1></header>
  {k && <div className="khung-diem"><div><small>Điểm</small><b>{vietDiem(k.diem)}</b></div><div><Dau the={k.diem >= 8 ? 'vui' : k.diem >= 5 ? 'chao' : 'dongvien'} lop={luot.lop} /><small>Lời phê</small><p>{k.diem < 5 && luot.kieu === 'thay' && !luot.on ? 'Em xem lại bài học phần này nhé.' : LOI_PHE(k.diem)}</p><span>Đúng {k.dung} trên {k.tong} câu.</span></div></div>}
</>;

/** Đề kiểm tra: gửi bài lên máy chủ, nhận về điểm và câu nào đúng, câu nào sai. Đáp án chỉ có khi thầy công bố. */
function DaNop({ luot, tl, em }: { luot: Luot; tl: (string | null)[]; em: Em }) {
  const [nop, setNop] = useState<KqNop | null>(em.id ? null : { ok: true, con: false, text: 'Thầy cô đang xem thử nên bài này không được nộp và không chấm điểm. Đáp án nằm ở Góc giáo viên.' }), daGui = useRef(false);
  const gui = async () => { const c = laySo().cho.find((x) => x.bat === luot.bat); if (!c) return setNop({ ok: true, con: false, text: 'Bài này đã được gửi ở cửa sổ khác. Xem điểm ở mục Kiểm tra.' }); setNop(null); setNop(await nopBai(c, em.id)); };
  useEffect(() => { if (em.id && !daGui.current) { daGui.current = true; void gui(); } }, []);
  const b = nop?.bai, sai = b && nop.moi ? new Set(b.sai) : null; // bài thầy tính là bài nộp lần trước thì không đối chiếu với bài đang xem
  return <section className={`lam ket-qua lop-${luot.lop}`}>
    <div className="to-giay to-de">
      <DauBai luot={luot} em={em} k={b} />
      {!nop ? <p className="note" role="status">Đang nộp bài…</p> : <p className={`note ${nop.ok ? 'good' : 'bad'}`} role="status">{nop.text}{sai && ' Đáp án và lời giải sẽ có khi thầy công bố.'}{nop.con && <> <button type="button" className="small" onClick={() => void gui()}>Nộp lại</button></>}</p>}
      <DuocHat hat={nop?.hat} />
      <div className="nut-lam"><a className="button" href={luot.ve}>Về trang kiểm tra</a></div>
      <h2>Bài làm của em</h2>
      {luot.cau.map((c, i) => <CauHoi key={i} c={c} i={i} v={tl[i]} cham={!!sai} may={!sai?.has(i + 1)} />)}
    </div>
  </section>;
}

function KetQua({ luot, tl, k, em }: { luot: Luot; tl: (string | null)[]; k: Xong; em: Em }) {
  const lai = () => { if (luot.kieu === 'thi') batDau(luotThi(luot.lop, luot.khoa?.endsWith('hk2') ? 2 : 1)); else if (luot.khoa) { const [l, t, m] = luot.khoa.split('.').map(Number); batDau(luotLuyen(l, t, m)); } };
  return <section className={`lam ket-qua lop-${luot.lop}`}>
    <div className="to-giay to-de">
      <DauBai luot={luot} em={em} k={k} />
      <DuocHat hat={k.hat} het={k.het} />
      {luot.kieu === 'thay' && <p className="note good">Đề này thầy đã công bố đáp án nên làm để ôn, không nộp cho thầy.</p>}
      <div className="nut-lam">{luot.khoa && <button type="button" className="button" onClick={lai}>{luot.kieu === 'luyen' ? 'Làm 10 câu khác' : 'Làm đề khác'}</button>}<a className={luot.khoa ? 'nut-vien' : 'button'} href={luot.ve}>{luot.kieu === 'luyen' ? 'Về bài học' : luot.kieu === 'sua' ? 'Về sổ điểm' : 'Về trang kiểm tra'}</a></div>
      <h2>Bài làm của em</h2>
      {luot.cau.map((c, i) => <CauHoi key={i} c={c} i={i} v={tl[i]} cham />)}
    </div>
  </section>;
}
