import { GAME_CONFIG } from './config';
export const BASE_POINTS = GAME_CONFIG.scoring.basePoints;
export const MAX_TIME_BONUS = GAME_CONFIG.scoring.maxTimeBonus;

/** Đúng: 100 điểm, cộng tối đa 50 điểm theo thời gian còn lại. Sai hoặc hết giờ: 0. */
export function scoreAnswer(correct: boolean, remainingMs: number, limitMs: number): number {
  if (!correct) return 0;
  const ratio = Math.min(1, Math.max(0, remainingMs / limitMs));
  return BASE_POINTS + Math.floor(MAX_TIME_BONUS * ratio);
}
