import { DIFFICULTIES, type Curriculum, type Question, type SourceStatus } from './types';
import { validateDetailed } from './validate';

/** Phần giáo viên thay đổi, chồng lên ngân hàng có sẵn trong phần mềm. */
export interface BankState { schema: 1; added: Question[]; edits: Record<string, Question>; deleted: string[] }
export const emptyState = (): BankState => ({ schema: 1, added: [], edits: {}, deleted: [] });
export const REVIEWER = 'Giáo viên phụ trách';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sane = (q: unknown): q is Question => isObj(q) && typeof q.questionId === 'string' && Array.isArray(q.options) && q.options.length === 4;

/** Đọc dữ liệu đã lưu, kể cả bản cũ hoặc thiếu trường. Không bao giờ ném lỗi. */
export function migrate(raw: unknown): BankState {
  if (!isObj(raw)) return emptyState();
  return {
    schema: 1,
    added: Array.isArray(raw.added) ? raw.added.filter(sane) : [],
    edits: isObj(raw.edits) ? Object.fromEntries(Object.entries(raw.edits).filter(([, v]) => sane(v))) as Record<string, Question> : {},
    deleted: Array.isArray(raw.deleted) ? raw.deleted.filter((x): x is string => typeof x === 'string') : [],
  };
}

/** Ngân hàng thực tế = câu có sẵn (trừ câu đã xóa, thay bằng bản đã sửa) + câu giáo viên thêm. */
export function effective(builtin: Question[], st: BankState): Question[] {
  const del = new Set(st.deleted);
  return [...builtin.filter((q) => !del.has(q.questionId)).map((q) => st.edits[q.questionId] ?? q), ...st.added];
}

export const stats = (list: Question[]) => ({
  total: list.length,
  approved: list.filter((q) => q.sourceStatus === 'Approved').length,
  pending: list.filter((q) => q.sourceStatus === 'Reviewed').length,
  draft: list.filter((q) => q.sourceStatus === 'Draft').length,
  rejected: list.filter((q) => q.sourceStatus === 'Rejected').length,
});

const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:!?\s]+$/, '').trim();
export const contentKey = (q: Pick<Question, 'question' | 'options'>) =>
  `${norm(q.question)}||${q.options.map((o) => norm(o.text)).sort().join('|')}`;

/* ---------- Nhập ngân hàng ---------- */
/** Lựa chọn của giáo viên trước khi nhập: dữ liệu trong tệp phải khớp với lựa chọn này. */
export interface ImportTarget { program: Curriculum; semester: number; topicId: string; lessonId: string }
export interface ImportItem {
  index: number; id: string; question?: Question; errors: string[]; warnings: string[];
  problems: { structure: string[]; program: string[]; content: string[] };
  kind: 'valid' | 'invalid' | 'dupId' | 'dupContent'; dupOf?: string; wasApproved: boolean;
}
export interface ImportReport {
  fatal?: string; headerErrors: string[]; items: ImportItem[];
  counts: { total: number; valid: number; invalid: number; dupId: number; dupContent: number; resetApproved: number };
}
const none = { structure: [] as string[], program: [] as string[], content: [] as string[] };
const noItems = (fatal: string): ImportReport => ({ fatal, headerErrors: [], items: [], counts: { total: 0, valid: 0, invalid: 0, dupId: 0, dupContent: 0, resetApproved: 0 } });

function syntaxMessage(text: string, e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  const pos = /position (\d+)/.exec(msg);
  if (!pos) return /end of JSON|Unexpected end/i.test(msg) ? 'JSON bị thiếu phần cuối (thiếu dấu đóng } hoặc ]).' : `JSON sai cú pháp: ${msg}`;
  const at = Math.min(Number(pos[1]), text.length);
  const before = text.slice(0, at).split('\n');
  const line = before.length, col = before[before.length - 1].length + 1;
  const snippet = text.split('\n')[line - 1].trim().slice(0, 80);
  return `JSON sai cú pháp tại dòng ${line}, cột ${col}: "${snippet}". Thường do thiếu hoặc thừa dấu phẩy, ngoặc hoặc dấu nháy kép.`;
}

