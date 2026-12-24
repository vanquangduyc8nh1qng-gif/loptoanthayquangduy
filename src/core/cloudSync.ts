import type { BankStore } from './store';
import { BANK_KEY } from './store';
import { CURRICULUM_KEY, registryOf, stateFromQuestions, type CurriculumState } from './appData';
import type { KV } from './kv';
import type { Persistence } from './persist';
import { setScope as dtScope, type DinhToanState } from './dinhtoan';
import { setScope as gcScope, type GiaiCuuState } from './giaicuu';
import { setScope as ttScope, type ThamTuState } from './thamtu';
import { diffContent, equal, hasChanges, mergeContent, type CloudDocument, type SharedContent } from './cloudModel';
import type { Program, Question } from './types';

type Deps = { teacher: boolean; bank: BankStore; curriculum: KV<CurriculumState>; dt: KV<DinhToanState>; gc: KV<GiaiCuuState>; tt: KV<ThamTuState>; persistence: Persistence; builtinPrograms: Program[]; builtinQuestions: Question[] };
export interface SyncStatus { phase: 'loading' | 'saved' | 'saving' | 'offline' | 'conflict'; message: string; updatedAt: string; pending: boolean }
export function createCloudSync(d: Deps) {
  const key = `math-adventure.cloud.${d.teacher ? 'teacher' : 'student'}.v1`;
  const endpoint = `/api/bank${d.teacher ? '?view=teacher' : ''}`;
  let base: CloudDocument | null = null;
  let etag: string | null = null;
  let applying = false, running = false, initialized = false, dirty = false;
  let debounce: ReturnType<typeof setTimeout> | undefined;
  let interval: ReturnType<typeof setInterval> | undefined;
  const unsubscribe: (() => void)[] = [];
  let status: SyncStatus = { phase: 'loading', message: 'Đang lấy ngân hàng dùng chung…', updatedAt: '', pending: false };
  const listeners = new Set<() => void>();
  const notify = (phase: SyncStatus['phase'], message: string) => {
    status = { phase, message, updatedAt: base?.updatedAt || '', pending: dirty };
    listeners.forEach((l) => l());
  };
  const current = (): SharedContent => ({ questions: d.bank.getQuestions(), programs: registryOf(d.builtinPrograms, d.curriculum.get()), scopes: { dt: d.dt.get().scope, gc: d.gc.get().scope, tt: d.tt.get().scope } });
  const remember = () => {
    if (!base) return;
    try { d.persistence.storage?.setItem(key, JSON.stringify({ base, desired: dirty && d.teacher ? current() : null })); }
    catch { notify('offline', 'Không lưu được bản nháp trên máy. Hãy xuất sao lưu trước khi đóng trang.'); }
  };
  const apply = (content: SharedContent) => {
    applying = true;
    try {
      if (!equal(current().questions, content.questions)) {
        const result = d.bank.replaceState(stateFromQuestions(d.builtinQuestions, content.questions));
        if (!result.ok) throw new Error(result.error);
      }
      if (!equal(current().programs, content.programs)) {
        const result = d.curriculum.set({ schema: 1, programs: content.programs });
        if (!result.ok) throw new Error(result.error);
      }
      const at = base?.updatedAt || new Date().toISOString();
      for (const [store, setScope, scope] of [[d.dt, dtScope, content.scopes.dt], [d.gc, gcScope, content.scopes.gc], [d.tt, ttScope, content.scopes.tt]] as const) {
        // Each game's progress/history stays on this device; only its content scope is shared.
        if (!equal(store.get().scope, scope)) {
          const result = (store as KV<DinhToanState>).set((setScope as typeof dtScope)(store.get() as DinhToanState, scope, at));
          if (!result.ok) throw new Error(result.error);
        }
      }
    } finally { applying = false; }
  };
  const request = async (url: string, init?: RequestInit) => {
    const response = await fetch(url, { ...init, cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(20000) });
    if (response.status === 304) return null;
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401 && !url.includes('view=teacher') && typeof window !== 'undefined' && !init?.method) window.location.reload(); // học sinh hết phiên: tải lại trang thì máy chủ đưa về trang đăng nhập
      const error = new Error(data.error || 'Chưa đồng bộ được dữ liệu.') as Error & { status?: number };
      error.status = response.status; throw error;
    }
    if (data.schema !== 1 || !Array.isArray(data.questions) || !Array.isArray(data.programs) || !data.scopes) throw new Error('Ngân hàng dùng chung trả về dữ liệu không hợp lệ.');
    etag = response.headers.get('etag');
    return data as CloudDocument;
  };
  const failure = (error: unknown) => {
    const e = error as Error & { status?: number };
    const message = e.status === 401 ? 'Phiên đăng nhập hết hạn. Hãy đăng nhập lại; bản nháp đã lưu trên máy.'
      : e.status === 409 ? e.message : `${e.message || 'Mất kết nối.'} ${dirty ? 'Bản nháp đã lưu trên máy, chưa đến học sinh.' : 'Đang dùng bản gần nhất trên máy.'}`;
    notify(e.status === 409 ? 'conflict' : 'offline', message);
  };
  async function refresh() {
    if (!initialized || running) return;
    if (dirty && d.teacher) return publish();
    running = true;
    try {
      const remote = await request(endpoint, { headers: etag ? { 'If-None-Match': etag } : {} });
      // A teacher may edit while the GET request is in flight.
      if (remote && !dirty) { base = remote; apply(remote); remember(); }
      if (!dirty) notify('saved', d.teacher ? 'Ngân hàng đã đồng bộ' : 'Đã cập nhật ngân hàng câu hỏi');
    } catch (error) { failure(error); }
    finally { running = false; if (dirty) schedule(); }
  }
  async function publish() {
    if (!d.teacher || !base || running || !dirty) return;
    running = true;
    let success = false;
    try {
      const sent = current();
      const patch = diffContent(base, sent);
      if (!hasChanges(patch)) { dirty = false; remember(); notify('saved', 'Ngân hàng đã đồng bộ'); success = true; return; }
      remember();
      notify('saving', 'Đang đồng bộ thay đổi cho học sinh…');
      const remote = await request('/api/bank?view=teacher', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
      if (!remote) throw new Error('Chưa xác nhận được lần lưu.');
      const newer = diffContent(sent, current());
      const merged = mergeContent(remote, newer);
      if (merged.conflicts.length) throw Object.assign(new Error('Có câu hỏi thay đổi cùng lúc. Bản nháp được giữ trên máy.'), { status: 409 });
      base = remote;
      apply(merged.content);
      dirty = hasChanges(diffContent(base, current()));
      remember();
      notify(dirty ? 'saving' : 'saved', dirty ? 'Đang đồng bộ thay đổi tiếp theo…' : 'Đã đồng bộ • Học sinh sẽ nhận câu đã duyệt');
      success = true;
    } catch (error) { remember(); failure(error); }
    finally { running = false; if (dirty && success) schedule(); }
  }
  const schedule = () => { clearTimeout(debounce); debounce = setTimeout(() => void publish(), 700); };
  const changed = () => {
    if (applying || !initialized || !d.teacher || !base || !hasChanges(diffContent(base, current()))) return;
    dirty = true; remember(); notify('saving', 'Đã lưu bản nháp, đang đồng bộ…'); schedule();
  };
  const refreshOnEvent = () => { void refresh(); };
  return {
    getStatus: () => status,
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
    retry: () => dirty ? publish() : refresh(),
    hasPending: () => dirty,
    dispose() { clearTimeout(debounce); clearInterval(interval); unsubscribe.forEach((fn) => fn()); window.removeEventListener('online', refreshOnEvent); window.removeEventListener('focus', refreshOnEvent); window.removeEventListener('hashchange', refreshOnEvent); },
    async initialize() {
      let cached: { base: CloudDocument; desired: SharedContent | null } | null = null;
      try { cached = JSON.parse(d.persistence.storage?.getItem(key) || 'null'); } catch { /* ignore damaged cache */ }
      const legacy = current();
      const baseline: SharedContent = { questions: d.builtinQuestions, programs: d.builtinPrograms, scopes: { dt: null, gc: null, tt: null } };
      const pending = d.teacher ? cached?.desired ? diffContent(cached.base, cached.desired) : !cached ? diffContent(baseline, legacy) : null : null;
      try {
        const remote = await request(endpoint);
        if (!remote) throw new Error('Không lấy được ngân hàng dùng chung.');
        base = remote;
        const merged = pending ? mergeContent(remote, pending) : { content: remote, conflicts: [] };
        if (merged.conflicts.length) {
          base = cached?.base || { ...baseline, schema: 1, revision: 0, updatedAt: '' };
          apply(cached?.desired || legacy); dirty = true;
          notify('conflict', 'Bản nháp trên máy khác với ngân hàng mới. Hãy xuất sao lưu rồi đối chiếu trước khi thay đổi.');
        } else {
          apply(merged.content); dirty = !!(d.teacher && hasChanges(diffContent(remote, current())));
          notify(dirty ? 'saving' : 'saved', dirty ? 'Đang đưa bản nháp lên ngân hàng dùng chung…' : 'Ngân hàng đã đồng bộ');
        }
        remember();
      } catch (error) {
        if (cached?.base) { base = cached.base; apply(cached.desired || cached.base); dirty = !!cached.desired; }
        else if (d.teacher) { base = { ...baseline, schema: 1, revision: 0, updatedAt: '' }; dirty = !!pending && hasChanges(pending); }
        else apply({ ...baseline, questions: d.builtinQuestions.filter((q) => q.sourceStatus === 'Approved') });
        remember(); failure(error);
      }
      initialized = true;
      if (d.teacher) for (const store of [d.bank, d.curriculum, d.dt, d.gc, d.tt]) unsubscribe.push(store.subscribe(changed));
      interval = setInterval(() => { if (!document.hidden) void refresh(); }, 30000);
      window.addEventListener('online', refreshOnEvent);
      window.addEventListener('focus', refreshOnEvent);
      window.addEventListener('hashchange', refreshOnEvent);
      if (dirty && status.phase !== 'conflict') schedule();
    },
  };
}
export type CloudSync = ReturnType<typeof createCloudSync>;
