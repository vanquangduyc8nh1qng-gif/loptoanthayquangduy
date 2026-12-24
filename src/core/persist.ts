import type { DocStore } from './docstore';
import { effective, migrate as migrateBank } from './bankStore';
import { BANK_KEY } from './store';
import { CURRICULUM_KEY, HISTORY_KEY, SETTINGS_KEY } from './appData';
import { DT_KEY } from './dinhtoan';
import { GC_KEY } from './giaicuu';
import { TT_KEY } from './thamtu';
import type { Question } from './types';

/** Các khóa dữ liệu của phần mềm (giữ nguyên tên như thời localStorage để các kho dữ liệu không phải đổi). */
export const PREV_KEY = 'math-adventure.bank.prev';
export const CORE_KEYS = [BANK_KEY, PREV_KEY, CURRICULUM_KEY, HISTORY_KEY, SETTINGS_KEY, DT_KEY, GC_KEY, TT_KEY] as const;
export const GROUPS: { key: string; name: string }[] = [
  { key: BANK_KEY, name: 'Ngân hàng câu hỏi' }, { key: CURRICULUM_KEY, name: 'Chương trình học' },
  { key: HISTORY_KEY, name: 'Lịch sử chơi' }, { key: SETTINGS_KEY, name: 'Cài đặt' }, { key: DT_KEY, name: 'Game Chinh phục đỉnh Toán học' }, { key: GC_KEY, name: 'Game Giải cứu vương quốc' }, { key: TT_KEY, name: 'Game Thám tử Toán học' },
];
const PREFIX = 'math-adventure.';
const MUTED_KEY = 'math-adventure.muted'; // tùy chọn âm thanh của thiết bị, không thuộc dữ liệu học tập

export type Result = { ok: true } | { ok: false; error: string };
export interface StorageLike { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
export type LegacyStorage = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem' | 'key' | 'length'>>;

export type MigrationState = 'fresh' | 'migrated' | 'already' | 'conflict' | 'failed' | 'unavailable';
export interface MigrationInfo { state: MigrationState; note: string; counts?: Counts; at?: string }
export interface Counts { questionsEffective: number; approved: number; reviewed: number; added: number; edits: number; deleted: number; programs: number | null; history: number; keys: number }

/* ---------- Đọc dữ liệu cũ ---------- */
export function readLegacy(ls: LegacyStorage | null): Map<string, string> {
  const out = new Map<string, string>();
  if (!ls) return out;
  const keys = new Set<string>(CORE_KEYS);
  try { if (typeof ls.length === 'number' && ls.key) for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(PREFIX) && k !== MUTED_KEY && k.includes('.hong.')) keys.add(k); } } catch { /* bỏ qua */ }
  for (const k of keys) { try { const v = ls.getItem(k); if (v !== null) out.set(k, v); } catch { /* bỏ qua */ } }
  return out;
}
const hasData = (m: Map<string, string>) => [BANK_KEY, CURRICULUM_KEY, HISTORY_KEY, SETTINGS_KEY].some((k) => (m.get(k) ?? '') !== '');

/* ---------- Đối chiếu dữ liệu ---------- */
const parse = (s: string | undefined): any => { try { return s ? JSON.parse(s) : null; } catch { return undefined; } };
export function countsOf(docs: Map<string, string>, builtin: Question[]): Counts {
  const bankRaw = parse(docs.get(BANK_KEY)); const st = bankRaw === undefined ? undefined : migrateBank(bankRaw ?? undefined);
  const q = st ? effective(builtin, st) : builtin;
  const cur = parse(docs.get(CURRICULUM_KEY)); const hist = parse(docs.get(HISTORY_KEY));
  return {
    questionsEffective: q.length, approved: q.filter((x) => x.sourceStatus === 'Approved').length, reviewed: q.filter((x) => x.sourceStatus === 'Reviewed').length,
    added: st?.added.length ?? 0, edits: st ? Object.keys(st.edits).length : 0, deleted: st?.deleted.length ?? 0,
    programs: Array.isArray(cur?.programs) ? cur.programs.length : null, history: Array.isArray(hist?.entries) ? hist.entries.length : 0, keys: docs.size,
  };
}
/** So sánh dữ liệu cũ (localStorage) với dữ liệu đã ghi (IndexedDB), từng khóa, từng câu hỏi (mã, trạng thái, nội dung). */
export function verifyMigration(legacy: Map<string, string>, stored: Map<string, string>, builtin: Question[]): { ok: boolean; errors: string[]; before: Counts; after: Counts } {
  const errors: string[] = [];
  for (const [k, v] of legacy) {
    if (!stored.has(k)) errors.push(`Thiếu dữ liệu “${k}” sau khi chuyển.`);
    else if (stored.get(k) !== v) errors.push(`Dữ liệu “${k}” sau khi chuyển khác với bản gốc.`);
  }
  const lb = parse(legacy.get(BANK_KEY)), sb = parse(stored.get(BANK_KEY));
  if (lb !== undefined && sb !== undefined) {
    const a = effective(builtin, migrateBank(lb ?? undefined)), b = effective(builtin, migrateBank(sb ?? undefined));
    if (a.length !== b.length) errors.push(`Số câu hỏi khác nhau: trước ${a.length}, sau ${b.length}.`);
    const mb = new Map(b.map((x) => [x.questionId, x]));
    for (const x of a) {
      const y = mb.get(x.questionId);
      if (!y) errors.push(`Mất câu hỏi ${x.questionId}.`);
      else if (y.sourceStatus !== x.sourceStatus) errors.push(`Câu ${x.questionId} đổi trạng thái (${x.sourceStatus} → ${y.sourceStatus}).`);
      else if (JSON.stringify(y) !== JSON.stringify(x)) errors.push(`Nội dung câu ${x.questionId} bị thay đổi.`);
    }
  }
  return { ok: errors.length === 0, errors, before: countsOf(legacy, builtin), after: countsOf(stored, builtin) };
}

