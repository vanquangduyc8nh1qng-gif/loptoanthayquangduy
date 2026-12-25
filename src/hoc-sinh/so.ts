import { useSyncExternalStore } from 'react';
import { cham, khoaCau, vietDiem, type Cau } from '../chung/cham';
import type { Luot } from './du-lieu';
import { thuongBai } from './vuon-em';

/** Sổ của từng em, lưu trên máy đang dùng: điểm tốt nhất, các lượt đã làm, câu sai, lượt đang làm dở, bài chưa nộp được, bài vừa nộp. */
export interface LanLam { luc: string; ten: string; lop: number; kieu: Luot['kieu']; dung: number; tong: number; diem: number; bat?: number }
/** Bài làm đề của thầy đã xong nhưng máy chủ chưa nhận. */
export interface ChoNop { bat: number; ten: string; lop: number; de: string; ban: string; lan: number; tl: (string | null)[] }
/** Bài máy chủ đã nhận và chấm. sai: số thứ tự các câu sai. */
export interface BaiNop { de: string; hs: string; ten: string; lop: number; dung: number; tong: number; diem: number; sai: number[]; luc: string; ban: string; bat: number }
export interface So { lop: number; cao: Record<string, number>; ls: LanLam[]; sai: { lop: number; c: Cau }[]; do: Luot[]; gan: string; cho: ChoNop[]; nop: (BaiNop & { lan: number })[] }
const RONG: So = { lop: 0, cao: {}, ls: [], sai: [], do: [], gan: '', cho: [], nop: [] };
let khoa = 'lop-toan:so:khach', so: So = RONG, day = false; // day: bộ nhớ máy đã đầy, sổ mới nhất chỉ còn trong trang này
 const nghe = new Set<() => void>();

const vat = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const chu = (x: unknown): x is string => typeof x === 'string', soTl = (x: unknown) => Array.isArray(x) && x.every((v) => v === null || chu(v)), laLop = (x: unknown) => Number.isInteger(x) && (x as number) >= 3 && (x as number) <= 9;
const laCau = (c: unknown): c is Cau => vat(c) && chu(c.q) && chu(c.a) && (c.sol === undefined || chu(c.sol)) && (c.unit === undefined || chu(c.unit)) && (c.type === 'fill' || (c.type === 'pick' && Array.isArray(c.opts) && c.opts.every(chu)));
const laLuot = (d: unknown): d is Luot => vat(d) && Array.isArray(d.cau) && d.cau.length > 0 && d.cau.every(laCau) && soTl(d.tl) && (d.tl as unknown[]).length === d.cau.length && typeof d.bat === 'number' && laLop(d.lop) && chu(d.ten) && chu(d.ve) && ['luyen', 'thi', 'sua', 'thay'].includes(d.kieu as string) && [d.khoa, d.de, d.ban].every((v) => v === undefined || chu(v));
/** Sổ có thể hỏng hoặc do bản cũ ghi: phần nào đọc được thì giữ, phần hỏng thì bỏ. */
export function chuanSo(x: unknown): So {
  if (!vat(x)) return RONG; const ds = (k: string) => (Array.isArray(x[k]) ? x[k] as unknown[] : []);
  return {
    lop: laLop(x.lop) ? x.lop as number : 0, gan: typeof x.gan === 'string' ? x.gan : '',
    cao: vat(x.cao) ? Object.fromEntries(Object.entries(x.cao).filter(([, v]) => Number.isFinite(v))) as Record<string, number> : {},
    ls: ds('ls').filter((y): y is LanLam => vat(y) && typeof y.luc === 'string' && chu(y.ten) && [y.diem, y.dung, y.tong].every(Number.isFinite)),
    sai: ds('sai').filter((y): y is So['sai'][number] => vat(y) && laLop(y.lop) && laCau(y.c)),
    do: ds('do').filter(laLuot),
    cho: ds('cho').filter((y): y is ChoNop => vat(y) && chu(y.de) && chu(y.ban) && chu(y.ten) && laLop(y.lop) && Number.isSafeInteger(y.bat) && Number.isSafeInteger(y.lan) && soTl(y.tl)),
    nop: ds('nop').filter((y): y is So['nop'][number] => vat(y) && [y.de, y.ban, y.luc].every(chu) && [y.dung, y.tong, y.diem, y.lan].every(Number.isFinite) && Array.isArray(y.sai) && y.sai.every(Number.isFinite)),
  };
}
const docMay = () => { try { const t = localStorage.getItem(khoa); return t ? chuanSo(JSON.parse(t)) : null; } catch { return null; } };
export function moSo(id: string) { khoa = `lop-toan:so:${id || 'khach'}`; so = docMay() ?? RONG; day = false; }
export const laySo = () => so;
/** Đọc lại sổ trên máy rồi mới sửa, để hai tab cùng mở không đè mất phần của nhau. */
export function ghiSo(x: Partial<So> | ((s: So) => Partial<So>)) {
  const s = day ? so : docMay() ?? so; so = { ...s, ...(typeof x === 'function' ? x(s) : x) };
  const luu = () => { try { localStorage.setItem(khoa, JSON.stringify(so)); return true; } catch { return false; } };
  day = !luu(); if (day) { so = { ...so, ls: so.ls.slice(0, 40), sai: so.sai.slice(0, 20) }; day = !luu(); } // hết chỗ thì bỏ bớt lịch sử cũ, không bỏ bài chờ nộp
  nghe.forEach((f) => f());
}
if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === khoa && !day) { so = docMay() ?? RONG; nghe.forEach((f) => f()); } });
export const useSo = () => useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, laySo);

