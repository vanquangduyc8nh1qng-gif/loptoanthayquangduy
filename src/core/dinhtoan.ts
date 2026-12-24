import type { Difficulty, Question } from './types';
import { findLessonIn, findProgram, lessonVisible, type Registry } from './programs';

/** Quy tắc cố định của trò chơi “Chinh phục đỉnh Toán học” (không đổi nếu chưa có yêu cầu mới). */
export const DT = {
  questionsPerStage: 3, secondsPerQuestion: 60, pointsPerCorrect: 10, passCorrect: 2, maxStars: 3, historyCap: 200,
} as const;
export const DT_KEY = 'math-adventure.dinhtoan.v1';

export interface StageDef { n: 1 | 2 | 3 | 4 | 5; id: string; name: string; level: Difficulty; feeling: string }
export const STAGES: readonly StageDef[] = [
  { n: 1, id: 'thao-nguyen', name: 'Thảo nguyên tri thức', level: 'Nhận biết', feeling: 'Khởi đầu nhẹ nhàng, thân thiện.' },
  { n: 2, id: 'khu-rung', name: 'Khu rừng huyền bí', level: 'Cơ bản', feeling: 'Bắt đầu có thử thách.' },
  { n: 3, id: 'hang-dong', name: 'Hang động pha lê', level: 'Thông hiểu', feeling: 'Khám phá và tư duy.' },
  { n: 4, id: 'nui-lua', name: 'Vương quốc núi lửa', level: 'Vận dụng', feeling: 'Thử thách khó, cần vận dụng kiến thức.' },
  { n: 5, id: 'thien-dinh', name: 'Thiên đỉnh vinh quang', level: 'Vận dụng cao', feeling: 'Chinh phục đỉnh cao.' },
];
export const MAX_STAGE_SCORE = DT.questionsPerStage * DT.pointsPerCorrect;

/* ---------- Điểm, sao, vượt chặng ---------- */
export const stageScore = (correct: number) => Math.max(0, Math.min(DT.questionsPerStage, correct)) * DT.pointsPerCorrect;
export const passed = (correct: number) => correct >= DT.passCorrect;
export const starsFor = (correct: number) => (correct >= 3 ? 3 : correct === 2 ? 2 : 0);

/* ---------- Phạm vi nội dung do giáo viên đặt ---------- */
export interface Scope { grade: number; bookId: string; semester?: 1 | 2; topicId?: string; lessonId?: string }
export const scopeKey = (s: Scope) => [s.grade, s.bookId, s.semester ?? '', s.topicId ?? '', s.lessonId ?? ''].join('|');

/** Mô tả phạm vi bằng tên (cho giáo viên và học sinh đọc). Trả về null nếu phạm vi không còn trong chương trình. */
export function describeScope(reg: Registry, s: Scope): { text: string; ok: boolean } {
  const p = findProgram(reg, s.grade, s.bookId);
  if (!p) return { text: `Lớp ${s.grade}, bộ sách không còn trong chương trình`, ok: false };
  const parts = [`Lớp ${s.grade}`, p.bookName];
  if (s.semester) parts.push(`Học kỳ ${s.semester}`);
  const t = s.topicId ? p.topics.find((x) => x.topicId === s.topicId) : undefined;
  if (s.topicId) { if (!t) return { text: parts.join(' · ') + ' · chủ đề không còn trong chương trình', ok: false }; parts.push(`Chủ đề ${t.number}. ${t.title}`); }
  const l = s.lessonId && t ? t.lessons.find((x) => x.lessonId === s.lessonId) : undefined;
  if (s.lessonId) { if (!l) return { text: parts.join(' · ') + ' · bài học không còn trong chương trình', ok: false }; parts.push(`Bài ${l.number}. ${l.title}`); }
  return { text: parts.join(' · '), ok: !p.hidden };
}