/* ---------- Lớp lưu trữ đồng bộ phía trên kho bất đồng bộ ---------- */
export interface Status { pending: number; error: string | null }
export interface Persistence {
  engine: 'indexeddb' | 'localstorage' | 'memory';
  /** null = không lưu được lâu dài (chỉ giữ trong phiên). */
  storage: StorageLike | null;
  info: MigrationInfo;
  status(): Status;
  subscribe(l: () => void): () => void;
  /** Chờ mọi thao tác ghi hoàn tất và thử lại các bản ghi bị lỗi. */
  flush(): Promise<Result>;
  bytes(key: string): number;
  /** Nhận thông báo khi thẻ trình duyệt khác đã đổi một nhóm dữ liệu. */
  onExternal(cb: (key: string) => void): void;
}

const friendly = (e: unknown) => {
  const name = (e as { name?: string })?.name; const msg = e instanceof Error ? e.message : String(e ?? '');
  if (name === 'QuotaExceededError' || /quota/i.test(msg)) return 'Bộ nhớ của trình duyệt đã đầy nên chưa lưu được. Hãy xuất sao lưu ra tệp và giải phóng dung lượng.';
  if (name === 'InvalidStateError' || name === 'SecurityError') return `Trình duyệt từ chối ghi dữ liệu (${msg || name}).`;
  return `Chưa ghi được dữ liệu vào IndexedDB (${msg || 'lỗi không rõ'}).`;
};

interface Deps { open: () => Promise<DocStore>; legacy: LegacyStorage | null; builtin: Question[]; now?: () => string; channel?: { post(key: string): void; listen(cb: (key: string) => void): void } | null }