/** Mỗi tab nhớ riêng lượt mình đang mở, tải lại trang vẫn về đúng lượt đó. */
let tab = 0; const TAB = 'lop-toan:luot';
const docTab = () => { try { tab = Number(sessionStorage.getItem(TAB)) || tab; } catch { /* chỉ nhớ trong trang */ } return tab; };
const NGAY = 86400000, cua = (l: Luot) => l.de ?? l.khoa ?? l.kieu, coLam = (l: Luot) => l.tl.some((x) => x !== null);
const conHan = (l: Luot) => Date.now() - l.bat < (l.kieu === 'thay' ? 7 * NGAY : NGAY);
/** Lượt làm dở của cùng bài, cùng bản đề. Lượt chưa trả lời câu nào thì không tính. */
export const luotDo = (l: Luot) => so.do.find((x) => cua(x) === cua(l) && x.ban === l.ban && x.lan === l.lan && !!x.on === !!l.on && coLam(x) && conHan(x));
export const cacLuotDo = (s: So) => s.do.filter((l) => coLam(l) && conHan(l));
/** bo: lượt làm dở mà em chọn bỏ. Lượt khác thì giữ, vì có thể đang mở ở tab khác; chỉ dọn lượt quá hạn và lượt chưa làm câu nào đã cũ. */
export function moLuot(l: Luot, bo?: Luot) {
  tab = l.bat; try { sessionStorage.setItem(TAB, String(tab)); } catch { /* chỉ nhớ trong trang */ }
  ghiSo((s) => { const con = s.do.filter((x) => x.bat !== l.bat && x.bat !== bo?.bat && conHan(x)), trong = con.filter((x) => !coLam(x)).slice(0, 4), lam = con.filter(coLam).slice(0, 15); return { do: [l, ...con.filter((x) => trong.includes(x) || lam.includes(x))] }; });
}
/** Lượt mà tab này phải hiện. dang: lượt đang hiện, giữ lại để xem kết quả sau khi chấm. */
export const luotHien = (dang: Luot | null) => { const t = docTab(); return so.do.find((x) => x.bat === t) ?? (dang?.bat === t ? dang : null); };
/** Chỉ ghi câu vừa trả lời: hai tab cùng làm một lượt thì đáp án của cả hai đều còn. */
export const ghiDapAn = (l: Luot, i: number, v: string | null) => ghiSo((s) => ({ do: s.do.map((d) => (d.bat === l.bat ? { ...d, tl: d.tl.map((x, k) => (k === i ? v : x)) } : d)) }));

