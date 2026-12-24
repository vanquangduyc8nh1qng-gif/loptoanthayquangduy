import type { Difficulty } from './types';
import { poolForLevels, type Pool, type Scope } from './dinhtoan';
import type { Question } from './types';
import type { Registry } from './programs';

export { describeScope, scopeKey, type Scope, type Pool } from './dinhtoan';

/** Quy tắc cố định của game “Giải cứu vương quốc” (chủ dự án đã chốt, không tự ý đổi). */
export const GC = { levelsPerZone: 3, zones: 4, questionsPerLevel: 3, bossQuestions: 5, bossHp: 5, hearts: 3, secondsPerQuestion: 45, historyCap: 200 } as const;
export const GC_KEY = 'math-adventure.giaicuu.v1';
export const TOTAL_LEVELS = GC.zones * GC.levelsPerZone; // 12

export interface ZoneDef { n: 1 | 2 | 3 | 4; id: string; name: string; levels: readonly Difficulty[]; levelText: string; story: string; crystal: string; badge: string }
export const ZONES: readonly ZoneDef[] = [
  { n: 1, id: 'cong-thanh', name: 'Cổng thành thất thủ', levels: ['Nhận biết'], levelText: 'Nhận biết', crystal: 'Mảnh Pha Lê thứ nhất', badge: 'Người mở cổng thành', story: 'Quân bóng tối chiếm giữ cổng thành. Hãy đánh bại lính canh, mở cổng và cứu dân làng!' },
  { n: 2, id: 'khu-rung', name: 'Khu rừng ma thuật', levels: ['Cơ bản'], levelText: 'Cơ bản', crystal: 'Mảnh Pha Lê thứ hai', badge: 'Nhà thám hiểm rừng xanh', story: 'Khu rừng bị phong ấn, đường đi như mê cung. Tìm đường và cứu những người bị mắc kẹt!' },
  { n: 3, id: 'nui-lua', name: 'Núi lửa Hắc Ám', levels: ['Thông hiểu', 'Vận dụng'], levelText: 'Thông hiểu và Vận dụng', crystal: 'Mảnh Pha Lê thứ ba', badge: 'Dũng sĩ núi lửa', story: 'Dung nham sôi sục, cầu đá đã gãy. Vượt chướng ngại và phá phong ấn ma thuật!' },
  { n: 4, id: 'lau-dai', name: 'Lâu đài Bóng Đêm', levels: ['Vận dụng', 'Vận dụng cao'], levelText: 'Vận dụng và Vận dụng cao', crystal: '', badge: 'Kẻ chinh phục bóng tối', story: 'Đội quân bóng tối canh giữ lâu đài. Hãy tiến vào đại điện, nơi Chúa tể Bóng Đêm đang chờ!' },
];
export const BOSS_LEVELS: readonly Difficulty[] = ['Vận dụng', 'Vận dụng cao'];
export const BOSS_BADGE = 'Anh hùng giải cứu vương quốc';
export const BOSS_NAME = 'Chúa tể Bóng Đêm';

export type Challenge = 'fight' | 'obstacle' | 'rescue';
export const CHALLENGES: readonly Challenge[] = ['fight', 'obstacle', 'rescue'];
export const CHALLENGE_NAME: Record<Challenge, string> = { fight: 'Chiến đấu', obstacle: 'Vượt chướng ngại', rescue: 'Giải cứu' };
export const zoneOfLevel = (n: number) => Math.ceil(n / GC.levelsPerZone);
export const levelInZone = (n: number) => ((n - 1) % GC.levelsPerZone) + 1;
export const levelName = (n: number) => `Màn ${zoneOfLevel(n)}-${levelInZone(n)}`;

/* ---------- Luật tính toán ---------- */
export const starsFor = (correct: number, won: boolean) => (won ? Math.max(0, Math.min(3, correct)) : 0);