const MATCH: [string, string][] = [['grade', 'khối lớp'], ['bookId', 'bộ sách'], ['semester', 'học kỳ'], ['topicId', 'chủ đề'], ['lessonId', 'bài học']];

export function parseImport(text: string, target: ImportTarget, existing: Question[], at = new Date().toISOString()): ImportReport {
  if (!text.trim()) return noItems('Chưa có nội dung. Hãy chọn tệp hoặc dán JSON vào ô.');
  let data: unknown;
  try { data = JSON.parse(text); } catch (e) { return noItems(syntaxMessage(text, e)); }
  const want: Record<string, unknown> = { grade: target.program.grade, bookId: target.program.bookId, semester: target.semester, topicId: target.topicId, lessonId: target.lessonId };
  const lesson = target.program.topics.find((t) => t.topicId === target.topicId)?.lessons.find((l) => l.lessonId === target.lessonId);
  let list: unknown[]; const headerErrors: string[] = [];
  const checkHeader = (h: Record<string, unknown>, where: string) => {
    for (const [k, label] of MATCH) if (h[k] !== undefined && h[k] !== want[k]) headerErrors.push(`${where}: ${label} trong tệp là "${String(h[k])}" nhưng thầy/cô đã chọn "${String(want[k])}". Phần mềm không tự chuyển sang mục khác.`);
  };
  if (Array.isArray(data)) list = data;
  else if (isObj(data) && Array.isArray(data.questions)) {
    list = data.questions;
    checkHeader(isObj(data.curriculum) ? data.curriculum : data, 'Thông tin chung của tệp');
  } else return noItems('Không nhận ra định dạng. Cần một danh sách câu hỏi [...] hoặc một đối tượng có mục "questions".');
  if (!list.length) return noItems('Tệp không có câu hỏi nào.');

  const ids = new Set(existing.map((q) => q.questionId));
  const keys = new Map(existing.map((q) => [contentKey(q), q.questionId]));
  const items: ImportItem[] = list.map((raw, index) => {
    const base = { index, errors: [] as string[], warnings: [] as string[], wasApproved: false };
    if (!isObj(raw)) return { ...base, id: `(câu ${index + 1})`, problems: { ...none, structure: ['không phải một câu hỏi.'] }, kind: 'invalid' as const, errors: ['không phải một câu hỏi.'] };
    const rawId = raw.questionId ?? raw.id;
    const id = typeof rawId === 'string' ? rawId.trim() : '';
    const label = id || `(câu ${index + 1})`;
    const own = { grade: raw.grade, bookId: raw.bookId, semester: raw.semester, topicId: raw.topicId, lessonId: raw.lessonId } as Record<string, unknown>;
    const draft: Record<string, unknown> = {
      questionId: id, bookId: raw.bookId ?? want.bookId, grade: raw.grade ?? want.grade, semester: raw.semester ?? want.semester,
      topicId: raw.topicId ?? want.topicId, lessonId: raw.lessonId ?? want.lessonId,
      knowledgePoint: raw.knowledgePoint ?? lesson?.title,
      difficulty: raw.difficulty, questionType: raw.questionType ?? 'multiple-choice',
      question: typeof raw.question === 'string' ? raw.question.trim() : raw.question, options: raw.options,
      correctAnswer: raw.correctAnswer, explanation: raw.explanation, hint: raw.hint, image: raw.image, sourceStatus: 'Reviewed',
    };
    for (const k of Object.keys(draft)) if (draft[k] === undefined || draft[k] === null) delete draft[k];
    const problems = validateDetailed(draft, target.program, { levels: DIFFICULTIES });
    for (const [k, lab] of MATCH) if (own[k] !== undefined && own[k] !== want[k]) problems.program.push(`${lab} "${String(own[k])}" khác lựa chọn "${String(want[k])}".`);
    if (headerErrors.length) problems.program.push('không nhập vì thông tin chung của tệp không khớp lựa chọn.');
    const errors = [...problems.structure, ...problems.program, ...problems.content];
    const warnings = typeof draft.hint === 'string' && draft.hint.trim() ? [] : ['chưa có gợi ý.'];
    const wasApproved = (raw.status ?? raw.sourceStatus) === 'Approved';
    if (errors.length) return { index, id: label, errors, warnings, problems, wasApproved, kind: 'invalid' as const };
    const question = { ...(draft as unknown as Question), createdAt: at };
    if (ids.has(id)) return { index, id, question, errors, warnings, problems, wasApproved, kind: 'dupId' as const, dupOf: id };
    const key = contentKey(question);
    const same = keys.get(key);
    if (same) return { index, id, question, errors, warnings, problems, wasApproved, kind: 'dupContent' as const, dupOf: same };
    ids.add(id); keys.set(key, id);
    return { index, id, question, errors, warnings, problems, wasApproved, kind: 'valid' as const };
  });
  const n = (k: ImportItem['kind']) => items.filter((i) => i.kind === k).length;
  return { headerErrors, items, counts: { total: items.length, valid: n('valid'), invalid: n('invalid'), dupId: n('dupId'), dupContent: n('dupContent'), resetApproved: items.filter((i) => i.kind === 'valid' && i.wasApproved).length } };
}

