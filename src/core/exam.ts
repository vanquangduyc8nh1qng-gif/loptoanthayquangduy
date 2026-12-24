import { shuffle } from './session';
import type { Question } from './types';

import { GAME_CONFIG } from './config';

export const COUNTS = GAME_CONFIG.questionCounts;
/** Ba nhóm mức độ của đề: 50% cơ bản, 30% trung bình, 20% khó. */
export const GROUPS = GAME_CONFIG.groups;
export const QUOTA = GAME_CONFIG.quota;

export interface Shortage { group: string; levels: string; have: number; need: number }
export type ExamResult = { ok: true; questions: Question[] } | { ok: false; shortages: Shortage[] };

/** Chỉ câu Approved được dùng cho lượt chơi chính thức; chạy thử của giáo viên (official=false) dùng mọi câu. */
function candidates(pool: Question[], official: boolean) {
  const seen = new Set<string>();
  return pool.filter((q) => (!official || q.sourceStatus === 'Approved') && !seen.has(q.questionId) && !!seen.add(q.questionId));
}

export function checkExam(pool: Question[], count: number, official = true): Shortage[] {
  const quota = QUOTA[count]; const list = candidates(pool, official);
  return GROUPS.map((g, i) => ({ group: g.label, levels: g.levels.join(' + '), need: quota[i], have: list.filter((q) => (g.levels as readonly string[]).includes(q.difficulty)).length }))
    .filter((s) => s.have < s.need);
}

/** Tạo đề: đúng số câu, đúng cơ cấu, không lặp. Ưu tiên câu chưa dùng trong buổi thi đấu. */
export function buildExam(pool: Question[], count: number, opt: { official?: boolean; used?: Iterable<string>; random?: () => number } = {}): ExamResult {
  const official = opt.official ?? true; const random = opt.random ?? Math.random;
  if (!QUOTA[count]) return { ok: false, shortages: [] };
  const shortages = checkExam(pool, count, official);
  if (shortages.length) return { ok: false, shortages };
  const used = new Set(opt.used ?? []); const list = candidates(pool, official);
  const picked: Question[] = [];
  GROUPS.forEach((g, i) => {
    const mine = list.filter((q) => (g.levels as readonly string[]).includes(q.difficulty));
    const fresh = shuffle(mine.filter((q) => !used.has(q.questionId)), random);
    const old = shuffle(mine.filter((q) => used.has(q.questionId)), random);
    picked.push(...[...fresh, ...old].slice(0, QUOTA[count][i]));
  });
  return { ok: true, questions: picked };
}
