/**
 * Lớp lưu trữ mức thấp. Chỉ có tệp này (và persist.ts) biết IndexedDB; giao diện và trò chơi không đụng tới.
 * Cấu trúc cơ sở dữ liệu (phiên bản 1):
 *   docs: { key, value (chuỗi JSON), updatedAt }  – mỗi nhóm dữ liệu một bản ghi (ngân hàng, chương trình, lịch sử, cài đặt)
 *   meta: { key, value }                          – trạng thái hệ thống (ví dụ trạng thái chuyển dữ liệu)
 * Phiên bản sau (đồng bộ Supabase) có thể thêm kho mới trong hàm nâng cấp `upgrade` mà không mất dữ liệu cũ.
 */
export const DB_NAME = 'math-adventure';
export const DB_VERSION = 1;

export interface DocRecord { key: string; value: string; updatedAt: string }
export interface Loaded { docs: Map<string, string>; meta: Map<string, unknown> }
export interface DocStore {
  kind: 'indexeddb' | 'memory';
  loadAll(): Promise<Loaded>;
  put(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** Ghi nhiều bản ghi trong MỘT giao dịch: hoặc tất cả được ghi, hoặc không gì cả. */
  putMany(docs: [string, string][], meta?: [string, unknown][]): Promise<void>;
  getDoc(key: string): Promise<string | null>;
  setMeta(key: string, value: unknown): Promise<void>;
  close(): void;
}

/** Nâng cấp cấu trúc theo từng phiên bản. Không bao giờ xóa kho dữ liệu cũ. */
function upgrade(db: IDBDatabase, oldVersion: number) {
  if (oldVersion < 1) {
    db.createObjectStore('docs', { keyPath: 'key' });
    db.createObjectStore('meta', { keyPath: 'key' });
  }
}

const wrap = <T,>(r: IDBRequest<T>) => new Promise<T>((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const done = (tx: IDBTransaction) => new Promise<void>((res, rej) => {
  tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error ?? new Error('Giao dịch bị hủy'));
});

export function openIndexedDb(factory: IDBFactory | undefined = typeof indexedDB === 'undefined' ? undefined : indexedDB, name = DB_NAME, version = DB_VERSION, timeoutMs = 8000): Promise<DocStore> {
  return new Promise((resolve, reject) => {
    if (!factory) { reject(new Error('Trình duyệt không hỗ trợ IndexedDB.')); return; }
    let settled = false;
    const timer = setTimeout(() => { if (!settled) { settled = true; reject(new Error('Mở IndexedDB quá lâu (có thể đang bị chặn).')); } }, timeoutMs);
    let req: IDBOpenDBRequest;
    try { req = factory.open(name, version); } catch (e) { clearTimeout(timer); reject(e); return; }
    req.onupgradeneeded = (ev) => upgrade(req.result, ev.oldVersion);
    req.onblocked = () => { /* chờ thẻ khác đóng; có hết giờ ở trên */ };
    req.onerror = () => { if (!settled) { settled = true; clearTimeout(timer); reject(req.error ?? new Error('Không mở được IndexedDB.')); } };
    req.onsuccess = () => {
      if (settled) { req.result.close(); return; }
      settled = true; clearTimeout(timer);
      const db = req.result;
      db.onversionchange = () => db.close();
      const now = () => new Date().toISOString();
      resolve({
        kind: 'indexeddb',
        async loadAll() {
          const tx = db.transaction(['docs', 'meta'], 'readonly');
          const [d, m] = await Promise.all([wrap(tx.objectStore('docs').getAll()), wrap(tx.objectStore('meta').getAll())]);
          return { docs: new Map((d as DocRecord[]).map((r) => [r.key, r.value])), meta: new Map((m as { key: string; value: unknown }[]).map((r) => [r.key, r.value])) };
        },
        async put(key, value) { const tx = db.transaction('docs', 'readwrite'); tx.objectStore('docs').put({ key, value, updatedAt: now() }); await done(tx); },
        async remove(key) { const tx = db.transaction('docs', 'readwrite'); tx.objectStore('docs').delete(key); await done(tx); },
        async putMany(docs, meta = []) {
          const tx = db.transaction(['docs', 'meta'], 'readwrite');
          for (const [key, value] of docs) tx.objectStore('docs').put({ key, value, updatedAt: now() });
          for (const [key, value] of meta) tx.objectStore('meta').put({ key, value });
          await done(tx);
        },
        async getDoc(key) { const tx = db.transaction('docs', 'readonly'); const r = (await wrap(tx.objectStore('docs').get(key))) as DocRecord | undefined; return r ? r.value : null; },
        async setMeta(key, value) { const tx = db.transaction('meta', 'readwrite'); tx.objectStore('meta').put({ key, value }); await done(tx); },
        close() { db.close(); },
      });
    };
  });
}

/** Bản trong bộ nhớ: dùng cho kiểm thử tự động, có thể giả lập lỗi ghi. */
export class MemoryDocStore implements DocStore {
  kind = 'memory' as const;
  docs = new Map<string, string>(); meta = new Map<string, unknown>();
  /** Trả về lỗi để giả lập (ví dụ hết dung lượng) cho thao tác ghi. */
  failWrite: ((op: string, key: string) => Error | null) | null = null;
  private check(op: string, key: string) { const e = this.failWrite?.(op, key); if (e) throw e; }
  async loadAll() { return { docs: new Map(this.docs), meta: new Map(this.meta) }; }
  async put(key: string, value: string) { this.check('put', key); this.docs.set(key, value); }
  async remove(key: string) { this.check('remove', key); this.docs.delete(key); }
  async putMany(docs: [string, string][], meta: [string, unknown][] = []) {
    for (const [k] of docs) this.check('putMany', k);
    for (const [k] of meta) this.check('putMany', k);
    for (const [k, v] of docs) this.docs.set(k, v);
    for (const [k, v] of meta) this.meta.set(k, v);
  }
  async getDoc(key: string) { return this.docs.get(key) ?? null; }
  async setMeta(key: string, value: unknown) { this.check('setMeta', key); this.meta.set(key, value); }
  close() { /* không có gì */ }
}
