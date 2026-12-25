import { Toan } from '../chung/toan';
import { Dau, DauTrang } from '../chung/dau';
import { khoaCau, vietDiem } from '../chung/cham';
import { luotSua } from './du-lieu';
import { batDau } from './trang-bai';
import { ghiSo, useSo } from './so';

export function TrangSoDiem({ lop }: { lop: number }) {
  const so = useSo(), tb = so.ls.length ? Math.round(so.ls.reduce((n, x) => n + x.diem, 0) / so.ls.length * 10) / 10 : 0;
  return <section className={`so-diem lop-${lop}`}>
    <DauTrang ten="Sổ điểm" the={so.ls.length ? 'vui' : 'chao'} lop={lop} />
    {!so.ls.length ? <section className="to-giay trong"><Dau the="ngu" lop={lop} /><p>Trang này còn trắng. Làm xong một bài luyện tập, điểm của em sẽ được ghi vào đây.</p><a className="button" href="#/">Chọn bài để làm</a></section> : <>
      <section className="to-giay sua-loi"><h2>Sửa lỗi sai</h2>
        {!so.sai.length ? <p>Không còn câu nào phải sửa.</p> : <><p>Có {so.sai.length} câu em từng làm sai. Làm đúng thì câu đó tự ra khỏi danh sách.</p>
          <button type="button" className="button" onClick={() => batDau(luotSua(so.sai.slice(0, 10).map((x) => x.c), so.sai[0].lop))}>Làm lại {Math.min(10, so.sai.length)} câu</button>
          <details><summary>Xem các câu sai</summary><ol>{so.sai.map((x) => <li key={khoaCau(x.c)}><Toan s={x.c.q} /></li>)}</ol></details></>}
      </section>
      <section className="to-giay"><h2>Các bài đã làm</h2><p>{so.ls.length} lượt, điểm trung bình {vietDiem(tb)}.</p>
        <div className="bang"><table><thead><tr><th>Ngày</th><th>Bài</th><th>Đúng</th><th>Điểm</th></tr></thead><tbody>{so.ls.slice(0, 50).map((x) => <tr key={x.luc + x.ten}><td>{new Date(x.luc).toLocaleDateString('vi-VN')}</td><td>{x.ten}<small> Lớp {x.lop}</small></td><td>{x.dung}/{x.tong}</td><td className={x.diem >= 5 ? '' : 'thap'}>{vietDiem(x.diem)}</td></tr>)}</tbody></table></div>
        <p className="meta">Sổ này lưu trên máy em đang dùng. Riêng đề thầy giao thì điểm được nộp cho thầy.</p>
        <button type="button" className="small" onClick={() => { if (confirm('Xóa hết điểm và câu sai lưu trên máy này?')) ghiSo({ ls: [], sai: [], cao: {}, gan: '' }); }}>Xóa sổ trên máy này</button>
      </section></>}
  </section>;
}
