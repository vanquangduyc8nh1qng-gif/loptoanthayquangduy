import { useEffect } from 'react';
import { Hinh } from '../chung/hinh';
import { Toan } from '../chung/toan';
import { Dau, DauTrang, Ve } from '../chung/dau';
import { CAY } from '../chung/hat-dau.js';
import { vietDiem } from '../chung/cham';
import { BAI, MUC, kyCua, luotLuyen, sachGiaoKhoa, thuTu, type Luot } from './du-lieu';
import { ghiSo, luotDo, moLuot, useSo } from './so';

/** Mở một lượt làm bài mới; chính bài này còn làm dở thì hỏi có làm tiếp không. */
export function batDau(l: Luot) {
  const cu = luotDo(l); if (cu && confirm(`Em đang làm dở "${cu.ten}". Bấm OK để làm tiếp, bấm Hủy để bỏ và làm lại từ đầu.`)) moLuot(cu); else moLuot(l, cu); location.hash = '#/lam-bai';
}
const MO_TA = ['Đúng dạng trong bài, làm để nhớ cách tính.', 'Phải đổi đơn vị, tìm số chưa biết, giải toán có lời văn.', 'Nhiều bước, cần đọc kĩ đề.'];

export function TrangBai({ lop, t }: { lop: number; t: number }) {
  const b = BAI[lop][t], so = useSo(), ds = thuTu(lop), i = ds.indexOf(t), hk = kyCua(lop, t), truoc = ds[i - 1], sau = ds[i + 1];
  useEffect(() => { ghiSo({ gan: `${lop}.${t}` }); }, [lop, t]);
  return <article className={`bai lop-${lop}`}>
    <DauTrang ten={b.ten} the="doc" lop={lop} truoc={<p className="duong-dan"><a href={`#/lop/${lop}`}>Toán {lop}</a> · Học kì {hk} <span className="lien">· Bài {i + 1}</span></p>} />
    <section className="to-giay">
      <div className="nho"><h2>Kiến thức cần nhớ</h2><ul>{b.nho.map((x) => <li key={x}><Toan s={x} /></li>)}</ul></div>
      {b.hinh && <Hinh id={b.hinh} />}
      {b.meo && <div className="meo"><Dau the="thay" /><p className="but-do"><Toan s={b.meo} /></p></div>}
    </section>
    <section className="to-giay vi-du">
      <h2>Ví dụ mẫu</h2><p className="de"><Toan s={b.vd.de} /></p>
      <h3>Bài giải</h3>{b.vd.giai.map((x) => <p key={x}><Toan s={x} /></p>)}
    </section>
    <section className="luyen"><h2>Luyện tập</h2>
      <ul>{MUC.map((m, k) => { const d = so.cao[`${lop}.${t}.${k}`]; return <li key={m}><Ve s={CAY[k]} /><h3>{m}</h3><p>{MO_TA[k]}</p>{d !== undefined && <b className={d >= 8 ? 'dat' : ''}>Cao nhất {vietDiem(d)} điểm</b>}<button type="button" className={k ? 'nut-vien' : 'button'} onClick={() => batDau(luotLuyen(lop, t, k))}>Làm 10 câu</button></li>; })}</ul>
      <p className="meta">Mỗi lần làm là một bộ số khác. <a href={sachGiaoKhoa(lop, hk)} target="_blank" rel="noopener noreferrer">Xem sách giáo khoa Toán {lop} tập {hk} ↗</a></p>
    </section>
    <nav className="qua-lai" aria-label="Chuyển bài">{truoc !== undefined ? <a href={`#/bai/${lop}/${truoc}`}><small>Bài trước</small>{BAI[lop][truoc].ten}</a> : <span />}{sau !== undefined ? <a href={`#/bai/${lop}/${sau}`}><small>Bài sau</small>{BAI[lop][sau].ten}</a> : <span />}</nav>
  </article>;
}