/* ---------- Câu hỏi ---------- */
export const zonePool = (qs: Question[], reg: Registry, scope: Scope, zone: ZoneDef): Pool => poolForLevels(qs, reg, scope, zone.levels, GC.questionsPerLevel);
export const bossPool = (qs: Question[], reg: Registry, scope: Scope): Pool => poolForLevels(qs, reg, scope, BOSS_LEVELS, GC.bossQuestions);

const shuffle = <T,>(a: T[], rng: () => number) => { const s = [...a]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; };
/** Chọn n câu không trùng; ưu tiên câu không có trong lượt gần nhất. Không đủ câu thì trả về danh sách rỗng. */
export function pickN(pool: Question[], n: number, rng: () => number, avoidIds: string[] = []): Question[] {
  if (pool.length < n) return [];
  const avoid = new Set(avoidIds), sh = shuffle(pool, rng);
  return [...sh.filter((q) => !avoid.has(q.questionId)), ...sh.filter((q) => avoid.has(q.questionId))].slice(0, n);
}

/* ---------- Lượt chơi ---------- */
export interface Answer { questionId: string; choice: string | null; correct: boolean; timedOut: boolean }
export interface Run {
  runId: string; scopeKey: string; kind: 'level' | 'boss'; n: number; questionIds: string[];
  index: number; phase: 'asking' | 'feedback' | 'done'; remainingMs: number; paused: boolean;
  hearts: number; hp: number; answers: Answer[]; startedAt: string; outcome?: 'won' | 'lost';
}
export type RunEvent =
  | { type: 'answer'; choice: string; correctAnswer: string }
  | { type: 'tick'; elapsedMs: number; correctAnswer: string }
  | { type: 'pause' } | { type: 'resume' }
  | { type: 'next'; extraId?: string };
const OPT = ['A', 'B', 'C', 'D'];
const MS = GC.secondsPerQuestion * 1000;

export function startRun(kind: 'level' | 'boss', n: number, key: string, ids: string[], runId: string, at: string): Run {
  return { runId, scopeKey: key, kind, n, questionIds: ids, index: 0, phase: 'asking', remainingMs: MS, paused: false, hearts: GC.hearts, hp: kind === 'boss' ? GC.bossHp : 0, answers: [], startedAt: at };
}
const record = (r: Run, a: Answer): Run => ({
  ...r, phase: 'feedback', answers: [...r.answers, a],
  hearts: a.correct ? r.hearts : r.hearts - 1, hp: r.kind === 'boss' && a.correct ? r.hp - 1 : r.hp,
});
/** Mỗi câu chỉ ghi nhận đúng một lần: câu đã có đáp án, đang tạm dừng hoặc đã hết giờ đều bị bỏ qua. */
export function stepRun(r: Run, e: RunEvent): Run {
  switch (e.type) {
    case 'answer': {
      if (r.phase !== 'asking' || r.paused || r.remainingMs <= 0 || !OPT.includes(e.choice)) return r;
      return record(r, { questionId: r.questionIds[r.index], choice: e.choice, correct: e.choice === e.correctAnswer, timedOut: false });
    }
    case 'tick': {
      if (r.phase !== 'asking' || r.paused || e.elapsedMs <= 0) return r;
      const left = r.remainingMs - e.elapsedMs;
      if (left > 0) return { ...r, remainingMs: left };
      return record({ ...r, remainingMs: 0 }, { questionId: r.questionIds[r.index], choice: null, correct: false, timedOut: true });
    }
    case 'pause': return r.phase === 'asking' && !r.paused ? { ...r, paused: true } : r;
    case 'resume': return r.phase === 'asking' && r.paused ? { ...r, paused: false } : r;
    case 'next': {
      if (r.phase !== 'feedback') return r;
      if (r.hearts <= 0) return { ...r, phase: 'done', outcome: 'lost' };
      if (r.kind === 'level') return r.index + 1 >= GC.questionsPerLevel ? { ...r, phase: 'done', outcome: 'won' } : { ...r, index: r.index + 1, phase: 'asking', remainingMs: MS };
      if (r.hp <= 0) return { ...r, phase: 'done', outcome: 'won' };
      if (r.index + 1 < r.questionIds.length) return { ...r, index: r.index + 1, phase: 'asking', remainingMs: MS };
      if (!e.extraId || r.questionIds.includes(e.extraId) && !r.answers.some((a) => a.questionId === e.extraId && !a.correct)) return r; // hết câu đã chọn mà trùm còn máu: cần thêm một câu hợp lệ
      return { ...r, questionIds: [...r.questionIds, e.extraId], index: r.index + 1, phase: 'asking', remainingMs: MS };
    }
  }
}
/** Trùm còn máu nhưng đã hết 5 câu đã chọn (do có câu sai): chọn thêm câu chưa gặp, nếu hết thì câu đã trả lời sai. */
export const bossNeedsMore = (r: Run) => r.kind === 'boss' && r.phase === 'feedback' && r.hp > 0 && r.hearts > 0 && r.index + 1 >= r.questionIds.length;
export function bossExtra(pool: Question[], r: Run, rng: () => number): string | null {
  const seen = new Set(r.questionIds), wrong = new Set(r.answers.filter((a) => !a.correct).map((a) => a.questionId));
  const ok = pool.filter((q) => !seen.has(q.questionId) || wrong.has(q.questionId));
  const fresh = ok.filter((q) => !seen.has(q.questionId));
  const pick = shuffle(fresh.length ? fresh : ok, rng)[0];
  return pick ? pick.questionId : null;
}
export const runCorrect = (r: Run) => r.answers.filter((a) => a.correct).length;

