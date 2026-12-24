import type { Session } from '../../core/session';

/** Lưu lượt chơi đang dở và các câu đã dùng trong "buổi thi đấu" (đóng thẻ trình duyệt là hết buổi). */
const memory = new Map<string, string>();
const get = (k: string) => { try { return window.sessionStorage.getItem(k); } catch { return memory.get(k) ?? null; } };
const set = (k: string, v: string) => { try { window.sessionStorage.setItem(k, v); } catch { memory.set(k, v); } };
const del = (k: string) => { try { window.sessionStorage.removeItem(k); } catch { memory.delete(k); } };
const RK = (scope: string) => `math-adventure.round.${scope}`;
const UK = (scope: string) => `math-adventure.used.${scope}`;

export const saveRound = (scope: string, s: Session) => set(RK(scope), JSON.stringify(s));
export const clearRound = (scope: string) => del(RK(scope));
/** Đọc lượt đang dở; luôn trả về ở trạng thái tạm dừng để đồng hồ không chạy khi chưa bấm tiếp tục. */
export function loadRound(scope: string): Session | null {
  try {
    const s = JSON.parse(get(RK(scope)) ?? 'null') as Session | null;
    if (!s || !Array.isArray(s.questions) || !s.questions.length || s.phase === 'done' || !(s.index >= 0 && s.index < s.questions.length)) return null;
    return { ...s, paused: s.phase === 'asking' ? true : false };
  } catch { return null; }
}
export function loadUsed(scope: string): string[] { try { const v = JSON.parse(get(UK(scope)) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
export const addUsed = (scope: string, ids: string[]) => set(UK(scope), JSON.stringify([...new Set([...loadUsed(scope), ...ids])]));
export const clearUsed = (scope: string) => del(UK(scope));
