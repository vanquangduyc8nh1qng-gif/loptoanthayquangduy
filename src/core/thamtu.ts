/**
 * Game “Thám tử Toán học” – bộ máy vận hành chung (không phụ thuộc React, không đụng IndexedDB).
 * Dữ liệu 10 vụ án nằm ở `thamtu-cases.ts`; ở đây chỉ có kiểu dữ liệu, kiểm tra hợp lệ, luật chơi, tính sao,
 * mở khóa, huy hiệu, lượt chơi (snapshot) và phần lưu tiến trình thuần (migrate/commit).
 */
import type { Difficulty, Question } from './types';
import { poolForLevels, type Pool, type Scope } from './dinhtoan';
import type { Registry } from './programs';

export { describeScope, scopeKey, type Scope, type Pool } from './dinhtoan';

export const TT = { cases: 10, slotsPerCase: 5, conclusions: 3, historyCap: 200, runSchema: 1 } as const;
export const TT_KEY = 'math-adventure.thamtu.v1';

/* ====================== Dữ liệu vụ án ====================== */
export type Phase = 'collect' | 'analyze' | 'complete';
export const PHASE_NAME: Record<Phase, string> = { collect: 'Thu thập chứng cứ', analyze: 'Phân tích manh mối', complete: 'Hoàn thiện hồ sơ' };
export type Profile = 'easy' | 'standard' | 'hard';

export interface CaseCharacter { id: string; name: string; role: string; icon: string }
export interface QuestionSlot { slotId: string; phase: Phase; task: string; levels: Difficulty[]; clueId: string }
export interface Clue { clueId: string; order: number; slotId: string; title: string; text: string; icon: string }
export interface Conclusion { id: string; text: string; summary: string; reason: string; correct: boolean }
export interface CaseData {
  caseId: string; order: number; dataVersion: number; status: 'ready' | 'draft';
  title: string; subtitle: string; description: string; story: string; location: string;
  characters: CaseCharacter[]; objective: string; difficultyProfile: Profile; artKey: string;
  questionSlots: QuestionSlot[]; clues: Clue[]; conclusions: Conclusion[]; correctConclusionId: string;
  feedback: { success: string; hint: string };
}

/** Mức độ câu hỏi cho từng vị trí theo “hồ sơ độ khó” của vụ án (giáo viên có thể đổi ở dữ liệu, không cần sửa bộ máy). */
export const PROFILE_LEVELS: Record<Profile, Difficulty[][]> = {
  easy: [['Nhận biết'], ['Nhận biết', 'Cơ bản'], ['Cơ bản'], ['Cơ bản', 'Thông hiểu'], ['Thông hiểu', 'Vận dụng']],
  standard: [['Nhận biết', 'Cơ bản'], ['Cơ bản'], ['Thông hiểu'], ['Thông hiểu', 'Vận dụng'], ['Vận dụng']],
  hard: [['Cơ bản', 'Thông hiểu'], ['Thông hiểu'], ['Thông hiểu', 'Vận dụng'], ['Vận dụng'], ['Vận dụng', 'Vận dụng cao']],
};
export const PHASES: Phase[] = ['collect', 'collect', 'analyze', 'analyze', 'complete'];

