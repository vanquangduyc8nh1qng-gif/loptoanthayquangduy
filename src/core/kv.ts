type Result = { ok: true } | { ok: false; error: string };
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

/**
 * Một kho dữ liệu riêng (một khóa lưu trữ). Mỗi loại dữ liệu có kho riêng:
 * chương trình học, ngân hàng câu hỏi, lịch sử chơi, thiết lập.
 * Chỉ đổi dữ liệu khi đã lưu thành công; dữ liệu hỏng được giữ lại ở một khóa khác.
 */
export function createKV<T>(key: string, initial: () => T, migrate: (raw: unknown) => T, storage: Storage | null) {
  const listeners = new Set<() => void>();
  let note = '';
  const read = (): T | null => {
    let raw: string | null = null;
    try { raw = storage?.getItem(key) ?? null; if (raw === null) return null; return migrate(JSON.parse(raw)); }
    catch {
      try { if (raw) storage?.setItem(`${key}.hong.${Date.now()}`, raw); } catch { /* bỏ qua */ }
      note = 'Dữ liệu đã lưu bị hỏng nên không đọc được; bản gốc được giữ lại trong trình duyệt.';
      return null;
    }
  };
  let value: T = read() ?? initial();
  const emit = () => listeners.forEach((l) => l());
  return {
    key, persistent: storage !== null,
    get: () => value,
    note: () => note,
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
    set(next: T): Result {
      if (next === value) return { ok: true };
      try { storage?.setItem(key, JSON.stringify(next)); }
      catch (e) { return { ok: false, error: `Không lưu được vào trình duyệt (${e instanceof Error ? e.message : 'lỗi không rõ'}). Dữ liệu chưa bị thay đổi.` }; }
      value = next; emit(); return { ok: true };
    },
    /** Nạp lại từ nơi lưu (sau khi khôi phục hoặc khi thẻ khác đã đổi dữ liệu). */
    reload() { const v = read(); value = v ?? initial(); emit(); },
    bytes(): number { try { return (storage?.getItem(key) ?? '').length * 2; } catch { return 0; } },
  };
}
export type KV<T> = ReturnType<typeof createKV<T>>;