/* ---------- Dữ liệu lưu ---------- */
export interface LevelBest { bestStars: number; bestCorrect: number; bestHearts: number; completed: boolean; plays: number }
export interface BossBest { won: boolean; bestCorrect: number; bestHearts: number; plays: number; wins: number }
export interface Progress { levels: Record<string, LevelBest>; boss: BossBest | null; badges: string[] }
export interface PlayRecord { runId: string; at: string; scopeKey: string; kind: 'level' | 'boss'; n: number; correct: number; hearts: number; stars: number; won: boolean }
export interface GiaiCuuState {
  schema: 1; scope: Scope | null; scopeSetAt?: string;
  progress: Record<string, Progress>; history: PlayRecord[]; lastIds: Record<string, string[]>; inProgress: Run | null;
}
export const emptyGiaiCuu = (): GiaiCuuState => ({ schema: 1, scope: null, progress: {}, history: [], lastIds: {}, inProgress: null });
export const emptyProgress = (): Progress => ({ levels: {}, boss: null, badges: [] });

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
export function migrateGiaiCuu(raw: unknown): GiaiCuuState {
  const r = raw as Partial<GiaiCuuState> | null;
  if (!r || typeof r !== 'object' || r.schema !== 1) return emptyGiaiCuu();
  const sc = r.scope as Scope | null | undefined;
  const scope = sc && isNum(sc.grade) && typeof sc.bookId === 'string' ? { grade: sc.grade, bookId: sc.bookId, ...(sc.semester === 1 || sc.semester === 2 ? { semester: sc.semester } : {}), ...(sc.topicId ? { topicId: String(sc.topicId) } : {}), ...(sc.lessonId ? { lessonId: String(sc.lessonId) } : {}) } as Scope : null;
  const progress: GiaiCuuState['progress'] = {};
  for (const [k, v] of Object.entries(r.progress && typeof r.progress === 'object' ? r.progress : {})) {
    const p = (v ?? {}) as Partial<Progress>; const levels: Record<string, LevelBest> = {};
    for (const [n, b] of Object.entries((p.levels ?? {}) as Record<string, Partial<LevelBest>>))
      if (/^([1-9]|1[0-2])$/.test(n) && b && isNum(b.bestStars) && isNum(b.bestCorrect) && isNum(b.bestHearts))
        levels[n] = { bestStars: b.bestStars, bestCorrect: b.bestCorrect, bestHearts: b.bestHearts, completed: b.completed === true, plays: isNum(b.plays) ? b.plays : 0 };
    const bb = p.boss as Partial<BossBest> | null | undefined;
    const boss = bb && typeof bb === 'object' ? { won: bb.won === true, bestCorrect: isNum(bb.bestCorrect) ? bb.bestCorrect : 0, bestHearts: isNum(bb.bestHearts) ? bb.bestHearts : 0, plays: isNum(bb.plays) ? bb.plays : 0, wins: isNum(bb.wins) ? bb.wins : 0 } : null;
    progress[k] = { levels, boss, badges: Array.isArray(p.badges) ? p.badges.filter((x) => typeof x === 'string') : [] };
  }
  const history = (Array.isArray(r.history) ? r.history : []).filter((h): h is PlayRecord => !!h && typeof h.runId === 'string' && isNum(h.n) && isNum(h.correct)).slice(-GC.historyCap);
  const ip = r.inProgress as Run | null | undefined;
  const maxQ = GC.bossQuestions + GC.hearts;
  const okRun = !!ip && typeof ip.runId === 'string' && (ip.kind === 'level' || ip.kind === 'boss') && Array.isArray(ip.questionIds) && Array.isArray(ip.answers) && isNum(ip.index) && isNum(ip.remainingMs) && isNum(ip.hearts) && isNum(ip.hp)
    && ['asking', 'feedback'].includes(ip.phase) && ip.index >= 0 && ip.index < ip.questionIds.length && ip.questionIds.length <= maxQ
    && (ip.kind === 'level' ? ip.questionIds.length === GC.questionsPerLevel && ip.n >= 1 && ip.n <= TOTAL_LEVELS : ip.questionIds.length >= GC.bossQuestions && ip.n === 0);
  return { schema: 1, scope, scopeSetAt: typeof r.scopeSetAt === 'string' ? r.scopeSetAt : undefined, progress, history, lastIds: r.lastIds && typeof r.lastIds === 'object' ? r.lastIds : {}, inProgress: okRun ? ip : null };
}