/** Trả về danh sách lỗi của một vụ án (rỗng = hợp lệ). Không ném lỗi, kể cả khi dữ liệu sai cấu trúc. */
export function validateCase(raw: unknown): string[] {
  const p: string[] = []; const c = raw as Partial<CaseData> | null;
  if (!c || typeof c !== 'object') return ['dữ liệu vụ án không đúng cấu trúc'];
  const txt = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
  if (!txt(c.caseId)) p.push('thiếu mã vụ án (caseId)');
  if (typeof c.order !== 'number' || !Number.isInteger(c.order) || c.order < 1) p.push('thiếu số thứ tự vụ án');
  for (const f of ['title', 'subtitle', 'description', 'story', 'location', 'objective', 'artKey'] as const) if (!txt(c[f])) p.push(`thiếu nội dung “${f}”`);
  if (!Array.isArray(c.characters) || c.characters.length === 0) p.push('thiếu nhân vật'); else c.characters.forEach((x, i) => { if (!x || !txt(x.id) || !txt(x.name) || !txt(x.role)) p.push(`nhân vật ${i + 1} thiếu thông tin`); });
  const slots = Array.isArray(c.questionSlots) ? c.questionSlots : [];
  const clues = Array.isArray(c.clues) ? c.clues : [];
  const cons = Array.isArray(c.conclusions) ? c.conclusions : [];
  if (slots.length !== TT.slotsPerCase) p.push(`cần đúng ${TT.slotsPerCase} vị trí câu hỏi (đang có ${slots.length})`);
  if (clues.length !== TT.slotsPerCase) p.push(`cần đúng ${TT.slotsPerCase} chứng cứ (đang có ${clues.length})`);
  if (cons.length !== TT.conclusions) p.push(`cần đúng ${TT.conclusions} phương án kết luận (đang có ${cons.length})`);
  const dup = (ids: string[], what: string) => { if (new Set(ids).size !== ids.length) p.push(`${what} bị trùng`); };
  dup(slots.map((s) => String(s?.slotId)), 'mã vị trí câu hỏi'); dup(clues.map((x) => String(x?.clueId)), 'mã chứng cứ'); dup(cons.map((x) => String(x?.id)), 'mã kết luận');
  slots.forEach((s, i) => {
    if (!s || !txt(s.slotId) || !txt(s.task) || !txt(s.clueId)) p.push(`vị trí câu hỏi ${i + 1} thiếu thông tin`);
    else {
      if (!['collect', 'analyze', 'complete'].includes(s.phase)) p.push(`vị trí ${s.slotId} sai giai đoạn`);
      if (!Array.isArray(s.levels) || s.levels.length === 0) p.push(`vị trí ${s.slotId} chưa có mức độ câu hỏi`);
      const cl = clues.find((x) => x?.clueId === s.clueId);
      if (!cl) p.push(`vị trí ${s.slotId} không liên kết được với chứng cứ`); else if (cl.slotId !== s.slotId) p.push(`chứng cứ ${cl.clueId} không trỏ ngược về vị trí ${s.slotId}`);
    }
  });
  clues.forEach((x, i) => {
    if (!x || !txt(x.clueId) || !txt(x.title) || !txt(x.text) || !txt(x.icon)) p.push(`chứng cứ ${i + 1} thiếu nội dung`);
    else if (!slots.some((s) => s?.slotId === x.slotId)) p.push(`chứng cứ ${x.clueId} không gắn với vị trí câu hỏi nào`);
  });
  if (new Set(clues.map((x) => x?.order)).size !== clues.length) p.push('thứ tự hiển thị chứng cứ bị trùng');
  cons.forEach((x, i) => { if (!x || !txt(x.id) || !txt(x.text) || !txt(x.summary) || !txt(x.reason) || typeof x.correct !== 'boolean') p.push(`kết luận ${i + 1} thiếu nội dung`); });
  const nCorrect = cons.filter((x) => x?.correct === true).length;
  if (nCorrect === 0) p.push('không có kết luận đúng'); else if (nCorrect > 1) p.push('có nhiều hơn một kết luận đúng');
  else if (c.correctConclusionId !== cons.find((x) => x.correct)?.id) p.push('correctConclusionId không khớp kết luận đúng');
  if (!c.feedback || !txt(c.feedback.success) || !txt(c.feedback.hint)) p.push('thiếu lời phản hồi vụ án');
  return p;
}
export interface CaseSetReport { valid: CaseData[]; problems: { caseId: string; order: number; problems: string[] }[]; missingOrders: number[] }
/** Kiểm tra cả bộ vụ án: vụ án lỗi bị loại và báo rõ nguyên nhân, các vụ án còn lại vẫn dùng được. */
export function validateCaseSet(list: unknown[]): CaseSetReport {
  const valid: CaseData[] = []; const problems: CaseSetReport['problems'] = []; const seen = new Set<string>(); const seenOrder = new Set<number>();
  for (const raw of Array.isArray(list) ? list : []) {
    const c = raw as CaseData; const pr = validateCase(raw);
    if (c && typeof c.caseId === 'string' && seen.has(c.caseId)) pr.push(`trùng mã vụ án ${c.caseId}`);
    if (c && typeof c.order === 'number' && seenOrder.has(c.order)) pr.push(`trùng số thứ tự ${c.order}`);
    if (c && typeof c.caseId === 'string') seen.add(c.caseId); if (c && typeof c.order === 'number') seenOrder.add(c.order);
    if (pr.length) problems.push({ caseId: String(c?.caseId ?? '?'), order: Number(c?.order ?? 0), problems: pr }); else valid.push(c);
  }
  valid.sort((a, b) => a.order - b.order);
  const missingOrders = Array.from({ length: TT.cases }, (_, i) => i + 1).filter((n) => !valid.some((c) => c.order === n));
  return { valid, problems, missingOrders };
}

