/** Danh sách tài khoản học sinh: một tệp JSON trong kho riêng, chỉ máy chủ đọc được. Mật khẩu chỉ lưu bản băm. */
export interface HocSinh { id: string; tk: string; ten: string; lop: number; muoi: string; bam: string; khoa: boolean; v: number; tao: string }
export interface KhoHs { schema: 1; ds: HocSinh[] }
export type HsXem = Pick<HocSinh, 'id' | 'tk' | 'ten' | 'lop' | 'khoa' | 'tao'>;
export const HS_TOI_DA = 600, MOI_LAN = 60;
export const khoHsRong = (): KhoHs => ({ schema: 1, ds: [] });
/** Bản cho giáo viên xem: không có mật khẩu, kể cả bản băm. */
export const xemHs = (k: KhoHs): HsXem[] => k.ds.map(({ id, tk, ten, lop, khoa, tao }) => ({ id, tk, ten, lop, khoa, tao }));

export const chuanTen = (s: string) => s.normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, ' ').replace(/\s+/g, ' ').trim();
export const khongDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9 ]/g, '');
/** Tên đăng nhập: hai chữ cuối của họ tên, trùng thì thêm số. "Nguyễn Văn An" -> vanan, vanan2 */
export function taoTk(ten: string, daCo: Set<string>): string {
  const goc = khongDau(ten).split(' ').filter(Boolean).slice(-2).join('').slice(0, 20) || 'hocsinh';
  let tk = goc; for (let i = 2; daCo.has(tk); i++) tk = goc + i;
  daCo.add(tk); return tk;
}
/** Các tên trong danh sách dán vào: mỗi dòng một bạn, bỏ số thứ tự đầu dòng. */
export const tachTen = (s: string) => s.split(/\r?\n/).map((d) => chuanTen(d.replace(/^\s*\d+\s*[.)\-\t:]?\s*/, ''))).filter(Boolean);

type Loi = { status: 400 | 404; error: string };
const loi = (status: 400 | 404, error: string): Loi => ({ status, error });
export interface Moi { ten: string; lop: number }
/** Kiểm danh sách trước khi tạo; bạn đã có tài khoản cùng lớp thì bỏ qua để bấm hai lần không thành hai tài khoản. */
export function locMoi(k: KhoHs, x: { lop?: unknown; ten?: unknown }): { status: 200; moi: Moi[]; boQua: string[] } | Loi {
  const lop = Number(x.lop); if (!Number.isInteger(lop) || lop < 3 || lop > 9) return loi(400, 'Hãy chọn lớp từ 3 đến 9.');
  if (!Array.isArray(x.ten) || x.ten.some((t) => typeof t !== 'string')) return loi(400, 'Danh sách tên không hợp lệ.');
  const ten = (x.ten as string[]).map(chuanTen).filter(Boolean); if (!ten.length) return loi(400, 'Chưa có tên học sinh nào.');
  if (ten.length > MOI_LAN) return loi(400, `Mỗi lần thêm tối đa ${MOI_LAN} học sinh.`); const dai = ten.find((t) => t.length > 40 || !khongDau(t).trim()); if (dai) return loi(400, `Tên "${dai.slice(0, 40)}" quá dài hoặc không có chữ.`);
  const co = new Set(k.ds.filter((h) => h.lop === lop).map((h) => h.ten.toLowerCase())), moi: Moi[] = [], boQua: string[] = [];
  for (const t of ten) { if (co.has(t.toLowerCase())) boQua.push(t); else { co.add(t.toLowerCase()); moi.push({ ten: t, lop }); } }
  return k.ds.length + moi.length > HS_TOI_DA ? loi(400, `Tối đa ${HS_TOI_DA} tài khoản. Hãy xóa bớt tài khoản cũ.`) : { status: 200, moi, boQua };
}
export function suaHs(k: KhoHs, id: unknown, doi: (h: HocSinh) => HocSinh | null): { status: 200; kho: KhoHs } | Loi {
  if (!k.ds.some((h) => h.id === id)) return loi(404, 'Không còn tài khoản này, có thể đã xóa ở máy khác.');
  return { status: 200, kho: { schema: 1, ds: k.ds.flatMap((h) => { if (h.id !== id) return [h]; const m = doi(h); return m ? [m] : []; }) } };
}