export const progressOf = (st: GiaiCuuState, key: string): Progress => st.progress[key] ?? emptyProgress();
export const levelBest = (st: GiaiCuuState, key: string, n: number): LevelBest | undefined => progressOf(st, key).levels[String(n)];
export const levelDone = (st: GiaiCuuState, key: string, n: number) => !!levelBest(st, key, n)?.completed;
/** Màn n mở khi màn n-1 đã hoàn thành (vùng sau mở khi xong cả ba màn của vùng trước). */
export const levelUnlocked = (st: GiaiCuuState, key: string, n: number) => n === 1 || levelDone(st, key, n - 1);
export const zoneUnlocked = (st: GiaiCuuState, key: string, z: number) => levelUnlocked(st, key, (z - 1) * GC.levelsPerZone + 1);
export const zoneDone = (st: GiaiCuuState, key: string, z: number) => [1, 2, 3].every((i) => levelDone(st, key, (z - 1) * GC.levelsPerZone + i));
/** Mảnh pha lê chỉ có khi xong đủ ba màn của vùng 1, 2, 3. */
export const crystals = (st: GiaiCuuState, key: string) => [1, 2, 3].filter((z) => zoneDone(st, key, z)).length;
export const bossUnlocked = (st: GiaiCuuState, key: string) => Array.from({ length: TOTAL_LEVELS }, (_, i) => i + 1).every((n) => levelDone(st, key, n)) && crystals(st, key) === 3;
export const bossWon = (st: GiaiCuuState, key: string) => !!progressOf(st, key).boss?.won;
export function totals(st: GiaiCuuState, key: string) {
  const p = progressOf(st, key); const ls = Object.values(p.levels);
  return { completed: ls.filter((l) => l.completed).length, stars: ls.reduce((a, l) => a + l.bestStars, 0), crystals: crystals(st, key), badges: p.badges, bossWon: !!p.boss?.won };
}
export const badgesEarned = (st: GiaiCuuState, key: string): string[] => [
  ...ZONES.filter((z) => zoneDone(st, key, z.n)).map((z) => z.badge), ...(bossWon(st, key) ? [BOSS_BADGE] : []),
];

