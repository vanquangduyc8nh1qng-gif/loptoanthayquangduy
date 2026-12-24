import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { installAudioListeners } from '../core/audio';
import { builtinPrograms, builtinQuestions, errors } from '../core/builtins';
import { createCloudSync, type CloudSync } from '../core/cloudSync';
import pkg from '../../package.json';
import { createStore, BANK_KEY } from '../core/store';
import { createKV, type KV } from '../core/kv';
import { openIndexedDb } from '../core/docstore';
import { DT_KEY, emptyDinhToan, migrateDinhToan, type DinhToanState } from '../core/dinhtoan';
import { GC_KEY, emptyGiaiCuu, migrateGiaiCuu, type GiaiCuuState } from '../core/giaicuu';
import { TT_KEY, emptyThamTu, migrateThamTu, type ThamTuState } from '../core/thamtu';
import { initPersistence, PREV_KEY, type Persistence } from '../core/persist';
import { CURRICULUM_KEY, HISTORY_KEY, SETTINGS_KEY, defaultSettings, emptyCurriculum, emptyHistory, migrateCurriculum, migrateHistory, migrateSettings, registryOf, stateFromQuestions, writeAll, type Backup, type CurriculumState, type HistoryState, type SettingsState } from '../core/appData';
import { parseRoute } from './routes';
import { Page } from '../pages/pages';
import { AppCtx, type App as AppValue } from './appContext';
import './styles.css';
import '../games/dinh-toan/dinh-toan.css';
import '../games/giai-cuu/giai-cuu.css';
import '../games/tham-tu/tham-tu.css';

function legacyStorage(): Storage | null {
  try { const t = '__ma_test__'; window.localStorage.setItem(t, '1'); window.localStorage.removeItem(t); return window.localStorage; }
  catch { return null; }
}

// Bốn kho dữ liệu riêng (câu hỏi, chương trình học, lịch sử chơi, thiết lập), lưu trong IndexedDB qua lớp persist.ts.
// Được tạo một lần khi khởi động, sau khi đã chuyển và đối chiếu dữ liệu cũ.
let persistence: Persistence;
let storage: Persistence['storage'];
let bank: ReturnType<typeof createStore>;
let curriculum: KV<CurriculumState>;
let history: KV<HistoryState>;
let settings: KV<SettingsState>;
let dinhToan: KV<DinhToanState>;
let giaiCuu: KV<GiaiCuuState>;
let thamTu: KV<ThamTuState>;
let cloud: CloudSync;

async function restore(b: Backup): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!storage) return { ok: false as const, error: 'Trình duyệt đang chặn việc lưu dữ liệu nên không khôi phục được.' };
  const keys = [CURRICULUM_KEY, BANK_KEY, HISTORY_KEY, PREV_KEY, DT_KEY, GC_KEY, TT_KEY];
  const before = keys.map((k) => [k, storage!.getItem(k)] as const);
  const r = writeAll(storage as never, [[CURRICULUM_KEY, { schema: 1, programs: b.programs }], [BANK_KEY, stateFromQuestions(builtinQuestions, b.questions)], [HISTORY_KEY, { schema: 1, entries: b.history }], ...(b.dinhToan ? [[DT_KEY, b.dinhToan] as [string, unknown]] : []), ...(b.giaiCuu ? [[GC_KEY, b.giaiCuu] as [string, unknown]] : []), ...(b.thamTu ? [[TT_KEY, b.thamTu] as [string, unknown]] : [])]);
  if (!r.ok) return r;
  const f = await persistence.flush();
  if (!f.ok) { // ghi thật sự thất bại: trả lại dữ liệu cũ, không để dở dang
    for (const [k, v] of before) { if (v === null) storage!.removeItem(k); else storage!.setItem(k, v); }
    await persistence.flush();
    curriculum.reload(); bank.reload(); history.reload(); dinhToan.reload(); giaiCuu.reload(); thamTu.reload();
    return { ok: false as const, error: `${f.error} Dữ liệu hiện tại được giữ nguyên.` };
  }
  curriculum.reload(); bank.reload(); bank.clearUndo(); history.reload(); dinhToan.reload(); giaiCuu.reload(); thamTu.reload();
  settings.set({ ...settings.get(), lastRestoreAt: new Date().toISOString() });
  return { ok: true as const };
}