/** Chỉ thêm các câu hợp lệ; mọi câu đều vào ở trạng thái Chờ duyệt. */
export function applyImport(st: BankState, report: ImportReport): BankState {
  const add = report.items.filter((i) => i.kind === 'valid' && i.question).map((i) => ({ ...i.question!, sourceStatus: 'Reviewed' as const }));
  return add.length ? { ...st, added: [...st.added, ...add] } : st;
}

/** Nạp bộ câu gồm nhiều bài: chia theo bài rồi kiểm từng bài như khi nhập tay. */
export function importPack(st: BankState, list: Question[], program: Curriculum, existing: Question[], at = new Date().toISOString()) {
  const groups = new Map<string, Question[]>();
  for (const q of list) groups.set(q.lessonId, [...(groups.get(q.lessonId) ?? []), q]);
  let state = st, added = 0, seen = existing; const errors: string[] = [];
  for (const [lessonId, questions] of groups) {
    const report = parseImport(JSON.stringify(questions), { program, semester: questions[0].semester, topicId: questions[0].topicId, lessonId }, seen, at);
    for (const i of report.items) if (i.kind === 'invalid') errors.push(`${i.id}: ${i.errors.join(' ')}`);
    state = applyImport(state, report); added += report.counts.valid;
    seen = [...seen, ...report.items.filter((i) => i.kind === 'valid').map((i) => i.question!)];
  }
  return { state, added, skipped: list.length - added, errors };
}

/* ---------- Tạo, sửa, duyệt, xóa ---------- */
const SUBSTANCE: (keyof Question)[] = ['question', 'options', 'correctAnswer', 'explanation', 'hint', 'image', 'lessonId', 'topicId', 'semester', 'difficulty', 'knowledgePoint'];
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function put(st: BankState, q: Question): BankState {
  return st.added.some((a) => a.questionId === q.questionId)
    ? { ...st, added: st.added.map((a) => (a.questionId === q.questionId ? q : a)) }
    : { ...st, edits: { ...st.edits, [q.questionId]: q } };
}

export function addQuestion(st: BankState, q: Question, at: string): BankState {
  return { ...st, added: [...st.added, { ...q, sourceStatus: q.sourceStatus === 'Draft' ? 'Draft' : 'Reviewed', createdAt: at, updatedAt: at, reviewedBy: undefined, reviewedAt: undefined, rejectReason: undefined }] };
}

/** Sửa câu hỏi. Câu đã duyệt mà bị sửa nội dung, đáp án... thì quay về Chờ duyệt. */
export function editQuestion(st: BankState, before: Question, after: Question, at: string): BankState {
  const changed = SUBSTANCE.some((k) => !same(before[k], after[k]));
  const statusWanted: SourceStatus = after.sourceStatus === 'Draft' ? 'Draft' : 'Reviewed';
  if (!changed && before.sourceStatus === 'Approved') return st;
  if (!changed && before.sourceStatus === statusWanted) return st;
  const next: Question = { ...after, questionId: before.questionId, createdAt: before.createdAt, updatedAt: at };
  if (before.sourceStatus === 'Approved') { next.sourceStatus = 'Reviewed'; } else next.sourceStatus = statusWanted;
  delete next.reviewedBy; delete next.reviewedAt; delete next.rejectReason;
  return put(st, next);
}