/* ====================== Tính sao (một hàm duy nhất) ====================== */
/** Sao theo số câu đúng LẦN ĐẦU và kết luận LẦN ĐẦU. Kết luận lần đầu sai → 0 sao; chọn lại không đổi kết quả này. */
export function starsFor(firstCorrect: number, firstConclusionCorrect: boolean): number {
  if (!firstConclusionCorrect) return 0;
  if (firstCorrect >= 5) return 3;
  if (firstCorrect >= 3) return 2;
  if (firstCorrect >= 1) return 1;
  return 0;
}

/* ====================== Câu hỏi (adapter dùng ngân hàng sẵn có) ====================== */
export interface SlotPool extends Pool { slotId: string }
export const slotPools = (qs: Question[], reg: Registry, scope: Scope, c: CaseData): SlotPool[] =>
  c.questionSlots.map((s) => ({ slotId: s.slotId, ...poolForLevels(qs, reg, scope, s.levels, 1) }));

/** Ghép mỗi vị trí với một câu khác nhau (thuật toán đường tăng, thứ tự ứng viên đã xáo trộn, câu mới ưu tiên trước). */
export function matchSlots(pools: Question[][], rng: () => number, avoidIds: string[] = []): { assigned: (string | null)[]; size: number } {
  const avoid = new Set(avoidIds);
  const cand = pools.map((p) => { const s = shuffle(p, rng); return [...s.filter((q) => !avoid.has(q.questionId)), ...s.filter((q) => avoid.has(q.questionId))].map((q) => q.questionId); });
  const owner = new Map<string, number>();
  const tryAssign = (i: number, seen: Set<string>): boolean => {
    for (const id of cand[i]) {
      if (seen.has(id)) continue; seen.add(id);
      const o = owner.get(id);
      if (o === undefined || tryAssign(o, seen)) { owner.set(id, i); return true; }
    }
    return false;
  };
  let size = 0; for (let i = 0; i < cand.length; i++) if (tryAssign(i, new Set())) size++;
  const assigned: (string | null)[] = cand.map(() => null); owner.forEach((i, id) => { assigned[i] = id; });
  return { assigned, size };
}
function shuffle<T>(a: T[], rng: () => number): T[] { const s = [...a]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }

export interface Readiness { caseId: string; slots: { slotId: string; task: string; levelText: string; valid: number; invalid: { questionId: string; reason: string }[] }[]; matched: number; ready: boolean; missing: number }
/** Vụ án chơi được khi ghép đủ 5 câu khác nhau cho 5 vị trí. `missing` = số vị trí còn thiếu câu (có tính cả trường hợp các vị trí tranh nhau cùng ít câu). */
export function readiness(qs: Question[], reg: Registry, scope: Scope, c: CaseData): Readiness {
  const pools = slotPools(qs, reg, scope, c);
  const m = matchSlots(pools.map((p) => p.valid), () => 0.5);
  return { caseId: c.caseId, slots: pools.map((p, i) => ({ slotId: p.slotId, task: c.questionSlots[i].task, levelText: c.questionSlots[i].levels.join(', '), valid: p.valid.length, invalid: p.invalid })), matched: m.size, ready: m.size === TT.slotsPerCase, missing: TT.slotsPerCase - m.size };
}