function App() {
  const [hash, setHash] = useState(window.location.hash || (__TEACHER_APP__ ? '#/giao-vien' : ''));
  const cloudStatus = useSyncExternalStore(cloud.subscribe, cloud.getStatus);
  useEffect(() => {
    if (!__TEACHER_APP__) return;
    let active = true;
    const check = async () => {
      try {
        const response = await fetch('/api/teacher?action=session', { cache: 'no-store', credentials: 'same-origin' });
        if (active && !response.ok) window.location.replace(`/giao-vien${window.location.hash}`);
      } catch { if (active) window.location.replace(`/giao-vien${window.location.hash}`); }
    };
    const visibility = () => { if (!document.hidden) void check(); };
    void check();
    const timer = window.setInterval(check, 60000);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pageshow', check);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pageshow', check); };
  }, [hash]);
  const questions = useSyncExternalStore(bank.subscribe, bank.getQuestions);
  const curState = useSyncExternalStore(curriculum.subscribe, curriculum.get);
  const hist = useSyncExternalStore(history.subscribe, history.get);
  const sett = useSyncExternalStore(settings.subscribe, settings.get);
  const dt = useSyncExternalStore(dinhToan.subscribe, dinhToan.get);
  const gc = useSyncExternalStore(giaiCuu.subscribe, giaiCuu.get);
  const tt = useSyncExternalStore(thamTu.subscribe, thamTu.get);
  void hist; void sett; void dt; void gc; void tt;
  const registry = useMemo(() => registryOf(builtinPrograms, curState), [curState]);
  const sync = useSyncExternalStore(persistence.subscribe, () => { const st = persistence.status(); return `${st.pending}|${st.error ?? ''}`; });
  void sync;
  useEffect(() => installAudioListeners(), []); // âm thanh chỉ khởi động sau thao tác đầu tiên của người dùng; dừng khi chuyển tab
  useEffect(() => {
    const reloadKey = (key: string) => {
      // Read shared content from the server, not another tab's unsaved cache.
      if (key === BANK_KEY || key === PREV_KEY || key === CURRICULUM_KEY) { void cloud.retry(); return; }
      if (__TEACHER_APP__ && cloud.hasPending() && [DT_KEY, GC_KEY, TT_KEY].includes(key)) return;
      if (key === HISTORY_KEY) history.reload(); else if (key === SETTINGS_KEY) settings.reload(); else if (key === DT_KEY) dinhToan.reload(); else if (key === GC_KEY) giaiCuu.reload(); else if (key === TT_KEY) thamTu.reload();
    };
    persistence.onExternal(reloadKey);
    // Nơi lưu cũ (khi IndexedDB không dùng được) báo thay đổi qua sự kiện storage.
    const onStorage = (e: StorageEvent) => { if (e.key && persistence.engine === 'localstorage') reloadKey(e.key); };
    window.addEventListener('storage', onStorage);
    // Cảnh báo nếu đóng trang khi còn dữ liệu chưa ghi xong.
    const warn = (e: BeforeUnloadEvent) => { if (persistence.status().pending > 0 || persistence.status().error || cloud.hasPending()) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('beforeunload', warn); };
  }, []);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [hash]);
  const value: AppValue = useMemo(() => ({
    version: pkg.version, registry, questions, bank, curriculum, history, settings, dinhToan, giaiCuu, thamTu, builtinPrograms, builtinQuestions, persistent: storage !== null, restore, persistence,
    usage: () => [['Ngân hàng câu hỏi', persistence.bytes(BANK_KEY)], ['Chương trình học', persistence.bytes(CURRICULUM_KEY)], ['Lịch sử chơi', persistence.bytes(HISTORY_KEY)], ['Thiết lập', persistence.bytes(SETTINGS_KEY)], ['Game Đỉnh Toán học', persistence.bytes(DT_KEY)], ['Game Giải cứu vương quốc', persistence.bytes(GC_KEY)], ['Game Thám tử Toán học', persistence.bytes(TT_KEY)]].map(([name, bytes]) => ({ name: name as string, bytes: bytes as number })),
  }), [registry, questions]);
  const note = [bank.loadNote(), curriculum.note(), history.note(), settings.note(), dinhToan.note(), giaiCuu.note(), thamTu.note()].find(Boolean);
  const ps = persistence.status();
  const unverified = registry.some((p) => !p.hidden && !p.verified);
  return (
    <AppCtx.Provider value={value}>
      <header><div className="header-inner"><a href="/" className="brand"><span className="brand-mark" aria-hidden="true">⌖</span> Lớp Toán Thầy Quang Duy</a>
        {__TEACHER_APP__ && <form method="post" action="/api/teacher?action=logout"><button className="small" type="submit">Đăng xuất</button></form>}
      </div></header>
      <main>
        {(__TEACHER_APP__ || cloudStatus.phase === 'offline') && <div className={`cloud-status ${cloudStatus.phase}`} role="status" aria-live="polite">
          <span><b>{cloudStatus.message}</b>{__TEACHER_APP__ && cloudStatus.updatedAt && <small>Cập nhật: {new Date(cloudStatus.updatedAt).toLocaleString('vi-VN')}</small>}</span>
          <button className="small" type="button" onClick={() => void cloud.retry()} disabled={cloudStatus.phase === 'saving'}>{cloudStatus.pending ? 'Thử đồng bộ' : 'Cập nhật ngay'}</button>
        </div>}
        {errors.length > 0 && <p className="note" role="alert">Một phần ngân hàng câu hỏi có sẵn bị lỗi và đã được loại ra: {errors[0]}</p>}
        {note && <p className="note" role="alert">{note}</p>}
        {persistence.info.note && persistence.info.state !== 'migrated' && <p className="note bad" role="alert">{persistence.info.note}</p>}
        {ps.error && <p className="note bad" role="alert">Dữ liệu chưa được lưu an toàn: {ps.error} Đừng đóng trang; hãy vào “Sao lưu và khôi phục” để tải bản sao lưu.</p>}
        <Page route={parseRoute(hash, registry)} />
      </main>
      {unverified && <footer>Có mục lục chưa được giáo viên đối chiếu với sách giáo khoa.</footer>}
    </AppCtx.Provider>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<p className="note" role="status">Đang tải dữ liệu…</p>);
