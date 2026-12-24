import { checkRegistry, type Registry } from './programs';
import { effective, emptyState, type BankState } from './bankStore';
import { validateDetailed } from './validate';
import { DIFFICULTIES, type Program, type Question } from './types';
import { migrateDinhToan, type DinhToanState } from './dinhtoan';
import { migrateGiaiCuu, type GiaiCuuState } from './giaicuu';
import { migrateThamTu, type ThamTuState } from './thamtu';

export const CURRICULUM_KEY = 'math-adventure.curriculum.v1';
export const HISTORY_KEY = 'math-adventure.history.v1';
export const SETTINGS_KEY = 'math-adventure.settings.v1';

/* ----- Chương trình học: null nghĩa là dùng chương trình có sẵn của phần mềm ----- */
export interface CurriculumState { schema: 1; programs: Program[] | null }
export const emptyCurriculum = (): CurriculumState => ({ schema: 1, programs: null });
export function migrateCurriculum(raw: unknown): CurriculumState {
  const r = raw as { programs?: unknown } | null;
  if (!r || typeof r !== 'object') throw new Error('sai dữ liệu');
  if (r.programs === null || r.programs === undefined) return emptyCurriculum();
  if (!Array.isArray(r.programs) || checkRegistry(r.programs as Program[]).length) throw new Error('chương trình không hợp lệ');
  return { schema: 1, programs: r.programs as Program[] };
}
export const registryOf = (builtin: Program[], st: CurriculumState): Registry => st.programs ?? builtin;

/* ----- Lịch sử chơi (không lưu tên hay thông tin cá nhân học sinh) ----- */
export interface HistoryEntry { at: string; lessonId: string; grade: number; bookId: string; count: number; correct: number; wrong: number; score: number }
export interface HistoryState { schema: 1; entries: HistoryEntry[] }
export const emptyHistory = (): HistoryState => ({ schema: 1, entries: [] });
const isEntry = (e: any): e is HistoryEntry => e && typeof e.at === 'string' && typeof e.lessonId === 'string' && Number.isFinite(e.score) && Number.isFinite(e.correct) && Number.isFinite(e.wrong);
export const migrateHistory = (raw: unknown): HistoryState => ({ schema: 1, entries: Array.isArray((raw as any)?.entries) ? (raw as any).entries.filter(isEntry).slice(-500) : [] });
export const addHistory = (h: HistoryState, e: HistoryEntry): HistoryState => ({ schema: 1, entries: [...h.entries, e].slice(-500) });

/* ----- Thiết lập trò chơi và hệ thống ----- */
export interface SettingsState { schema: 1; defaultCount: number; lastBackupAt?: string; lastRestoreAt?: string }
export const defaultSettings = (): SettingsState => ({ schema: 1, defaultCount: 10 });
export function migrateSettings(raw: unknown): SettingsState {
  const r = (raw ?? {}) as Partial<SettingsState>;
  return { schema: 1, defaultCount: [5, 10, 20].includes(r.defaultCount as number) ? (r.defaultCount as number) : 10,
    ...(typeof r.lastBackupAt === 'string' ? { lastBackupAt: r.lastBackupAt } : {}), ...(typeof r.lastRestoreAt === 'string' ? { lastRestoreAt: r.lastRestoreAt } : {}) };
}

/* ----- Sao lưu và khôi phục ----- */
export interface Backup { app: 'math-adventure'; kind: 'backup'; schema: 2; appVersion: string; createdAt: string; programs: Program[]; questions: Question[]; history: HistoryEntry[]; dinhToan?: DinhToanState; giaiCuu?: GiaiCuuState; thamTu?: ThamTuState }
export const makeBackup = (a: { version: string; at: string; programs: Program[]; questions: Question[]; history: HistoryState; dinhToan?: DinhToanState; giaiCuu?: GiaiCuuState; thamTu?: ThamTuState }): Backup =>
  ({ app: 'math-adventure', kind: 'backup', schema: 2, appVersion: a.version, createdAt: a.at, programs: a.programs, questions: a.questions, history: a.history.entries, ...(a.dinhToan ? { dinhToan: a.dinhToan } : {}), ...(a.giaiCuu ? { giaiCuu: a.giaiCuu } : {}), ...(a.thamTu ? { thamTu: a.thamTu } : {}) });

