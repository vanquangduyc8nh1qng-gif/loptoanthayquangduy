import { CHUONG, CHU_DE } from '../chung/mayRaDe.js';
import { LOPS } from '../chung/ui';
import { vietDiem } from '../chung/cham';
import { BAI, MUC, kyCua, sachGiaoKhoa, thuTu } from './du-lieu';
import { Dau, Ve } from '../chung/dau';
import { DAU_LOP, canhLop } from '../chung/hat-dau.js';
import { useSo, type So } from './so';
import { useVuon } from './vuon-em';
import { HatDau } from './trang-vuon';
import { viHat } from '../chung/vuon.js';
import type { Em } from './main';

/** Quả đậu ba hạt là ba mức của một bài: đạt từ 8 điểm thì hạt chín vàng, có dấu tích. */
export function BaMuc({ so, lop, t }: { so: So; lop: number; t: number }) {
  return <span className="ba-muc">{MUC.map((m, k) => { const d = so.cao[`${lop}.${t}.${k}`]; return <i key={m} className={d === undefined ? '' : d >= 8 ? 'dat' : 'da'} title={d === undefined ? `${m}: chưa làm` : `${m}: ${vietDiem(d)} điểm`} />; })}</span>;
}

/** Trang chủ: Thầy Đậu và hạt đậu của lớp đang chọn, bài học tiếp theo, rồi mục lục. */
export function TrangVo({ lop, em }: { lop: number; em: Em }) {
  const so = useSo(), vuon = useVuon(), ds = thuTu(lop), xong = ds.filter((t) => [0, 1, 2].some((k) => (so.cao[`${lop}.${t}.${k}`] ?? 0) >= 8)).length;
  const [gl, gt] = so.gan.split('.').map(Number), tiep = gl === lop && CHU_DE[lop][gt] ? gt : ds.find((t) => so.cao[`${lop}.${t}.0`] === undefined) ?? ds[0];
  return <>
    <section className={`bia lop-${lop}`}>
      <div className="bia-trong">
        <div className="loi-chao">
          <h1 tabIndex={-1}>Vở Toán {lop}</h1>
          <p>Chào <b>{em.ten ? em.ten.split(' ').slice(-2).join(' ') : 'em'}</b>! {em.id && em.lop !== lop ? `Em đang xem bài của lớp ${lop}.` : `Bạn học cùng em là ${DAU_LOP[lop]}.`}</p>
          <a className="hat-em" href="#/vuon"><HatDau />{viHat(vuon)} hạt đậu</a>
        </div>
        <Ve c="canh-lop" s={canhLop(lop, vuon.mac)} />
        <div className="hom-nay">
          <p>{so.gan && gl === lop ? 'Em đang học dở' : 'Bắt đầu từ bài'}</p>
          <h2>{BAI[lop][tiep].ten}</h2>
          <a className="button" href={`#/bai/${lop}/${tiep}`}>{so.gan && gl === lop ? 'Học tiếp' : 'Mở bài này'}</a>
          {so.sai.length > 0 && <a className="nut-trang" href="#/so-diem">Sửa {so.sai.length} câu sai</a>}
        </div>
      </div>
      <nav className="the-lop" aria-label="Chọn lớp">{LOPS.map((g) => <a key={g} className={`lop-${g}`} href={`#/lop/${g}`} aria-current={g === lop ? 'page' : undefined} aria-label={`Lớp ${g}, ${DAU_LOP[g]}`}><Dau lop={g} /><span>Lớp {g}</span></a>)}</nav>
    </section>
    <section className={`muc-luc lop-${lop}`}>
      <div className="muc-luc-dau"><h2>Mục lục</h2><p>{xong ? `Em đã đạt ${xong} trên ${ds.length} bài.` : 'Mỗi bài có kiến thức cần nhớ, ví dụ mẫu và ba mức luyện tập.'} Mỗi quả đậu có ba hạt là ba mức đó, từ 8 điểm thì hạt chín vàng.</p></div>
      <div className="hai-ky">{([1, 2] as const).map((hk) => <div key={hk}>
        <h3>Học kì {hk}</h3>
        <ol>{ds.filter((t) => kyCua(lop, t) === hk).map((t) => <li key={t} value={ds.indexOf(t) + 1} data-so={ds.indexOf(t) + 1}><a href={`#/bai/${lop}/${t}`}><span>{BAI[lop][t].ten}</span><BaMuc so={so} lop={lop} t={t} /></a></li>)}</ol>
        <details><summary>Ứng với phần nào trong sách?</summary><p>{CHUONG[lop][hk - 1].join('; ')}.</p><a href={sachGiaoKhoa(lop, hk)} target="_blank" rel="noopener noreferrer">Mở sách Toán {lop} tập {hk} (Kết nối tri thức) ↗</a></details>
      </div>)}</div>
    </section>
    <section className="dau-tri"><div>
      <h2>Đấu Trí</h2><p>Chạy đua, trả lời đúng để hạ quái. Mỗi con quái cho hạt đậu, đem về vườn đổi đồ cho bạn Đậu.</p><a className="button" href="/dau-tri">Vào sân đấu</a>
      <img src="/dau-tri/anh/h4_2_dung.webp" alt="" loading="lazy" /><img src="/dau-tri/anh/q_ronglua.webp" alt="" loading="lazy" />
    </div></section>
  </>;
}
