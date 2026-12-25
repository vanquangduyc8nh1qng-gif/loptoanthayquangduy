import { useEffect, useState } from 'react';
import { LOPS } from '../chung/ui';
import { Dau, DauTrang } from '../chung/dau';
import { vietDiem } from '../chung/cham';
import { CAU_THI, PHUT_THI, luotThay, luotThi, type DeThay, type Luot } from './du-lieu';
import { batDau } from './trang-bai';
import { cacLuotDo, ghiSo, moLuot, nopBai, useSo, type BaiNop, type ChoNop } from './so';
import type { Em } from './main';

const lay = async <T,>(u: string): Promise<{ ds: T[]; lan?: Record<string, number> }> => { const r = await fetch(u, { cache: 'no-store', credentials: 'same-origin' }); if (r.status === 401) location.reload(); const x = await r.json() as { ds?: T[]; error?: string }; if (!r.ok || !x.ds) throw new Error(x.error ?? 'Chưa tải được đề. Hãy thử lại.'); return x as { ds: T[]; lan?: Record<string, number> }; };

export function TrangKiemTra({ lop, em }: { lop: number; em: Em }) {
  const so = useSo(), [de, setDe] = useState<DeThay[] | null>(null), [daNhan, setNop] = useState<BaiNop[]>([]), [lan, setLan] = useState<Record<string, number>>({}), [loi, setLoi] = useState('');
  const tai = () => { setLoi(''); Promise.all([lay<DeThay>('/api/de?view=hoc-sinh'), lay<BaiNop>('/api/nop')]).then(([a, b]) => { setDe(a.ds); setNop(b.ds); setLan(b.lan ?? {}); }).catch((e: Error) => setLoi(e.message)); };
  const [bao, setBao] = useState<{ ok: boolean; text: string } | null>(null), [ban, setBan] = useState(false);
  const nopLai = async (c: ChoNop) => { setBan(true); setBao(await nopBai(c, em.id)); setBan(false); tai(); };
  useEffect(tai, []);
  const cua = (de ?? []).filter((d) => d.lop === lop || d.lop === em.lop), khac = (de ?? []).length - cua.length;
  // danh sách từ máy chủ có thể chậm nửa phút, nên thêm bài máy này vừa nộp xong
  const lanCua = (de: string) => Math.max(lan[de] ?? 0, ...so.nop.filter((b) => b.de === de).map((b) => b.lan)), trung = (a: BaiNop, b: BaiNop) => a.de === b.de && a.ban === b.ban;
  const cuaMay = so.nop.filter((b) => b.lan === lanCua(b.de) && (b.lan > (lan[b.de] ?? 0) || !daNhan.some((x) => trung(x, b)))), nop = [...cuaMay, ...daNhan.filter((x) => !cuaMay.some((b) => trung(x, b)))];
  // đề thầy đã sửa, đã công bố đáp án, đã xóa, em đã nộp ở máy khác hoặc thầy cho làm lại từ đầu thì không mời làm tiếp lượt cũ nữa
  const conDung = (l: Luot) => { if (l.kieu !== 'thay' || !de) return l.kieu !== 'thay'; const d = de.find((x) => x.id === l.de); return !!d && d.ban === l.ban && !!l.on === d.mo && (!!l.on || (lanCua(d.id) === l.lan && !nop.some((b) => b.de === d.id && b.ban === l.ban))); };
  return <section className={`kiem-tra lop-${lop}`}>
    <DauTrang ten="Kiểm tra" the="viet" lop={lop}><label className="chon-lop">Đề của lớp <select value={lop} onChange={(e) => ghiSo({ lop: Number(e.target.value) })}>{LOPS.map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label></DauTrang>
    {cacLuotDo(so).filter(conDung).map((l) => <p key={l.bat} className="note">Em đang làm dở <b>{l.ten}</b>. <a href="#/lam-bai" onClick={() => moLuot(l)}>Làm tiếp</a></p>)}
    {bao && <p className={`note ${bao.ok ? 'good' : 'bad'}`} role="status">{bao.text}</p>}
    {so.cho.map((c) => <p key={c.bat} className="note bad">Bài <b>{c.ten}</b> chưa nộp được. <button type="button" className="small" disabled={ban} onClick={() => void nopLai(c)}>Nộp lại</button></p>)}
    <section className="to-giay"><h2>Đề thầy giao</h2>
      {loi ? <p className="note bad" role="alert">{loi} <button type="button" className="small" onClick={tai}>Thử lại</button></p> : !de ? <p>Đang tải…</p>
        : !cua.length ? <div className="trong"><Dau the="ngu" lop={lop} /><p>Thầy chưa giao đề nào cho lớp {lop}.{khac > 0 && ` Có ${khac} đề của lớp khác, đổi lớp ở trên để xem.`}</p></div>
        : <ul className="ds-de">{cua.map((d) => { const cu = nop.some((x) => x.de === d.id), b = nop.find((x) => x.de === d.id && x.ban === d.ban), cho = so.cho.some((c) => c.de === d.id && c.ban === d.ban); return <li key={d.id}><div><h3>{d.de.ten || 'Đề của thầy cô'}</h3><p>Lớp {d.lop}, {d.de.cau.length} câu, giao ngày {new Date(d.luc).toLocaleDateString('vi-VN')}. {b ? `Em nộp lúc ${new Date(b.luc).toLocaleString('vi-VN')}, đúng ${b.dung}/${b.tong}${b.sai.length ? `, sai câu ${b.sai.join(', ')}` : ''}. ${d.mo ? 'Thầy đã công bố đáp án.' : 'Thầy chưa công bố đáp án.'}` : d.mo ? 'Để luyện tập, làm xong xem được đáp án.' : cu ? 'Thầy đã sửa đề sau khi em nộp, em làm lại nhé.' : cho ? 'Bài của em đang chờ nộp.' : 'Kiểm tra lấy điểm, nộp một lần.'}</p></div>
          {b && <b className="diem-nho">{vietDiem(b.diem)}</b>}{(d.mo || (!b && !cho)) && <button type="button" className={b ? 'small' : 'button'} onClick={() => batDau(luotThay(d, lanCua(d.id)))}>{b ? 'Làm lại để ôn' : d.mo ? 'Luyện tập' : 'Làm bài'}</button>}{d.mo && <a href={`/dau-tri?de=${d.id}`}>Chơi trong Đấu Trí</a>}</li>; })}</ul>}
    </section>
    <section className="to-giay"><h2>Ôn thi học kì</h2><p>{CAU_THI} câu trắc nghiệm, {PHUT_THI} phút, lấy từ mọi bài trong học kì. Mỗi lần mở là một đề khác.</p>
      <ul className="ds-de">{([1, 2] as const).map((hk) => { const d = so.cao[`${lop}.hk${hk}`]; return <li key={hk}><div><h3>Học kì {hk}, Toán {lop}</h3><p>{d === undefined ? 'Em chưa làm đề nào.' : 'Điểm cao nhất của em:'}</p></div>{d !== undefined && <b className="diem-nho">{vietDiem(d)}</b>}<button type="button" className="button" onClick={() => batDau(luotThi(lop, hk))}>Làm đề</button></li>; })}</ul>
    </section>
  </section>;
}