/* ====================== Lượt chơi + snapshot ====================== */
export interface SnapQuestion { slotId: string; clueId: string; questionId: string; question: string; options: { id: string; text: string }[]; correctAnswer: string; explanation: string }
export interface SlotAnswer { slotId: string; questionId: string; choice: string; correctAnswer: string; correct: boolean; at: string }
export interface ConclusionTry { conclusionId: string; correct: boolean; at: string }
export type RunState = 'asking' | 'feedback' | 'evidence' | 'deduction' | 'deductionFeedback' | 'completed';
export interface RunResult { correct: number; firstConclusionCorrect: boolean; stars: number; clues: number; attempts: number; completedAt: string }
export interface Run {
  schema: 1; runId: string; caseId: string; caseVersion: number; scopeKey: string; startedAt: string;
  caseData: CaseData;            // bản chụp nội dung vụ án lúc bắt đầu
  questions: SnapQuestion[];     // bản chụp 5 câu hỏi lúc bắt đầu (không tải lại từ ngân hàng)
  index: number; state: RunState; paused: boolean;
  answers: SlotAnswer[]; cluesGot: string[]; tries: ConclusionTry[]; result?: RunResult;
}
export type RunEvent =
  | { type: 'answer'; choice: string; at: string } | { type: 'next' }
  | { type: 'conclude'; conclusionId: string; at: string } | { type: 'retry' }
  | { type: 'pause' } | { type: 'resume' };

export function snapshotQuestion(q: Question, slot: QuestionSlot): SnapQuestion {
  return { slotId: slot.slotId, clueId: slot.clueId, questionId: q.questionId, question: q.question, options: q.options.map((o) => ({ id: o.id, text: o.text })), correctAnswer: q.correctAnswer, explanation: q.explanation };
}
export function startRun(c: CaseData, qs: Question[], key: string, runId: string, at: string): Run {
  const snap = c.questionSlots.map((s, i) => snapshotQuestion(qs[i], s));
  return { schema: 1, runId, caseId: c.caseId, caseVersion: c.dataVersion, scopeKey: key, startedAt: at, caseData: JSON.parse(JSON.stringify(c)) as CaseData, questions: snap, index: 0, state: 'asking', paused: false, answers: [], cluesGot: [], tries: [] };
}
/**
 * Máy trạng thái. Mọi sự kiện không hợp lệ với trạng thái hiện tại bị bỏ qua (trả lại đúng đối tượng cũ):
 * bấm đáp án nhiều lần, bấm “Tiếp tục” nhiều lần, trả lời khi tạm dừng, chuyển sang kết luận khi chưa đủ 5 câu, hoàn thành hai lần…
 * Luồng: asking →(answer) feedback →(next) evidence [nhận chứng cứ] →(next) asking câu sau | deduction (sau câu 5)
 * deduction →(conclude sai) deductionFeedback →(retry) deduction;  deduction →(conclude đúng) completed.
 */
export function stepRun(r: Run, e: RunEvent): Run {
  if (r.state === 'completed') return r;
  if (e.type === 'pause') return r.paused ? r : { ...r, paused: true };
  if (e.type === 'resume') return r.paused ? { ...r, paused: false } : r;
  if (r.paused) return r;
  const q = r.questions[r.index];
  switch (e.type) {
    case 'answer': {
      if (r.state !== 'asking' || !q || !q.options.some((o) => o.id === e.choice)) return r;
      if (r.answers.some((a) => a.slotId === q.slotId)) return r;
      return { ...r, state: 'feedback', answers: [...r.answers, { slotId: q.slotId, questionId: q.questionId, choice: e.choice, correctAnswer: q.correctAnswer, correct: e.choice === q.correctAnswer, at: e.at }] };
    }
    case 'next': {
      if (r.state === 'feedback') { // chứng cứ chỉ mở sau khi đã xem phản hồi; mỗi chứng cứ chỉ mở một lần
        const got = r.cluesGot.includes(q.clueId) ? r.cluesGot : [...r.cluesGot, q.clueId];
        return { ...r, state: 'evidence', cluesGot: got };
      }
      if (r.state === 'evidence') {
        if (r.index + 1 < r.questions.length) return { ...r, index: r.index + 1, state: 'asking' };
        return r.answers.length === TT.slotsPerCase && r.cluesGot.length === TT.slotsPerCase ? { ...r, state: 'deduction' } : r;
      }
      return r;
    }
    case 'conclude': {
      if (r.state !== 'deduction' || r.answers.length !== TT.slotsPerCase) return r;
      const con = r.caseData.conclusions.find((c) => c.id === e.conclusionId);
      if (!con || r.tries.some((t) => t.conclusionId === con.id)) return r;
      const ok = con.id === r.caseData.correctConclusionId; // so sánh bằng ID ổn định, không so chuỗi
      const tries = [...r.tries, { conclusionId: con.id, correct: ok, at: e.at }];
      if (!ok) return { ...r, tries, state: 'deductionFeedback' };
      const correct = r.answers.filter((a) => a.correct).length, first = tries[0].correct;
      return { ...r, tries, state: 'completed', result: { correct, firstConclusionCorrect: first, stars: starsFor(correct, first), clues: r.cluesGot.length, attempts: tries.length, completedAt: e.at } };
    }
    case 'retry': return r.state === 'deductionFeedback' ? { ...r, state: 'deduction' } : r;
  }
}
export const runCorrect = (r: Run) => r.answers.filter((a) => a.correct).length;

