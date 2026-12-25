import { useState } from 'react';
import { Ve } from '../chung/dau';
import { canhVuon, dau } from '../chung/hat-dau.js';
import { BAC, HAN_CHOI, HAN_NGAY, MON, QUAI, bacCay, daHa, homNay, macDo, noHat, tongHat, viHat } from '../chung/vuon.js';
import { doiDoEm, suaVuonEm, useVuon } from './vuon-em';

export const HatDau = () => <svg className="hat-nho" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3C18 3 21 7 21 12C21 18 17 21 12 21C6 21 3 18 3 15C3 12 6 12 6 9C6 5 9 3 13 3Z" fill="#8ccb3f" stroke="#2f6b1c" strokeWidth="2" /><path d="M10 8Q11 6 14 6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>;
const Vach = ({ ten, co, tren }: { ten: string; co: number; tren: number }) => <div className="vach"><span>{ten}</span><b>{co}/{tren}</b><progress value={Math.min(co, tren)} max={tren} aria-label={ten} /></div>;

/** Vườn đậu: hạt kiếm được từ Đấu Trí và từ bài học, cây lớn dần, tủ đồ và sổ săn quái. */
export function TrangVuon({ lop }: { lop: number }) {
  const [dangDoi, datDoi] = useState(''), v = useVuon(), no = noHat(v), tong = tongHat(v), vi = viHat(v), bac = bacCay(tong), sau = BAC[bac + 1], nay = v.ngay === homNay(), choi = nay ? v.choi : 0, ngay = choi + (nay ? v.hoc : 0), gap = QUAI.filter(([k]) => daHa(v, k)).length;
  return <section className={`vuon lop-${lop}`}>
    <header className="vuon-canh">
      <div>
        <h1 tabIndex={-1}>Vườn đậu</h1>
        <p className="vi-hat"><HatDau /><b>{vi}</b> hạt đậu</p>
        {no > 0 && <p>Em đã đổi đồ trên hai máy nên tiêu quá {no} hạt. Hạt kiếm tiếp sẽ bù vào.</p>}
        <p>Cây của em: <b>{BAC[bac][1]}</b>. {sau ? `Kiếm thêm ${sau[0] - tong} hạt nữa là tới bậc “${sau[1]}”.` : 'Cây đã lớn hết cỡ.'}</p>
        {sau && <progress value={tong - BAC[bac][0]} max={sau[0] - BAC[bac][0]} aria-label="Cây lớn tới bậc sau" />}
        <div className="nut-lam"><a className="button" href="/dau-tri">Đi săn quái</a><a className="nut-vien" href="#/">Làm bài</a></div>
      </div>
      <Ve s={canhVuon(bac, lop, v.mac)} />
    </header>
    <section className="to-giay kiem-hat">
      <div><h2>Hạt hôm nay</h2><Vach ten="Từ Đấu Trí" co={choi} tren={HAN_CHOI} /><Vach ten="Tất cả" co={ngay} tren={HAN_NGAY} /></div>
      <div><h2>Kiếm hạt thế nào?</h2><ul>
        <li>Hạ một con quái được 2 đến 8 hạt, đua với bot càng giỏi càng được thêm. Con nào lần đầu hạ được thì thưởng thêm 5 hạt.</li>
        <li>Làm đúng một câu được 1 hạt, bài từ 8 điểm thưởng thêm 5 hạt. Đề thầy giao được gấp đôi.</li>
        <li>Chơi hoặc làm bài của lớp dưới thì được một nửa.</li>
      </ul></div>
    </section>
    <section className="to-giay"><h2>Tủ đồ của bạn Đậu</h2><p>Đổi hạt lấy đồ. Đổi đồ thì cây trong vườn vẫn giữ nguyên.</p>
      <ul className="tu-do">{MON.map(([k, ten, gia, cho]) => { const co = v.do.includes(k), dang = v.mac[cho] === k; return <li key={k} className={dang ? 'dang' : ''}>
        <Ve s={dau('chao', lop, { [cho]: k })} /><b>{ten}</b>
        {co ? <button type="button" className="small" aria-pressed={dang} aria-label={`${dang ? 'Cởi' : 'Mặc'} ${ten}`} onClick={() => suaVuonEm((x) => macDo(x, k))}>{dang ? 'Cởi ra' : 'Mặc vào'}</button>
          : <button type="button" className="small" disabled={vi < gia || !!dangDoi} aria-label={`Đổi ${gia} hạt lấy ${ten}`} onClick={() => { datDoi(k); void doiDoEm(k).finally(() => datDoi('')); }}>{dangDoi === k ? 'Đang đổi' : <><HatDau />{gia}</>}</button>}
      </li>; })}</ul>
    </section>
    <section className="to-giay"><h2>Sổ săn quái</h2><p>{gap === QUAI.length ? 'Em đã hạ đủ cả 20 con. Giỏi quá!' : `Em đã hạ ${gap} trên ${QUAI.length} con. Mỗi vùng đất trong Đấu Trí có quái khác nhau.`}</p>
      <ul className="so-quai">{QUAI.map(([k, ten, he]) => { const n = daHa(v, k); return <li key={k} className={n ? 'co' : ''}><img src={`/dau-tri/anh/b_${k}.webp`} alt="" width="342" height="330" loading="lazy" /><b>{n ? ten : 'Chưa gặp'}</b><small>{n ? `Hệ ${he}, đã hạ ${n} lần` : `Hệ ${he}`}</small></li>; })}</ul>
    </section>
  </section>;
}