/* ---------- Kiểm tra từng câu hỏi ---------- */
const OPT_IDS = ['A', 'B', 'C', 'D'];
export function questionProblem(q: Question): string | null {
  if (!q.question || !String(q.question).trim()) return 'thiếu nội dung câu hỏi';
  if ((q.questionType as string) !== 'multiple-choice') return 'loại câu hỏi chưa được hỗ trợ';
  if (!Array.isArray(q.options) || q.options.length !== 4) return 'không đủ 4 phương án';
  if (q.options.some((o, i) => !o || o.id !== OPT_IDS[i] || !String(o.text ?? '').trim())) return 'phương án trống hoặc sai ký hiệu A–D';
  if (!OPT_IDS.includes(q.correctAnswer)) return 'đáp án đúng không hợp lệ';
  if (!q.explanation || !String(q.explanation).trim()) return 'thiếu lời giải thích';
  return null;
}

export interface Pool { valid: Question[]; invalid: { questionId: string; reason: string }[]; needed: number; missing: number }
/**
 * Câu hỏi dùng được cho một chặng: đúng phạm vi (lớp, bộ sách, học kỳ, chủ đề, bài), đúng mức độ của chặng,
 * đã được duyệt (Approved), cấu trúc đầy đủ. Không bao giờ lấy câu của nơi khác hay mức độ khác để thay thế.
 */
export const stagePool = (questions: Question[], reg: Registry, scope: Scope, stage: StageDef): Pool => poolForLevels(questions, reg, scope, [stage.level], DT.questionsPerStage);
/** Dùng chung cho các game: câu Approved, đúng phạm vi, thuộc một trong các mức độ cho phép, cấu trúc hợp lệ. */
export function poolForLevels(questions: Question[], reg: Registry, scope: Scope, levels: readonly Difficulty[], needed: number): Pool {
  const valid: Question[] = []; const invalid: Pool['invalid'] = [];
  const program = findProgram(reg, scope.grade, scope.bookId);
  if (program && !program.hidden) {
    for (const q of questions) {
      if (q.sourceStatus !== 'Approved' || !levels.includes(q.difficulty)) continue;
      if (q.grade !== scope.grade || q.bookId !== scope.bookId) continue;
      if (scope.semester && q.semester !== scope.semester) continue;
      if (scope.topicId && q.topicId !== scope.topicId) continue;
      if (scope.lessonId && q.lessonId !== scope.lessonId) continue;
      const f = findLessonIn(reg, q.lessonId);
      if (!f || !lessonVisible(f) || f.program.grade !== q.grade || f.program.bookId !== q.bookId || f.topic.topicId !== q.topicId) continue;
      const bad = questionProblem(q);
      if (bad) invalid.push({ questionId: q.questionId, reason: bad }); else valid.push(q);
    }
  }
  const seen = new Set<string>(); const unique = valid.filter((q) => (seen.has(q.questionId) ? false : (seen.add(q.questionId), true)));
  return { valid: unique, invalid, needed, missing: Math.max(0, needed - unique.length) };
}

/** Chọn ngẫu nhiên 3 câu không trùng; ưu tiên không lặp lại các câu của lượt trước khi còn đủ câu khác. */
export function pickQuestions(pool: Question[], rng: () => number, avoidIds: string[] = []): Question[] {
  if (pool.length < DT.questionsPerStage) return [];
  const shuffled = [...pool]; for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  const avoid = new Set(avoidIds);
  const fresh = shuffled.filter((q) => !avoid.has(q.questionId)), old = shuffled.filter((q) => avoid.has(q.questionId));
  return [...fresh, ...old].slice(0, DT.questionsPerStage);
}

/* ---------- Lượt chơi (một chặng, 3 câu) ---------- */
export interface Answer { questionId: string; choice: string | null; correct: boolean; timedOut: boolean; points: number }
export interface Run {
  runId: string; scopeKey: string; stage: number; questionIds: string[];
  index: number; phase: 'asking' | 'feedback' | 'done'; remainingMs: number; paused: boolean; answers: Answer[]; startedAt: string;
}
export type RunEvent =
  | { type: 'answer'; choice: string; correctAnswer: string }
  | { type: 'tick'; elapsedMs: number; correctAnswer: string }
  | { type: 'pause' } | { type: 'resume' } | { type: 'next' };

