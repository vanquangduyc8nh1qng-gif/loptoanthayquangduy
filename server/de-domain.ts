import { chuanDe, docDe, type BoDe } from '../src/chung/docDe.js';

/** Kho đề Đấu Trí của giáo viên: một tệp JSON nhỏ, học sinh chỉ đọc, giáo viên đã đăng nhập mới ghi được. */
export interface DeDaDang { id: string; lop: number; luc: string; txt: string; de: BoDe }
export interface KhoDe { schema: 1; ds: DeDaDang[] }
export const DE_TOI_DA = 40, CHU_TOI_DA = 200_000, KHO_TOI_DA = 3_000_000;
export const khoRong = (): KhoDe => ({ schema: 1, ds: [] });
/** Học sinh nhận đề đã xử lý, không nhận bản gõ gốc. */
export const congKhai = (k: KhoDe) => ({ ds: k.ds.map(({ id, lop, luc, de }) => ({ id, lop, luc, de })) });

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
  const moi: DeDaDang = { id: cu?.id ?? idMoi, lop, luc, txt: v.txt, de };
  const ds = cu ? kho.ds.map((d) => (d.id === cu.id ? moi : d)) : [moi, ...kho.ds];
  if (ds.length > DE_TOI_DA) return loi(400, `Đã có ${DE_TOI_DA} đề. Hãy xóa bớt đề cũ trước.`);
  const ket: KhoDe = { schema: 1, ds };
  if (new TextEncoder().encode(JSON.stringify(ket)).length > KHO_TOI_DA) return loi(413, 'Kho đề đã đầy. Hãy xóa bớt đề cũ trước.');
  return { status: 200, kho: ket, id: moi.id };
}
export function xoaDe(kho: KhoDe, id: unknown): KetQua {
  if (!kho.ds.some((d) => d.id === id)) return loi(404, 'Không còn đề này, có thể đã xóa ở máy khác.');
  return { status: 200, kho: { schema: 1, ds: kho.ds.filter((d) => d.id !== id) }, id: String(id) };
}
export { banDe, cham } from '../src/chung/cham';
