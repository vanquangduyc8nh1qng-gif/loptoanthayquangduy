import { effective, emptyState, migrate, type BankState } from './bankStore';
import type { Question } from './types';

export const BANK_KEY = 'math-adventure.bank.v1';
const PREV_KEY = 'math-adventure.bank.prev';
type Result = { ok: true } | { ok: false; error: string };
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

/** Kho dữ liệu: giữ phần giáo viên thay đổi trong trình duyệt, báo lỗi rõ khi không lưu được. */
export function createStore(builtin: Question[], storage: Storage | null) {
  const listeners = new Set<() => void>();
  let loadNote = '';
  const read = (key: string): BankState | null => {
    try {
      const raw = storage?.getItem(key);
      return raw ? migrate(JSON.parse(raw)) : null;
    } catch {
      // Dữ liệu hỏng: giữ nguyên bản gốc ở một khóa khác để không mất.
      try { const raw = storage?.getItem(key); if (raw) storage?.setItem(`${key}.hong.${Date.now()}`, raw); } catch { /* bỏ qua */ }
      loadNote = 'Dữ liệu đã lưu bị hỏng nên không đọc được; bản gốc được giữ lại trong trình duyệt.';
      return null;
    }
  };
  let state = read(BANK_KEY) ?? emptyState();
  let prev = read(PREV_KEY);
  let cache: { state: BankState; list: Question[] } | null = null;
  const emit = () => listeners.forEach((l) => l());
  const persist = (next: BankState, before: BankState): Result => {
    try {
      storage?.setItem(PREV_KEY, JSON.stringify(before));
      storage?.setItem(BANK_KEY, JSON.stringify(next));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: `Không lưu được vào trình duyệt (${e instanceof Error ? e.message : 'lỗi không rõ'}). Dữ liệu chưa bị thay đổi. Hãy xuất ngân hàng ra tệp để sao lưu và giải phóng dung lượng.` };
    }
  };
  return {
    persistent: storage !== null,
    getState: () => state,
    getQuestions(): Question[] {
      if (!cache || cache.state !== state) cache = { state, list: effective(builtin, state) };
      return cache.list;
    },
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
    loadNote: () => loadNote,
    canUndo: () => prev !== null,
    /** Sau khi khôi phục từ bản sao lưu, bỏ khả năng hoàn tác để không lẫn dữ liệu cũ. */
    clearUndo() { prev = null; try { storage?.setItem(PREV_KEY, ''); } catch { /* bỏ qua */ } },
    /** Replace the current cloud snapshot without changing the undo checkpoint. */
    replaceState(next: BankState): Result {
      try { storage?.setItem(BANK_KEY, JSON.stringify(next)); }
      catch (e) { return { ok: false, error: `Không lưu được bản đồng bộ (${e instanceof Error ? e.message : 'lỗi bộ nhớ'}).` }; }
      state = next; cache = null; emit(); return { ok: true };
    },
    /** Áp dụng một thay đổi; chỉ cập nhật khi đã lưu thành công. */
    update(fn: (s: BankState) => BankState): Result {
      const next = fn(state);
      if (next === state) return { ok: true };
      const r = persist(next, state);
      if (r.ok) { prev = state; state = next; emit(); }
      return r;
    },
    undo(): Result {
      if (!prev) return { ok: false, error: 'Không có thao tác nào để hoàn tác.' };
      const target = prev;
      try { storage?.setItem(BANK_KEY, JSON.stringify(target)); storage?.setItem(PREV_KEY, JSON.stringify(state)); }
      catch (e) { return { ok: false, error: `Không hoàn tác được (${e instanceof Error ? e.message : 'lỗi không rõ'}).` }; }
      const cur = state; state = target; prev = cur; emit();
      return { ok: true };
    },
    /** Đồng bộ khi tab khác đã đổi dữ liệu. */
    reload() { const s = read(BANK_KEY); if (s) { state = s; prev = read(PREV_KEY); emit(); } },
  };
}
export type BankStore = ReturnType<typeof createStore>;