export function startRun(stage: number, key: string, ids: string[], runId: string, at: string): Run {
  return { runId, scopeKey: key, stage, questionIds: ids, index: 0, phase: 'asking', remainingMs: DT.secondsPerQuestion * 1000, paused: false, answers: [], startedAt: at };
}
const record = (r: Run, a: Answer): Run => ({ ...r, phase: 'feedback', answers: [...r.answers, a] });
/** Máy trạng thái thuần: mọi thao tác thừa (bấm nhiều lần, bấm sau khi hết giờ, bấm khi tạm dừng) đều bị bỏ qua. */
export function stepRun(r: Run, e: RunEvent): Run {
  switch (e.type) {
    case 'answer': {
      if (r.phase !== 'asking' || r.paused || r.remainingMs <= 0 || !OPT_IDS.includes(e.choice)) return r;
      const correct = e.choice === e.correctAnswer;
      return record(r, { questionId: r.questionIds[r.index], choice: e.choice, correct, timedOut: false, points: correct ? DT.pointsPerCorrect : 0 });
    }
    case 'tick': {
      if (r.phase !== 'asking' || r.paused || e.elapsedMs <= 0) return r;
      const left = r.remainingMs - e.elapsedMs;
      if (left > 0) return { ...r, remainingMs: left };
      return record({ ...r, remainingMs: 0 }, { questionId: r.questionIds[r.index], choice: null, correct: false, timedOut: true, points: 0 });
    }
    case 'pause': return r.phase === 'asking' && !r.paused ? { ...r, paused: true } : r;
    case 'resume': return r.phase === 'asking' && r.paused ? { ...r, paused: false } : r;
    case 'next': {
      if (r.phase !== 'feedback') return r;
      if (r.index + 1 >= r.questionIds.length) return { ...r, phase: 'done' };
      return { ...r, index: r.index + 1, phase: 'asking', remainingMs: DT.secondsPerQuestion * 1000 };
    }
  }
}
export const runCorrect = (r: Run) => r.answers.filter((a) => a.correct).length;
export const runScore = (r: Run) => r.answers.reduce((s, a) => s + a.points, 0);

/* ---------- Dữ liệu lưu ---------- */
export interface StageBest { bestScore: number; bestStars: number; bestCorrect: number; completed: boolean; plays: number }
export interface PlayRecord { runId: string; at: string; scopeKey: string; stage: number; correct: number; score: number; stars: number; passed: boolean }
export interface DinhToanState {
  schema: 1; scope: Scope | null; scopeSetAt?: string;
  /** Thành tích theo từng phạm vi nội dung: đổi phạm vi không làm mất thành tích của phạm vi cũ. */
  progress: Record<string, Record<string, StageBest>>;
  history: PlayRecord[];
  /** Mã bộ câu hỏi của lượt gần nhất của từng chặng, để tránh lặp lại ngay. */
  lastIds: Record<string, string[]>;
  inProgress: Run | null;
}
export const emptyDinhToan = (): DinhToanState => ({ schema: 1, scope: null, progress: {}, history: [], lastIds: {}, inProgress: null });

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
export function migrateDinhToan(raw: unknown): DinhToanState {
  const r = raw as Partial<DinhToanState> | null;
  if (!r || typeof r !== 'object' || r.schema !== 1) return emptyDinhToan();
  const sc = r.scope as Scope | null | undefined;
  const scope = sc && isNum(sc.grade) && typeof sc.bookId === 'string' ? { grade: sc.grade, bookId: sc.bookId, ...(sc.semester === 1 || sc.semester === 2 ? { semester: sc.semester } : {}), ...(sc.topicId ? { topicId: String(sc.topicId) } : {}), ...(sc.lessonId ? { lessonId: String(sc.lessonId) } : {}) } as Scope : null;
  const progress: DinhToanState['progress'] = {};
  for (const [k, v] of Object.entries(r.progress && typeof r.progress === 'object' ? r.progress : {})) {
    const stages: Record<string, StageBest> = {};
    for (const [n, b] of Object.entries((v ?? {}) as Record<string, Partial<StageBest>>))
      if (/^[1-5]$/.test(n) && b && isNum(b.bestScore) && isNum(b.bestStars) && isNum(b.bestCorrect))
        stages[n] = { bestScore: b.bestScore, bestStars: b.bestStars, bestCorrect: b.bestCorrect, completed: b.completed === true, plays: isNum(b.plays) ? b.plays : 0 };
    progress[k] = stages;
  }
  const history = (Array.isArray(r.history) ? r.history : []).filter((h): h is PlayRecord => !!h && typeof h.runId === 'string' && isNum(h.stage) && isNum(h.correct)).slice(-DT.historyCap);
  const ip = r.inProgress as Run | null | undefined;
  const okRun = ip && typeof ip.runId === 'string' && Array.isArray(ip.questionIds) && ip.questionIds.length === DT.questionsPerStage && isNum(ip.index) && Array.isArray(ip.answers) && isNum(ip.remainingMs) && ['asking', 'feedback'].includes(ip.phase) && ip.index >= 0 && ip.index < DT.questionsPerStage;
  return { schema: 1, scope, scopeSetAt: typeof r.scopeSetAt === 'string' ? r.scopeSetAt : undefined, progress, history, lastIds: r.lastIds && typeof r.lastIds === 'object' ? r.lastIds : {}, inProgress: okRun ? ip : null };
}

