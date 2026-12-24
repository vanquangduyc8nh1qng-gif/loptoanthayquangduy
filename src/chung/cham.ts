/** Chấm bài, dùng chung cho trình duyệt và máy chủ. */
export interface Cau { type: 'pick' | 'fill'; q: string; a: string; opts?: string[]; unit?: string; sol?: string }
/** Đưa một số viết tay về một dạng duy nhất: "+07,50" thành "7.5". Không phải số thì trả ''. So chữ với chữ nên không bị làm tròn. */
const so = (s: string) => {
  const m = s.replace(/\s/g, '').replace('−', '-').replace(',', '.').match(/^([-+]?)(\d*)(?:\.(\d*))?$/); if (!m || !(m[2] || m[3])) return '';
  const n = m[2].replace(/^0+(?=\d)/, '') || '0', le = (m[3] ?? '').replace(/0+$/, ''), x = le ? `${n}.${le}` : n; return m[1] === '-' && x !== '0' ? `-${x}` : x;
};
/** Em gõ 1.000 có thể là một nghìn, cũng có thể là 1,000: một trong hai cách đọc đúng là tính đúng. */
const nghin = (s: string) => /^[-−]?[1-9]\d{0,2}(\.\d{3})+$/.test(s.trim()) ? so(s.replace(/\./g, '')) : '';
export const laSo = (s: string) => so(s) !== '' || nghin(s) !== '';
export const dungCau = (c: Cau, v: string | null | undefined): boolean => v != null && v.trim() !== '' && (c.type === 'pick' ? v === c.a : laSo(v) && [so(v), nghin(v)].includes(so(c.a)));
/** Hai câu là một khi giống cả đề, đáp án và các lựa chọn (không kể thứ tự). Nhiều câu cùng hỏi "Số nào lớn nhất?". */
export const khoaCau = (c: Cau) => JSON.stringify([c.q, c.a, [...(c.opts ?? [])].sort()]);
/** Dấu nhận ra bản của một đề: đổi câu hỏi, lựa chọn hoặc đáp án thì dấu đổi; sửa tên đề hay lời giải thì không. */
export const banDe = (cau: Cau[]) => { let a = 2166136261, b = 5381; for (const x of JSON.stringify(cau.map((c) => [c.type, c.q, c.a, c.opts ?? [], c.unit ?? '']))) { const n = x.codePointAt(0)!; a = Math.imul(a ^ n, 16777619); b = Math.imul(b, 33) ^ n; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
export const thang10 = (dung: number, tong: number) => tong ? Math.round((dung / tong) * 100) / 10 : 0;
export const vietDiem = (d: number) => String(d).replace('.', ',');
/** tl: câu trả lời theo đúng thứ tự câu, bỏ trống là null. */
export function cham(cau: Cau[], tl: (string | null | undefined)[]) {
  const sai = cau.flatMap((c, i) => (dungCau(c, tl[i]) ? [] : [i + 1]));
  return { tong: cau.length, dung: cau.length - sai.length, sai, diem: thang10(cau.length - sai.length, cau.length) };
}