export async function initPersistence(d: Deps): Promise<Persistence> {
  const now = d.now ?? (() => new Date().toISOString());
  const legacyData = readLegacy(d.legacy);
  const ls = (info: MigrationInfo): Persistence => localPersistence(d.legacy, info);
  let store: DocStore;
  try { store = await d.open(); }
  catch (e) {
    const note = `Không dùng được IndexedDB (${e instanceof Error ? e.message : 'lỗi không rõ'}). Phần mềm tạm dùng nơi lưu cũ của trình duyệt; dữ liệu vẫn được giữ nguyên.`;
    return ls({ state: 'unavailable', note });
  }
  let loaded;
  try { loaded = await store.loadAll(); }
  catch (e) { return ls({ state: 'failed', note: `Không đọc được IndexedDB (${e instanceof Error ? e.message : 'lỗi không rõ'}). Phần mềm tạm dùng nơi lưu cũ; dữ liệu vẫn được giữ nguyên.` }); }

  const mig = loaded.meta.get('migration') as { state?: string; at?: string; counts?: Counts } | undefined;
  let info: MigrationInfo;
  let docs = loaded.docs;

  if (mig?.state === 'done') {
    info = { state: 'already', note: '', at: mig.at, counts: mig.counts };
  } else {
    // Chưa hoàn tất chuyển dữ liệu (lần đầu, hoặc lần trước bị gián đoạn).
    const storedHas = hasData(docs);
    if (!hasData(legacyData)) {
      if (!storedHas) {
        try { await store.setMeta('migration', { state: 'done', at: now(), counts: countsOf(new Map(), d.builtin), from: 'none' }); }
        catch (e) { return ls({ state: 'failed', note: `Không khởi tạo được IndexedDB (${e instanceof Error ? e.message : 'lỗi không rõ'}). Phần mềm tạm dùng nơi lưu cũ.` }); }
        info = { state: 'fresh', note: '' };
      } else {
        info = { state: 'already', note: '' };
      }
    } else if (storedHas && mig?.state !== 'started') {
      // Có cả dữ liệu cũ và dữ liệu mới mà chưa từng chuyển: không tự chọn bên nào để ghi đè.
      const same = [...legacyData].every(([k, v]) => docs.get(k) === v);
      if (same) {
        try { await store.setMeta('migration', { state: 'done', at: now(), counts: countsOf(docs, d.builtin), from: 'localStorage' }); } catch { /* sẽ kiểm tra lại lần sau */ }
        info = { state: 'already', note: '' };
      } else {
        info = { state: 'conflict', note: 'Dữ liệu cũ (nơi lưu cũ của trình duyệt) khác với dữ liệu trong IndexedDB. Phần mềm KHÔNG ghi đè bên nào. Đang dùng dữ liệu trong IndexedDB; dữ liệu cũ vẫn còn nguyên. Thầy/cô nên tải bản sao lưu ở trang “Sao lưu và khôi phục” và nhờ em đối chiếu trước khi làm gì tiếp.' };
      }
    } else {
      // Chuyển dữ liệu: ghi nguyên khối, đọc lại, đối chiếu rồi mới đánh dấu hoàn tất. Không xóa dữ liệu cũ.
      try {
        await store.putMany([...legacyData], [['migration', { state: 'started', at: now() }]]);
        const back = await store.loadAll();
        const v = verifyMigration(legacyData, back.docs, d.builtin);
        if (!v.ok) throw new Error(v.errors.slice(0, 3).join(' '));
        await store.setMeta('migration', { state: 'done', at: now(), counts: v.after, from: 'localStorage' });
        docs = back.docs;
        info = { state: 'migrated', note: `Đã chuyển dữ liệu sang IndexedDB và đối chiếu: ${v.after.questionsEffective} câu hỏi (${v.after.approved} đã duyệt, ${v.after.reviewed} chờ duyệt). Dữ liệu cũ vẫn được giữ nguyên làm bản dự phòng.`, counts: v.after, at: now() };
      } catch (e) {
        return ls({ state: 'failed', note: `Chuyển dữ liệu sang IndexedDB không thành công (${e instanceof Error ? e.message : 'lỗi không rõ'}). Dữ liệu cũ vẫn nguyên vẹn và phần mềm đang dùng dữ liệu cũ. Lần mở sau phần mềm sẽ thử lại.` });
      }
    }
  }

  /* ----- Chế độ chạy bình thường trên IndexedDB ----- */
  const cache = new Map(docs);
  const listeners = new Set<() => void>();
  const failed = new Map<string, string>();
  let pending = 0; let chain: Promise<void> = Promise.resolve();
  let externalCb: ((k: string) => void) | null = null;
  const notify = () => listeners.forEach((l) => l());
  const run = (key: string, job: () => Promise<void>) => {
    pending++; notify();
    chain = chain.then(job).then(
      () => { failed.delete(key); pending--; notify(); d.channel?.post(key); },
      (e) => { failed.set(key, friendly(e)); pending--; notify(); },
    );
  };
  d.channel?.listen((key) => {
    store.getDoc(key).then((v) => { if (v === null) cache.delete(key); else cache.set(key, v); externalCb?.(key); }).catch(() => { /* bỏ qua */ });
  });
  const p: Persistence = {
    engine: store.kind === 'indexeddb' ? 'indexeddb' : 'memory',
    storage: {
      getItem: (k) => cache.get(k) ?? null,
      setItem(k, v) { cache.set(k, v); run(k, () => store.put(k, v)); },
      removeItem(k) { cache.delete(k); run(k, () => store.remove(k)); },
    },
    info,
    status: () => ({ pending, error: failed.size ? [...failed.values()][0] : null }),
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    async flush() {
      await chain;
      for (const k of [...failed.keys()]) { const v = cache.get(k); run(k, () => (v === undefined ? store.remove(k) : store.put(k, v))); }
      await chain;
      return failed.size ? { ok: false, error: [...failed.values()][0] } : { ok: true };
    },
    bytes: (k) => (cache.get(k) ?? '').length * 2,
    onExternal(cb) { externalCb = cb; },
  };
  return p;
}

/** Dùng nơi lưu cũ (localStorage) khi IndexedDB không dùng được; vẫn ghi đồng bộ, không mất dữ liệu. */
function localPersistence(ls: LegacyStorage | null, info: MigrationInfo): Persistence {
  const storage: StorageLike | null = ls ? { getItem: (k) => ls.getItem(k), setItem: (k, v) => ls.setItem(k, v), removeItem: (k) => ls.removeItem?.(k) } : null;
  return {
    engine: ls ? 'localstorage' : 'memory', storage, info,
    status: () => ({ pending: 0, error: null }), subscribe: () => () => { /* không đổi */ },
    flush: async () => ({ ok: true }), bytes: (k) => { try { return (ls?.getItem(k) ?? '').length * 2; } catch { return 0; } },
    onExternal() { /* nơi lưu cũ dùng sự kiện storage riêng */ },
  };
}
