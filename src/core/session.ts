import { DIFFICULTIES, type Question } from './types';
import { scoreAnswer } from './scoring';

export interface Answer { questionId: string; chosen: string | null; correct: boolean; points: number }
export interface Session {
  questions: Question[]; limitMs: number; index: number; remainingMs: number;
  phase: 'asking' | 'feedback' | 'done'; paused: boolean; answers: Answer[];
  /** exam: lượt chơi chính thức (được ghi vào lịch sử); retry: luyện lại câu sai. */
  kind?: 'exam' | 'retry';
}
export type Action =
  | { type: 'answer'; optionId: string } | { type: 'tick'; elapsedMs: number }
  | { type: 'next' } | { type: 'togglePause' };

const LEVEL = (d: Question['difficulty']) => DIFFICULTIES.indexOf(d);

export function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Chọn ngẫu nhiên câu hỏi, xếp từ dễ đến khó và đảo vị trí phương án. */
export function createSession(pool: Question[], count: number, seconds: number, random: () => number = Math.random): Session {
  const questions = shuffle(pool, random).slice(0, count)
    .sort((a, b) => LEVEL(a.difficulty) - LEVEL(b.difficulty))
    .map((q) => ({ ...q, options: shuffle(q.options, random) }));
  const limitMs = seconds * 1000;
  return { questions, limitMs, index: 0, remainingMs: limitMs, phase: questions.length ? 'asking' : 'done', paused: false, answers: [] };
}

function settle(s: Session, chosen: string | null, remainingMs: number): Session {
  const q = s.questions[s.index];
  const correct = chosen === q.correctAnswer;
  const answer = { questionId: q.questionId, chosen, correct, points: scoreAnswer(correct, remainingMs, s.limitMs) };
  return { ...s, remainingMs, phase: 'feedback', paused: false, answers: [...s.answers, answer] };
}

export function reduce(s: Session, a: Action): Session {
  switch (a.type) {
    case 'answer':
      if (s.phase !== 'asking' || s.paused || !s.questions[s.index].options.some((o) => o.id === a.optionId)) return s;
      return settle(s, a.optionId, s.remainingMs);
    case 'tick': {
      if (s.phase !== 'asking' || s.paused) return s;
      const left = s.remainingMs - a.elapsedMs;
      return left > 0 ? { ...s, remainingMs: left } : settle(s, null, 0);
    }
    case 'next':
      if (s.phase !== 'feedback') return s;
      return s.index + 1 < s.questions.length
        ? { ...s, index: s.index + 1, remainingMs: s.limitMs, phase: 'asking' }
        : { ...s, phase: 'done' };
    case 'togglePause':
      return s.phase === 'asking' ? { ...s, paused: !s.paused } : s;
  }
}

export const totalScore = (s: Session) => s.answers.reduce((sum, a) => sum + a.points, 0);
export const correctCount = (s: Session) => s.answers.filter((a) => a.correct).length;
export const wrongQuestions = (s: Session) => s.questions.filter((_, i) => s.answers[i] && !s.answers[i].correct);