/** Kiểm tra lượt chơi đọc lên từ bộ nhớ. Trả về lý do nếu hỏng/không tương thích (không bao giờ tự coi là hoàn thành). */
export function runProblem(r: unknown): string | null {
  const x = r as Run | null;
  if (!x || typeof x !== 'object') return 'lượt chơi không đúng cấu trúc';
  if (x.schema !== 1) return 'lượt chơi thuộc phiên bản dữ liệu không tương thích';
  if (typeof x.runId !== 'string' || typeof x.caseId !== 'string' || typeof x.scopeKey !== 'string') return 'lượt chơi thiếu mã nhận dạng';
  if (!x.caseData || validateCase(x.caseData).length) return 'bản chụp vụ án trong lượt chơi bị thiếu hoặc hỏng';
  if (x.caseData.caseId !== x.caseId) return 'mã vụ án không khớp bản chụp';
  if (!Array.isArray(x.questions) || x.questions.length !== TT.slotsPerCase) return 'bản chụp câu hỏi không đủ 5 câu';
  const slotIds = x.caseData.questionSlots.map((s) => s.slotId);
  for (let i = 0; i < x.questions.length; i++) {
    const q = x.questions[i];
    if (!q || q.slotId !== slotIds[i] || !Array.isArray(q.options) || q.options.length !== 4 || !q.options.some((o) => o.id === q.correctAnswer) || typeof q.question !== 'string' || !q.question.trim() || typeof q.explanation !== 'string') return `câu hỏi ${i + 1} trong bản chụp bị hỏng`;
  }
  if (!['asking', 'feedback', 'evidence', 'deduction', 'deductionFeedback', 'completed'].includes(x.state)) return 'trạng thái lượt chơi không hợp lệ';
  if (!Array.isArray(x.answers) || !Array.isArray(x.cluesGot) || !Array.isArray(x.tries) || typeof x.index !== 'number' || x.index < 0 || x.index >= TT.slotsPerCase) return 'tiến trình lượt chơi bị hỏng';
  const done = x.answers.length;
  const expect = x.state === 'asking' ? x.index : x.state === 'feedback' || x.state === 'evidence' ? x.index + 1 : TT.slotsPerCase;
  if (done !== expect) return 'số câu đã trả lời không khớp trạng thái';
  if (['deduction', 'deductionFeedback', 'completed'].includes(x.state) && x.cluesGot.length !== TT.slotsPerCase) return 'chưa đủ chứng cứ mà đã ở bước kết luận';
  if (x.state === 'completed' && (!x.result || !x.tries.length || !x.tries[x.tries.length - 1].correct)) return 'lượt đã hoàn thành nhưng thiếu kết quả';
  return null;
}

/* ====================== Tiến trình ====================== */
export interface CaseBest { completed: boolean; bestStars: number; bestCorrect: number; firstConclusionOk: boolean; completedAt: string; plays: number }
export interface Progress { cases: Record<string, CaseBest>; badges: string[] }
export interface PlayRecord { runId: string; at: string; scopeKey: string; caseId: string; correct: number; firstConclusionCorrect: boolean; attempts: number; stars: number }
export interface ThamTuState { schema: 1; scope: Scope | null; scopeSetAt?: string; progress: Record<string, Progress>; history: PlayRecord[]; lastIds: Record<string, string[]>; inProgress: Run | null }
export const emptyThamTu = (): ThamTuState => ({ schema: 1, scope: null, progress: {}, history: [], lastIds: {}, inProgress: null });
export const emptyProgress = (): Progress => ({ cases: {}, badges: [] });

