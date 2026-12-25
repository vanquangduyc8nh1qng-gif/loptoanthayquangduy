import { useSyncExternalStore } from 'react';
import { doiDo, dongBo, docVuon, khoaVuon, lamBai, suaVuon, thuong, type Vuon } from '../chung/vuon.js';

/** Vườn đậu của em đang đăng nhập, dùng chung một chỗ lưu với trò Đấu Trí. */
let em = { id: '', lop: 0 }, v: Vuon | null = null;
const nghe = new Set<() => void>(), bao = () => { v = docVuon(em.id); nghe.forEach((f) => f()); };
export const layVuon = () => v ??= docVuon(em.id);
export const useVuon = () => useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, layVuon);
export const guiVuon = () => void dongBo(em.id).then((x) => { if (x) bao(); });
export function moVuon(e: { id: string; lop: number }) { em = e; bao(); guiVuon(); }
export const suaVuonEm = (lam: (x: Vuon) => Vuon) => { suaVuon(em.id, lam); bao(); };
/** Đổi hạt lấy đồ: hỏi số hạt mới nhất trước, để không tiêu trùng với máy khác; mất mạng thì vẫn đổi theo số trên máy này. */
let hen: ReturnType<typeof setTimeout> | undefined;
const guiDoi = () => { if (!hen) return; clearTimeout(hen); hen = undefined; void dongBo(em.id, 'gui').then((x) => { if (x) bao(); }); };
export async function doiDoEm(k: string) { const id = em.id; await dongBo(id, 'doc'); if (em.id !== id) return; suaVuonEm((x) => doiDo(x, k)); clearTimeout(hen); hen = setTimeout(guiDoi, 8000); } // đổi liền mấy món thì gửi chung một lần
/** Cộng hạt cho một lượt bài vừa chấm, mỗi lượt chỉ cộng một lần. */
export function thuongBai(x: { bat: number; lop: number; dung: number; diem: number; thay?: boolean }) {
  const { hat, het } = thuong(em.id, (y) => lamBai(y, { ...x, thap: x.lop < em.lop })); bao(); guiVuon(); return { hat, het };
}
// chơi Đấu Trí ở tab khác, hoặc quay lại bằng nút lùi: đọc lại số hạt
if (typeof addEventListener === 'function') { addEventListener('storage', (e) => { if (e.key === khoaVuon(em.id)) bao(); }); addEventListener('pagehide', guiDoi); document.addEventListener('visibilitychange', () => { if (document.hidden) guiDoi(); }); addEventListener('pageshow', (e) => { if (e.persisted) bao(); }); }