(async () => {
  persistence = await initPersistence({
    open: () => openIndexedDb(), legacy: legacyStorage(), builtin: builtinQuestions,
    channel: typeof BroadcastChannel === 'undefined' ? null : (() => { const c = new BroadcastChannel('math-adventure-data'); return { post: (key: string) => c.postMessage(key), listen: (cb: (key: string) => void) => { c.onmessage = (e) => cb(String(e.data)); } }; })(),
  });
  storage = persistence.storage;
  bank = createStore(builtinQuestions, __TEACHER_APP__ ? storage : null);
  curriculum = createKV(CURRICULUM_KEY, emptyCurriculum, migrateCurriculum, __TEACHER_APP__ ? storage : null);
  history = createKV(HISTORY_KEY, emptyHistory, migrateHistory, storage);
  settings = createKV(SETTINGS_KEY, defaultSettings, migrateSettings, storage);
  dinhToan = createKV(DT_KEY, emptyDinhToan, migrateDinhToan, storage);
  giaiCuu = createKV(GC_KEY, emptyGiaiCuu, migrateGiaiCuu, storage);
  thamTu = createKV(TT_KEY, emptyThamTu, migrateThamTu, storage);
  cloud = createCloudSync({ teacher: __TEACHER_APP__, bank, curriculum, dt: dinhToan, gc: giaiCuu, tt: thamTu, persistence, builtinPrograms, builtinQuestions });
  if (window.location.protocol !== 'file:') await cloud.initialize();
  root.render(<App />);
})().catch((e) => root.render(<p className="note bad" role="alert">Không khởi động được phần mềm: {e instanceof Error ? e.message : String(e)}. Dữ liệu cũ chưa bị thay đổi.</p>));