export const BADGES = [
  { id: 'tap-su', name: 'Thám tử tập sự', how: 'Hoàn thành vụ án đầu tiên' },
  { id: 'mat-tinh', name: 'Mắt tinh tường', how: 'Thu thập đủ 5 chứng cứ trong một vụ án' },
  { id: 'suy-luan', name: 'Nhà suy luận', how: 'Đạt 3 sao trong một vụ án' },
  { id: 'xuat-sac', name: 'Thám tử xuất sắc', how: 'Hoàn thành 5 vụ án' },
  { id: 'huyen-thoai', name: 'Huyền thoại phá án', how: 'Hoàn thành cả 10 vụ án' },
] as const;
export const badgeName = (id: string) => BADGES.find((b) => b.id === id)?.name ?? id;

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
export function migrateThamTu(raw: unknown): ThamTuState {
  const r = raw as Partial<ThamTuState> | null;
  if (!r || typeof r !== 'object' || r.schema !== 1) return emptyThamTu();
  const sc = r.scope as Scope | null | undefined;
  const scope = sc && isNum(sc.grade) && typeof sc.bookId === 'string' ? { grade: sc.grade, bookId: sc.bookId, ...(sc.semester === 1 || sc.semester === 2 ? { semester: sc.semester } : {}), ...(sc.topicId ? { topicId: String(sc.topicId) } : {}), ...(sc.lessonId ? { lessonId: String(sc.lessonId) } : {}) } as Scope : null;
  const ids = new Set(BADGES.map((b) => b.id));
  const progress: ThamTuState['progress'] = {};
  for (const [k, v] of Object.entries(r.progress && typeof r.progress === 'object' ? r.progress : {})) {
    const p = (v ?? {}) as Partial<Progress>; const cases: Record<string, CaseBest> = {};
    for (const [id, b] of Object.entries((p.cases ?? {}) as Record<string, Partial<CaseBest>>))
      if (/^[a-z0-9-]+$/.test(id) && b && typeof b === 'object' && isNum(b.bestStars) && isNum(b.bestCorrect))
        cases[id] = { completed: b.completed === true, bestStars: Math.max(0, Math.min(3, b.bestStars)), bestCorrect: Math.max(0, Math.min(5, b.bestCorrect)), firstConclusionOk: b.firstConclusionOk === true, completedAt: typeof b.completedAt === 'string' ? b.completedAt : '', plays: isNum(b.plays) ? b.plays : 0 };
    progress[k] = { cases, badges: Array.isArray(p.badges) ? [...new Set(p.badges.filter((x): x is string => typeof x === 'string' && ids.has(x as never)))] : [] };
  }
  const history = (Array.isArray(r.history) ? r.history : []).filter((h): h is PlayRecord => !!h && typeof h.runId === 'string' && typeof h.caseId === 'string' && isNum(h.correct)).slice(-TT.historyCap);
  // Lượt dở được giữ nguyên để giao diện báo lỗi rõ ràng nếu hỏng (runProblem); không tự bỏ, không tự hoàn thành.
  const ip = r.inProgress as Run | null | undefined;
  const inProgress = ip && typeof ip === 'object' && typeof ip.runId === 'string' ? ip : null;
  return { schema: 1, scope, ...(typeof r.scopeSetAt === 'string' ? { scopeSetAt: r.scopeSetAt } : {}), progress, history, lastIds: r.lastIds && typeof r.lastIds === 'object' ? r.lastIds : {}, inProgress };
}

export const progressOf = (st: ThamTuState, key: string): Progress => st.progress[key] ?? emptyProgress();
export const caseBest = (st: ThamTuState, key: string, caseId: string): CaseBest | undefined => progressOf(st, key).cases[caseId];
export const caseDone = (st: ThamTuState, key: string, caseId: string) => !!caseBest(st, key, caseId)?.completed;
export type CaseStatus = 'locked' | 'unlocked' | 'completed';
/** Vụ án 1 mở sẵn; vụ án n mở khi vụ án n−1 (theo thứ tự trong bộ dữ liệu) ĐÃ HOÀN THÀNH. Không xét sao. Dữ liệu thiếu → vẫn khóa (không mở tràn). */
export function caseStatus(st: ThamTuState, key: string, all: readonly { caseId: string; order: number }[], caseId: string): CaseStatus {
  if (caseDone(st, key, caseId)) return 'completed';
  const sorted = [...all].sort((a, b) => a.order - b.order); const i = sorted.findIndex((c) => c.caseId === caseId);
  if (i < 0) return 'locked';
  return i === 0 || caseDone(st, key, sorted[i - 1].caseId) ? 'unlocked' : 'locked';
}
export function totals(st: ThamTuState, key: string, all: readonly { caseId: string }[]) {
  const p = progressOf(st, key); const mine = all.map((c) => p.cases[c.caseId]).filter((b): b is CaseBest => !!b);
  const completed = mine.filter((b) => b.completed).length;
  return { completed, stars: mine.reduce((a, b) => a + b.bestStars, 0), maxStars: all.length * 3, badges: p.badges, allDone: all.length > 0 && completed === all.length };
}