export function setScope(st: GiaiCuuState, scope: Scope | null, at: string): GiaiCuuState {
  return JSON.stringify(st.scope) === JSON.stringify(scope) ? st : { ...st, scope, scopeSetAt: at, inProgress: null };
}
export const saveRun = (st: GiaiCuuState, run: Run | null): GiaiCuuState => (st.inProgress === run ? st : { ...st, inProgress: run });

/** Ghi kết quả một lượt đã kết thúc. Mỗi lượt (runId) chỉ được ghi một lần. Lượt thua màn không làm giảm thành tích tốt nhất. */
export function commitRun(st: GiaiCuuState, run: Run): GiaiCuuState {
  if (run.phase !== 'done' || !run.outcome) return st;
  if (st.history.some((h) => h.runId === run.runId)) return st;
  const won = run.outcome === 'won', correct = runCorrect(run), hearts = Math.max(0, run.hearts);
  const stars = run.kind === 'level' ? starsFor(correct, won) : 0;
  const cur = progressOf(st, run.scopeKey);
  let next: Progress;
  if (run.kind === 'level') {
    const prev = cur.levels[String(run.n)];
    const better = won && (!prev || !prev.completed || stars > prev.bestStars || (stars === prev.bestStars && (correct > prev.bestCorrect || (correct === prev.bestCorrect && hearts > prev.bestHearts))));
    const lb: LevelBest = better ? { bestStars: stars, bestCorrect: correct, bestHearts: hearts, completed: true, plays: (prev?.plays ?? 0) + 1 }
      : { bestStars: prev?.bestStars ?? 0, bestCorrect: prev?.bestCorrect ?? 0, bestHearts: prev?.bestHearts ?? 0, completed: prev?.completed ?? false, plays: (prev?.plays ?? 0) + 1 };
    next = { ...cur, levels: { ...cur.levels, [String(run.n)]: lb } };
  } else {
    const prev = cur.boss;
    const better = won && (!prev?.won || correct > prev.bestCorrect || (correct === prev.bestCorrect && hearts > prev.bestHearts));
    next = { ...cur, boss: { won: (prev?.won ?? false) || won, bestCorrect: better ? correct : prev?.bestCorrect ?? 0, bestHearts: better ? hearts : prev?.bestHearts ?? 0, plays: (prev?.plays ?? 0) + 1, wins: (prev?.wins ?? 0) + (won ? 1 : 0) } };
  }
  const tmp: GiaiCuuState = { ...st, progress: { ...st.progress, [run.scopeKey]: next } };
  next = { ...next, badges: [...new Set([...next.badges, ...badgesEarned(tmp, run.scopeKey)])] }; // huy hiệu đã nhận không bị thu hồi
  const rec: PlayRecord = { runId: run.runId, at: new Date().toISOString(), scopeKey: run.scopeKey, kind: run.kind, n: run.n, correct, hearts, stars, won };
  return {
    ...st, inProgress: st.inProgress?.runId === run.runId ? null : st.inProgress,
    progress: { ...st.progress, [run.scopeKey]: next }, history: [...st.history, rec].slice(-GC.historyCap),
    lastIds: { ...st.lastIds, [`${run.scopeKey}#${run.kind === 'boss' ? 'boss' : run.n}`]: run.questionIds },
  };
}
