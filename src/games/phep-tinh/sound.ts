/**
 * v0.9.1: tệp này chỉ còn là "cầu nối" giữ nguyên tên hàm cũ để các game gọi như trước;
 * toàn bộ âm thanh do AudioManager dùng chung (src/core/audio.ts) phát. Không tạo AudioContext ở đây.
 */
import { audio } from '../../core/audio';
export type Effect = 'correct' | 'wrong' | 'finish';
export const correctSound: Effect = 'correct';
export const wrongSound: Effect = 'wrong';
export const finishSound: Effect = 'finish';
export function loadMuted(): boolean { return audio.isMuted; }
export function saveMuted(muted: boolean) { audio.setMuted(muted); }
/** Phát tiếng đúng/sai (có xử lý chuỗi đúng liên tiếp và nhường chỗ cho nhạc nền) hoặc tiếng hoàn thành. */
export function playEffect(effect: Effect) {
  try { if (effect === 'correct') audio.answer(true); else if (effect === 'wrong') audio.answer(false); else audio.sfx('finish'); } catch { /* âm thanh lỗi không được làm hỏng game */ }
}
