/** v0.9.1: cầu nối tới AudioManager dùng chung (giữ tên hàm cũ). */
import { audio, type SfxName } from '../../core/audio';
export const startSound: SfxName = 'start';
export const selectSound: SfxName = 'select';
export const unlockSound: SfxName = 'unlock';
export function play(muted: boolean, effect: SfxName) { if (!muted) audio.sfx(effect); }
