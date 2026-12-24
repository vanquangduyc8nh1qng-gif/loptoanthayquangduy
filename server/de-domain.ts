import { chuanDe, docDe, type BoDe, type CauDe } from '../src/chung/docDe.js';
import { giongDe } from '../src/chung/cham';

/**
 * Kho đề của thầy: một tệp JSON nhỏ, học sinh chỉ đọc, giáo viên đã đăng nhập mới ghi được.
 * mo = false: đề kiểm tra, đáp án không rời máy chủ. mo = true: đã công bố đáp án, em làm để luyện và chơi trong Đấu Trí, không nộp lấy điểm nữa.
 * ban: mã ngẫu nhiên của bản đề, đổi khi câu hỏi hay đáp án đổi. Không suy ra từ đáp án, để không ai thử từng đáp án mà dò ngược được.
 */
export interface DeDaDang { id: string; lop: number; luc: string; mo: boolean; ban: string; txt: string; de: BoDe }
export interface KhoDe { schema: 1; ds: DeDaDang[] }
export const DE_TOI_DA = 40, CHU_TOI_DA = 200_000, KHO_TOI_DA = 3_000_000;
export const khoRong = (): KhoDe => ({ schema: 1, ds: [] });
/** Cho trò Đấu Trí: trò tự chấm trên máy em nên chỉ nhận đề đã công bố đáp án. */
export const congKhai = (k: KhoDe) => ({ ds: k.ds.filter((d) => d.mo === true).map(({ id, lop, luc, de }) => ({ id, lop, luc, de })) });
/** Cho trang Kiểm tra. Đề chưa công bố thì bỏ đáp án và lời giải; chỉ chép đúng những phần được phép gửi. */
const giau = ({ type, q, opts, unit }: CauDe) => ({ type, q, a: '', opts, unit, sol: '' });
export const deChoEm = (k: KhoDe) => ({ ds: k.ds.map(({ id, lop, luc, mo, ban, de }) => ({ id, lop, luc, mo: mo === true, ban, de: { ten: de.ten, cau: mo === true ? de.cau : de.cau.map(giau) } })) });

type KetQua = { status: 200; kho: KhoDe; id: string } | { status: 400 | 404 | 409 | 413; error: string };
const loi = (status: 400 | 404 | 409 | 413, error: string): KetQua => ({ status, error });

/** Lưu đề mới hoặc ghi đè đề cũ (có id). Máy chủ tự đọc lại bản gõ, không tin đáp án trình duyệt gửi lên. */
export function luuDe(kho: KhoDe, x: unknown, luc: string, idMoi: string): KetQua {
  const v = (x ?? {}) as Record<string, unknown>;
  const lop = Number(v.lop);
  if (!Number.isInteger(lop) || lop < 3 || lop > 9) return loi(400, 'Hãy chọn lớp từ 3 đến 9.');
  if (typeof v.txt !== 'string' || !v.txt.trim()) return loi(400, 'Bộ đề đang trống.');
  if (v.txt.length > CHU_TOI_DA) return loi(413, 'Bộ đề quá dài. Hãy tách thành nhiều đề nhỏ.');
  const r = docDe(v.txt);
  const de = chuanDe({ ten: r.ten, cau: r.cau, tron: v.tron ? 1 : 0, giay: Number(v.giay) });
  if (!de) return loi(400, r.loi[0] ?? 'Chưa đọc được câu nào trong bộ đề.');
  const cu = typeof v.id === 'string' && v.id ? kho.ds.find((d) => d.id === v.id) : undefined;
  if (v.id && !cu) return loi(404, 'Đề này đã bị xóa ở máy khác. Hãy đăng lại như đề mới.');
  // v.goc là giờ đăng của bản mà giáo viên mở ra sửa: khác bản đang có tức là máy khác vừa lưu, không được đè lên
  if (cu && v.goc !== cu.luc) return loi(409, 'Đề này vừa được sửa ở máy khác nên chưa lưu đè.');
  if (cu?.mo && v.mo === false && v.moLai !== true) return loi(409, 'Đề này đã công bố đáp án ở nơi khác nên chưa lưu.'); // tab mở từ trước không được lặng lẽ khóa lại đề
  const mo = typeof v.mo === 'boolean' ? v.mo : cu ? cu.mo === true : true; // đăng ngay trong Đấu Trí thì không gửi mo: đề để chơi
  const moi: DeDaDang = { id: cu?.id ?? idMoi, lop, luc, mo, ban: cu?.ban && giongDe(cu.de.cau, de.cau) ? cu.ban : idMoi, txt: v.txt, de };
  const ds = cu ? kho.ds.map((d) => (d.id === cu.id ? moi : d)) : [moi, ...kho.ds];
  if (ds.length > DE_TOI_DA) return loi(400, `Đã có ${DE_TOI_DA} đề. Hãy xóa bớt đề cũ trước.`);
  const ket: KhoDe = { schema: 1, ds };
  if (new TextEncoder().encode(JSON.stringify(ket)).length > KHO_TOI_DA) return loi(413, 'Kho đề đã đầy. Hãy xóa bớt đề cũ trước.');
  return { status: 200, kho: ket, id: moi.id };
}
/** Công bố đáp án: từ lúc này em xem được đáp án và chơi được trong Đấu Trí, không nộp lấy điểm nữa. */
export function congBo(kho: KhoDe, id: unknown, goc: unknown): KetQua {
  const d = kho.ds.find((y) => y.id === id); if (!d) return loi(404, 'Không còn đề này, có thể đã xóa ở máy khác.');
  if (d.luc !== goc) return loi(409, 'Đề này vừa được sửa ở nơi khác nên chưa công bố. Xem lại đề mới rồi bấm lại.'); // không công bố nhầm bản thầy chưa nhìn thấy
  return { status: 200, kho: { schema: 1, ds: kho.ds.map((d) => (d.id === id ? { ...d, mo: true } : d)) }, id: String(id) };
}
export function xoaDe(kho: KhoDe, id: unknown): KetQua {
  if (!kho.ds.some((d) => d.id === id)) return loi(404, 'Không còn đề này, có thể đã xóa ở máy khác.');
  return { status: 200, kho: { schema: 1, ds: kho.ds.filter((d) => d.id !== id) }, id: String(id) };
}
export { cham } from '../src/chung/cham';