/** Chuyển danh sách câu hỏi đầy đủ thành phần "thay đổi" chồng lên ngân hàng có sẵn. */
export function stateFromQuestions(builtin: Question[], questions: Question[]): BankState {
  const base = new Map(builtin.map((q) => [q.questionId, q])); const st = emptyState(); const seen = new Set<string>();
  for (const q of questions) {
    seen.add(q.questionId);
    const b = base.get(q.questionId);
    if (!b) st.added.push(q); else if (JSON.stringify(b) !== JSON.stringify(q)) st.edits[q.questionId] = q;
  }
  st.deleted = builtin.filter((q) => !seen.has(q.questionId)).map((q) => q.questionId);
  return st;
}

export interface RestoreReport {
  fatal?: string; errors: string[]; backup?: Backup;
  counts?: { programs: number; lessons: number; questions: number; approved: number; history: number };
}
const countLessons = (ps: Program[]) => ps.reduce((n, p) => n + p.topics.reduce((m, t) => m + t.lessons.length, 0), 0);

/** Kiểm tra bản sao lưu trước khi khôi phục; có lỗi thì không được khôi phục. */
export function parseBackup(text: string): RestoreReport {
  let d: any;
  try { d = JSON.parse(text); } catch (e) { return { fatal: `Tệp không phải JSON hợp lệ: ${e instanceof Error ? e.message : e}`, errors: [] }; }
  if (!d || d.app !== 'math-adventure' || d.kind !== 'backup') return { fatal: 'Đây không phải tệp sao lưu toàn bộ của Math Adventure. (Tệp xuất ngân hàng câu hỏi dùng chức năng Nhập ngân hàng đề.)', errors: [] };
  if (d.schema !== 2) return { fatal: `Phiên bản tệp sao lưu (${String(d.schema)}) chưa được hỗ trợ.`, errors: [] };
  if (!Array.isArray(d.programs) || !Array.isArray(d.questions)) return { fatal: 'Tệp sao lưu thiếu danh sách chương trình hoặc câu hỏi.', errors: [] };
  const errors = checkRegistry(d.programs);
  const reg = d.programs as Program[]; const ids = new Set<string>();
  (d.questions as Question[]).forEach((q, i) => {
    const at = `Câu thứ ${i + 1} (${q?.questionId ?? '?'})`;
    const p = reg.find((x) => x.grade === q?.grade && x.bookId === q?.bookId);
    if (!p) { errors.push(`${at}: chương trình lớp ${q?.grade}, bộ sách "${q?.bookId}" không có trong bản sao lưu.`); return; }
    const pr = validateDetailed(q, p, { levels: DIFFICULTIES });
    [...pr.structure, ...pr.program, ...pr.content].forEach((e) => errors.push(`${at}: ${e}`));
    if (ids.has(q.questionId)) errors.push(`${at}: trùng mã.`); ids.add(q.questionId);
  });
  const history = (Array.isArray(d.history) ? d.history : []).filter(isEntry);
  const backup: Backup = { app: 'math-adventure', kind: 'backup', schema: 2, appVersion: String(d.appVersion ?? '?'), createdAt: String(d.createdAt ?? ''), programs: reg, questions: d.questions, history, ...(d.dinhToan && d.dinhToan.schema === 1 ? { dinhToan: migrateDinhToan(d.dinhToan) } : {}), ...(d.giaiCuu && d.giaiCuu.schema === 1 ? { giaiCuu: migrateGiaiCuu(d.giaiCuu) } : {}), ...(d.thamTu && d.thamTu.schema === 1 ? { thamTu: migrateThamTu(d.thamTu) } : {}) };
  return { errors, backup, counts: { programs: reg.length, lessons: countLessons(reg), questions: backup.questions.length, approved: backup.questions.filter((q) => q.sourceStatus === 'Approved').length, history: history.length } };
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'> & { removeItem?: (k: string) => void };
/** Ghi cả ba loại dữ liệu; nếu một bước lỗi thì trả về như cũ, không để dữ liệu dở dang. */
export function writeAll(storage: Storage, entries: [string, unknown][]): { ok: true } | { ok: false; error: string } {
  const before = entries.map(([k]) => [k, storage.getItem(k)] as const);
  try { for (const [k, v] of entries) storage.setItem(k, JSON.stringify(v)); return { ok: true }; }
  catch (e) {
    try { for (const [k, v] of before) { if (v !== null) storage.setItem(k, v); else storage.removeItem?.(k); } } catch { /* bỏ qua */ }
    return { ok: false, error: `Không ghi được dữ liệu (${e instanceof Error ? e.message : 'lỗi không rõ'}). Dữ liệu cũ đã được giữ nguyên.` };
  }
}
export const effectiveCounts = (builtin: Question[], st: BankState) => { const l = effective(builtin, st); return { questions: l.length, approved: l.filter((q) => q.sourceStatus === 'Approved').length }; };