type Change = { from: SourceStatus[]; to: SourceStatus };
function transition(st: BankState, list: Question[], ids: string[], rule: Change, patch: (q: Question) => Question) {
  const want = new Set(ids); let next = st; let changed = 0;
  for (const q of list) if (want.has(q.questionId) && rule.from.includes(q.sourceStatus)) { next = put(next, patch({ ...q, sourceStatus: rule.to })); changed++; }
  return { state: next, changed };
}
const clean = (q: Question) => { const { reviewedBy, reviewedAt, rejectReason, ...rest } = q; void reviewedBy; void reviewedAt; void rejectReason; return rest as Question; };

/** Chỉ câu đang Chờ duyệt mới được duyệt; chỉ gọi khi giáo viên đã xác nhận. */
export const approve = (st: BankState, list: Question[], ids: string[], at: string) =>
  transition(st, list, ids, { from: ['Reviewed'], to: 'Approved' }, (q) => ({ ...clean(q), sourceStatus: 'Approved', reviewedBy: REVIEWER, reviewedAt: at, updatedAt: at }));
export const reject = (st: BankState, list: Question[], ids: string[], reason: string, at: string) =>
  transition(st, list, ids, { from: ['Reviewed', 'Draft'], to: 'Rejected' }, (q) => ({ ...clean(q), sourceStatus: 'Rejected', rejectReason: reason.trim(), updatedAt: at }));
export const revoke = (st: BankState, list: Question[], ids: string[], at: string) =>
  transition(st, list, ids, { from: ['Approved'], to: 'Reviewed' }, (q) => ({ ...clean(q), sourceStatus: 'Reviewed', updatedAt: at }));

export function removeQuestions(st: BankState, list: Question[], ids: string[]) {
  const want = new Set(ids); const present = list.filter((q) => want.has(q.questionId));
  const addedIds = new Set(st.added.map((q) => q.questionId));
  const edits = { ...st.edits };
  const deleted = [...st.deleted];
  for (const q of present) if (!addedIds.has(q.questionId)) { deleted.push(q.questionId); delete edits[q.questionId]; }
  return { state: { ...st, added: st.added.filter((q) => !want.has(q.questionId)), edits, deleted }, changed: present.length };
}

/* ---------- Lọc và xuất ---------- */
export interface Filter { grade?: number; bookId?: string; semester?: number; topicId?: string; lessonId?: string; difficulty?: string; status?: string; text?: string }
export function filterQuestions(list: Question[], f: Filter): Question[] {
  const t = f.text ? norm(f.text) : '';
  return list.filter((q) =>
    (!f.grade || q.grade === f.grade) && (!f.bookId || q.bookId === f.bookId) && (!f.semester || q.semester === f.semester) &&
    (!f.topicId || q.topicId === f.topicId) && (!f.lessonId || q.lessonId === f.lessonId) &&
    (!f.difficulty || q.difficulty === f.difficulty) && (!f.status || q.sourceStatus === f.status) &&
    (!t || norm(q.question).includes(t) || q.questionId.toLowerCase().includes(t)));
}
export const exportPayload = (list: Question[], at: string) => ({ app: 'math-adventure', schema: 1, exportedAt: at, count: list.length, questions: list });

/** Mã gợi ý cho câu mới của bài: số lớn nhất hiện có + 1. */
export function nextId(list: Question[], lessonId: string): string {
  const re = new RegExp(`^${lessonId.replace(/[^\w-]/g, '')}-q?(\\d+)$`);
  const max = list.reduce((m, q) => { const r = re.exec(q.questionId); return r ? Math.max(m, Number(r[1])) : m; }, 0);
  return `${lessonId}-q${String(max + 1).padStart(2, '0')}`;
}