/** Thành tích tốt hơn? Thứ tự: sao → số câu đúng lần đầu → kết luận đúng lần đầu. Nếu bằng nhau thì GIỮ thành tích cũ (ổn định, không ghi đè). */
export function isBetter(a: { stars: number; correct: number; firstOk: boolean }, b: { stars: number; correct: number; firstOk: boolean }): boolean {
  if (a.stars !== b.stars) return a.stars > b.stars;
  if (a.correct !== b.correct) return a.correct > b.correct;
  if (a.firstOk !== b.firstOk) return a.firstOk;
  return false;
}
export function setScope(st: ThamTuState, scope: Scope | null, at: string): ThamTuState {
  return JSON.stringify(st.scope) === JSON.stringify(scope) ? st : { ...st, scope, scopeSetAt: at, inProgress: null };
}
export const saveRun = (st: ThamTuState, run: Run | null): ThamTuState => (st.inProgress === run ? st : { ...st, inProgress: run });

function earnedBadges(p: Progress, totalCases: number, run: Run): string[] {
  const done = Object.values(p.cases).filter((c) => c.completed).length, e: string[] = [];
  if (done >= 1) e.push('tap-su');
  if (run.cluesGot.length === TT.slotsPerCase) e.push('mat-tinh');
  if (Object.values(p.cases).some((c) => c.completed && c.bestStars === 3)) e.push('suy-luan');
  if (done >= 5) e.push('xuat-sac');
  if (done >= totalCases && totalCases > 0) e.push('huyen-thoai');
  return e;
}
/**
 * Ghi kết quả một lượt đã hoàn thành. Idempotent theo runId (ghi lại nhiều lần không tạo thành tích trùng).
 * `totalCases` = số vụ án của bộ dữ liệu (10). Huy hiệu đã nhận không bao giờ bị thu hồi.
 */
export function commitRun(st: ThamTuState, run: Run, totalCases: number = TT.cases): ThamTuState {
  if (run.state !== 'completed' || !run.result || runProblem(run)) return st;
  if (st.history.some((h) => h.runId === run.runId)) return st;
  const res = run.result, cur = progressOf(st, run.scopeKey), prev = cur.cases[run.caseId];
  const incoming = { stars: res.stars, correct: res.correct, firstOk: res.firstConclusionCorrect };
  const better = !prev || !prev.completed || isBetter(incoming, { stars: prev.bestStars, correct: prev.bestCorrect, firstOk: prev.firstConclusionOk });
  const cb: CaseBest = better
    ? { completed: true, bestStars: res.stars, bestCorrect: res.correct, firstConclusionOk: res.firstConclusionCorrect, completedAt: prev?.completed ? prev.completedAt : res.completedAt, plays: (prev?.plays ?? 0) + 1 }
    : { ...prev!, plays: prev!.plays + 1 };
  let next: Progress = { ...cur, cases: { ...cur.cases, [run.caseId]: cb } };
  next = { ...next, badges: [...new Set([...next.badges, ...earnedBadges(next, totalCases, run)])] };
  const rec: PlayRecord = { runId: run.runId, at: res.completedAt, scopeKey: run.scopeKey, caseId: run.caseId, correct: res.correct, firstConclusionCorrect: res.firstConclusionCorrect, attempts: res.attempts, stars: res.stars };
  return {
    ...st, inProgress: st.inProgress?.runId === run.runId ? null : st.inProgress,
    progress: { ...st.progress, [run.scopeKey]: next }, history: [...st.history, rec].slice(-TT.historyCap),
    lastIds: { ...st.lastIds, [`${run.scopeKey}#${run.caseId}`]: run.questions.map((q) => q.questionId) },
  };
}
export const newBadges = (before: ThamTuState, after: ThamTuState, key: string) => progressOf(after, key).badges.filter((b) => !progressOf(before, key).badges.includes(b));