/** Nộp đề kiểm tra: trình duyệt không có đáp án nên chỉ cất bài lại chờ máy chủ chấm. */
export const catBai = (l: Luot, nop: boolean) => ghiSo((s) => ({ do: s.do.filter((d) => d.bat !== l.bat), cho: nop && l.de && l.ban && !s.cho.some((c) => c.bat === l.bat) ? [...s.cho, { bat: l.bat, ten: l.ten, lop: l.lop, de: l.de, ban: l.ban, lan: l.lan ?? 0, tl: l.tl }] : s.cho }));
/** Chấm xong thì ghi điểm, thêm câu sai vào sổ sửa lỗi, bỏ câu đã sửa đúng. */
export function ghiKetQua(l: Luot) {
  const k = cham(l.cau, l.tl), sai = new Set(k.sai), q = new Set(l.cau.map(khoaCau));
  const them = l.cau.filter((_, i) => sai.has(i + 1)).map((c) => ({ lop: l.lop, c }));
  ghiSo((s) => {
    const con = s.do.filter((d) => d.bat !== l.bat); if (s.ls.some((x) => x.bat === l.bat)) return { do: con }; // tab khác đã chấm lượt này rồi
    return {
      do: con, sai: [...them, ...s.sai.filter((x) => !q.has(khoaCau(x.c)))].slice(0, 100),
      ls: [{ luc: new Date().toISOString(), ten: l.ten, lop: l.lop, kieu: l.kieu, dung: k.dung, tong: k.tong, diem: k.diem, bat: l.bat }, ...s.ls].slice(0, 200),
      cao: l.khoa ? { ...s.cao, [l.khoa]: Math.max(s.cao[l.khoa] ?? 0, k.diem) } : s.cao,
    };
  });
  return { ...k, ...thuongBai({ bat: l.bat, lop: l.lop, dung: k.dung, diem: k.diem }) };
}
/** Gửi một bài đang chờ. Máy chủ nhận hoặc trả lời dứt khoát thì bỏ khỏi danh sách chờ; mất mạng, hết phiên thì vẫn giữ. */
export interface KqNop { ok: boolean; con: boolean; text: string; bai?: BaiNop; moi?: boolean; hat?: number }
export async function nopBai(c: ChoNop, hs: string): Promise<KqNop> {
  const giu = day ? ' Đừng đóng trang này.' : ' Bài làm vẫn giữ trên máy này.', bo = () => ghiSo((s) => ({ cho: s.cho.filter((x) => x.bat !== c.bat) }));
  try {
    const r = await fetch('/api/nop', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hs, bat: c.bat, de: c.de, ban: c.ban, lan: c.lan, tl: c.tl }) }), x = await r.json().catch(() => ({})) as { moi?: boolean; bai?: BaiNop; error?: string };
    if (r.ok && x.bai) {
      const b = x.bai; ghiSo((s) => ({
        cho: s.cho.filter((y) => y.bat !== c.bat), nop: [{ ...b, lan: c.lan }, ...s.nop.filter((y) => y.de !== b.de)].slice(0, 40),
        ls: s.ls.some((y) => y.bat === b.bat) ? s.ls : [{ luc: b.luc, ten: c.ten, lop: c.lop, kieu: 'thay' as const, dung: b.dung, tong: b.tong, diem: b.diem, bat: b.bat }, ...s.ls].slice(0, 200),
      }));
      return { ok: true, con: false, bai: b, moi: !!x.moi, hat: x.moi ? thuongBai({ bat: b.bat, lop: c.lop, dung: b.dung, diem: b.diem, thay: true }).hat : 0, text: x.moi ? 'Đã nộp bài cho thầy.' : `Em đã nộp đề này trước đó, thầy tính bài nộp lần đầu (${vietDiem(b.diem)} điểm).` };
    }
    const dut = r.status === 400 || r.status === 404 || r.status === 410; if (dut) bo();
    return { ok: false, con: !dut, text: `${x.error ?? 'Chưa nộp được bài.'}${dut ? '' : giu}` };
  } catch { return { ok: false, con: true, text: `Mất mạng nên chưa nộp được bài.${giu} Có mạng thì bấm nộp lại.` }; }
}
