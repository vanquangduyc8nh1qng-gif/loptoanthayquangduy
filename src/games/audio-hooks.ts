import { useEffect, useSyncExternalStore } from 'react';
import { audio, type Theme } from '../core/audio';
/** [đang tắt tiếng?, đặt tắt/bật] – dùng chung mọi game, đổi ở đâu cũng cập nhật mọi nút ngay. */
export function useMutedState(): [boolean, (m: boolean) => void] {
  const s = useSyncExternalStore(audio.subscribe, audio.getState, audio.getState);
  return [s.muted, (m: boolean) => audio.setMuted(m)];
}
/** Rời game thì dừng mọi âm thanh. Đặt ở thành phần gốc của game. */
export function useAudioLeave() { useEffect(() => () => audio.leave(), []); }
/** Nhạc nền chạy khi `playing`; tạm dừng (nhớ vị trí) khi `paused`; dừng hẳn khi hết `playing` hoặc rời màn. */
export function useMusic(theme: Theme, playing: boolean, paused = false) {
  useEffect(() => { if (!playing) return; const stop = audio.startMusic(theme); return stop; }, [theme, playing]);
  useEffect(() => { if (!playing) return; if (paused) audio.pauseMusic(); else audio.resumeMusic(); }, [paused, playing]);
}
