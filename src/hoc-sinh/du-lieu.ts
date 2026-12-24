import { CHU_DE, HK, MAU, raCau, taoDe, type CauMay } from '../chung/mayRaDe.js';
import { khoaCau, type Cau } from '../chung/cham';
import type { CauDe } from '../chung/docDe.js';
import type { Bai } from '../noi-dung/kieu';
import { LOP3, LOP4, LOP5 } from '../noi-dung/tieu-hoc';
import { LOP6, LOP7, LOP8, LOP9 } from '../noi-dung/thcs';

export const BAI: Record<number, Bai[]> = { 3: LOP3, 4: LOP4, 5: LOP5, 6: LOP6, 7: LOP7, 8: LOP8, 9: LOP9 };
export const MUC = ['Cơ bản', 'Vận dụng', 'Nâng cao'];
/** Bài thuộc học kỳ nào: học kỳ có nhiều dạng câu hơn. */
export const kyCua = (lop: number, t: number): 1 | 2 => { const s = HK[lop][t]; return [...s].filter((c) => c === '1').length * 2 >= s.length ? 1 : 2; };
/** Các bài của một lớp theo thứ tự học: hết học kỳ 1 rồi tới học kỳ 2. */
export const thuTu = (lop: number) => CHU_DE[lop].map((_, t) => t).sort((a, b) => kyCua(lop, a) - kyCua(lop, b) || a - b);
export const sachGiaoKhoa = (lop: number, tap: 1 | 2) => `https://giaokhoaonline.com/toan-lop-${lop}-tap-${tap}-ket-noi-tri-thuc/`;

/** Một lượt làm bài. kieu: luyen (biết đúng sai ngay), thi (bấm giờ), sua (làm lại câu sai), thay (đề thầy cô giao). Đề thầy giao mà on = false thì câu không có đáp án: nộp lên máy chủ chấm. */
export interface Luot { kieu: 'luyen' | 'thi' | 'sua' | 'thay'; ten: string; lop: number; cau: Cau[]; tl: (string | null)[]; bat: number; phut?: number; khoa?: string; ve: string; de?: string; ban?: string; lan?: number; on?: boolean }
const gon = (c: CauMay): Cau => ({ type: c.type, q: c.q, a: c.a, opts: c.opts, unit: c.unit, sol: c.sol });
const moi = (l: Omit<Luot, 'tl' | 'bat'>): Luot => ({ ...l, tl: l.cau.map(() => null), bat: Date.now() });

export const luotLuyen = (lop: number, t: number, k: number): Luot => {
  const cau: Cau[] = []; let tui: number[] = [];
  for (let n = 0; cau.length < 10; n++) {
    if (!tui.length) tui = MAU(lop, t, k).map((_, j) => ({ j, x: Math.random() })).sort((a, b) => a.x - b.x).map((y) => y.j); // đi hết các dạng rồi mới lặp lại
    const c = gon(raCau(lop, t, k, false, tui.pop())); if (n > 80 || !cau.some((y) => khoaCau(y) === khoaCau(c))) cau.push(c); // dạng ít số quá thì đành cho trùng
  }
  return moi({ kieu: 'luyen', ten: `${BAI[lop][t].ten} · ${MUC[k]}`, lop, cau, khoa: `${lop}.${t}.${k}`, ve: `#/bai/${lop}/${t}` });
};
export const PHUT_THI = 30, CAU_THI = 20;
export const luotThi = (lop: number, hk: 1 | 2): Luot => {
  const ra = taoDe(undefined, hk);
  return moi({ kieu: 'thi', ten: `Đề ôn học kỳ ${hk}, Toán ${lop}`, lop, cau: Array.from({ length: CAU_THI }, (_, i) => gon(ra(lop, i < 8 ? 0 : i < 16 ? 1 : 2, true))), phut: PHUT_THI, khoa: `${lop}.hk${hk}`, ve: '#/kiem-tra' });
};
/** mo: thầy đã công bố đáp án. Chưa công bố thì a và sol của mọi câu đều trống. */
export interface DeThay { id: string; lop: number; luc: string; mo: boolean; ban: string; de: { ten: string; cau: CauDe[] } }
/** Đề đã công bố đáp án thì làm để ôn (on), không gửi cho thầy. */
export const luotThay = (d: DeThay, lan = 0): Luot => moi({ kieu: 'thay', ten: d.de.ten || 'Đề của thầy cô', lop: d.lop, cau: d.de.cau, ve: '#/kiem-tra', de: d.id, ban: d.ban, lan, on: d.mo });
export const luotSua = (cau: Cau[], lop: number): Luot => moi({ kieu: 'sua', ten: 'Sổ sửa lỗi', lop, cau, ve: '#/so-diem' });