export const stageBest = (st: DinhToanState, key: string, n: number): StageBest | undefined => st.progress[key]?.[String(n)];
export const isCompleted = (st: DinhToanState, key: string, n: number) => !!stageBest(st, key, n)?.completed;
/** Chặng 1 luôn mở; chặng n chỉ mở khi chặng n-1 đã hoàn thành (đúng ít nhất 2/3 câu trong một lượt). */
export const isUnlocked = (st: DinhToanState, key: string, n: number) => n <= 1 || isCompleted(st, key, n - 1);
export const journeyComplete = (st: DinhToanState, key: string) => isCompleted(st, key, 5);
export function totals(st: DinhToanState, key: string) {
  const bests = STAGES.map((s) => stageBest(st, key, s.n));
  return { score: bests.reduce((a, b) => a + (b?.bestScore ?? 0), 0), stars: bests.reduce((a, b) => a + (b?.bestStars ?? 0), 0), completed: bests.filter((b) => b?.completed).length };
}

export function setScope(st: DinhToanState, scope: Scope | null, at: string): DinhToanState {
  const same = JSON.stringify(st.scope) === JSON.stringify(scope);
  // Đổi phạm vi thì bỏ lượt đang dở của phạm vi cũ (thành tích đã lưu của phạm vi cũ vẫn giữ nguyên).
  return same ? st : { ...st, scope, scopeSetAt: at, inProgress: null };
}

/**
 * Ghi kết quả của một lượt đã hoàn thành. Chỉ ghi MỘT lần cho mỗi runId (gọi lại không làm gì).
 * Thành tích tốt nhất: so sánh sao rồi điểm; kết quả thấp hơn không ghi đè; không cộng dồn.
 * Đã hoàn thành thì không bao giờ bị khóa lại.
 */
export function commitRun(st: DinhToanState, run: Run): DinhToanState {
  if (run.phase !== 'done' || run.answers.length !== DT.questionsPerStage) return st;
  if (st.history.some((h) => h.runId === run.runId)) return st;
  const correct = runCorrect(run), score = runScore(run), stars = starsFor(correct), ok = passed(correct);
  const prev = stageBest(st, run.scopeKey, run.stage);
  const better = !prev || stars > prev.bestStars || (stars === prev.bestStars && score > prev.bestScore);
  const next: StageBest = {
    bestScore: better ? score : prev!.bestScore, bestStars: better ? stars : prev!.bestStars, bestCorrect: better ? correct : prev!.bestCorrect,
    completed: (prev?.completed ?? false) || ok, plays: (prev?.plays ?? 0) + 1,
  };
  const rec: PlayRecord = { runId: run.runId, at: new Date().toISOString(), scopeKey: run.scopeKey, stage: run.stage, correct, score, stars, passed: ok };
  return {
    ...st, inProgress: st.inProgress?.runId === run.runId ? null : st.inProgress,
    progress: { ...st.progress, [run.scopeKey]: { ...(st.progress[run.scopeKey] ?? {}), [String(run.stage)]: next } },
    history: [...st.history, rec].slice(-DT.historyCap),
    lastIds: { ...st.lastIds, [`${run.scopeKey}#${run.stage}`]: run.questionIds },
  };
}
export const saveRun = (st: DinhToanState, run: Run | null): DinhToanState => (st.inProgress === run ? st : { ...st, inProgress: run });
