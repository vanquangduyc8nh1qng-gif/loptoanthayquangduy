/**
 * AudioManager – MỘT bộ quản lý âm thanh dùng chung cho cả 4 game (v0.9.1).
 * - Một AudioContext duy nhất, chỉ tạo sau thao tác đầu tiên của người dùng (bấm/chạm/phím).
 * - Nhạc nền: chỉ một bản tại một thời điểm, chạy liên tục trong lúc chơi; nhường chỗ (hạ nhỏ) khi phát tiếng đúng/sai;
 *   dừng khi tạm dừng/thoát/đổi game/ẩn trang/tắt tiếng.
 * - Trạng thái bật/tắt lưu ở khóa cũ `math-adventure.muted` (như v0.9.0) và dùng chung mọi game, đổi là có hiệu lực tức thì.
 * - Lỗi âm thanh không bao giờ làm hỏng trò chơi.
 */
import { SFX, TRACKS, playBar, type SfxName, type Theme } from './music';
export type { SfxName, Theme } from './music';

export const MUTE_KEY = 'math-adventure.muted';
export interface AudioEnv {
  createContext: (() => AudioContext) | null;
  storage: { getItem(k: string): string | null; setItem(k: string, v: string): void } | null;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (h: unknown) => void;
  log?: (e: string) => void;
}
const MASTER = 1.6, MUSIC_GAIN = 0.5, DUCK_GAIN = 0.12;
interface Music { theme: Theme; bar: number; nextAt: number; timer: unknown; gain: GainNode; stopped: boolean }

export class AudioManager {
  private ctx: AudioContext | null = null; private master: GainNode | null = null; private sfxBus: GainNode | null = null;
  private muted: boolean; private supported: boolean; private unlocked = false; private hidden = false; private failed = false;
  private listeners = new Set<() => void>(); private snapshot: { muted: boolean; supported: boolean };
  private music: Music | null = null; private want: Theme | null = null; private paused = false; private resumeBar = new Map<Theme, number>();
  private pending = new Set<unknown>(); private streak = 0; private duckTimer: unknown = null;
  constructor(private env: AudioEnv) {
    let m = false; try { m = env.storage?.getItem(MUTE_KEY) === '1'; } catch { /* bỏ qua */ }
    this.muted = m; this.supported = !!env.createContext; this.snapshot = { muted: m, supported: this.supported };
  }
  private log(e: string) { try { this.env.log?.(e); } catch { /* bỏ qua */ } }
  private timer(fn: () => void, ms: number) { return (this.env.setTimer ?? ((f, t) => setTimeout(f, t)))(fn, ms); }
  private untimer(h: unknown) { (this.env.clearTimer ?? ((x) => clearTimeout(x as never)))(h); }

  // ---- trạng thái (useSyncExternalStore) ----
  getState = () => this.snapshot;
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  private emit() { this.snapshot = { muted: this.muted, supported: this.supported }; this.listeners.forEach((l) => { try { l(); } catch { /* bỏ qua */ } }); }
  get isMuted() { return this.muted; }
  get audible() { return !!this.ctx && !this.muted && !this.hidden; }
  get musicPlaying() { return !!this.music; }

  setMuted(m: boolean) {
    this.muted = m; try { this.env.storage?.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* bỏ qua */ }
    this.emit(); this.log(m ? 'mute' : 'unmute');
    try { if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : MASTER, this.ctx.currentTime, 0.02); } catch { /* bỏ qua */ }
    if (m) this.stopMusicNow(); else this.syncMusic();
  }
  /** Gọi trong sự kiện bấm/chạm/phím. Không lỗi nếu bị chặn hoặc không hỗ trợ. */
  unlock() {
    if (this.failed || !this.env.createContext) return;
    try {
      if (!this.ctx) {
        this.ctx = this.env.createContext(); this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : MASTER; this.sfxBus.connect(this.master); this.master.connect(this.ctx.destination); this.log('ctx:create');
      }
      if (!this.hidden && this.ctx.state === 'suspended') void this.ctx.resume?.().catch?.(() => undefined);
      this.unlocked = true; this.syncMusic();
    } catch { this.failed = true; this.ctx = null; this.supported = false; this.emit(); }
  }

  // ---- hiệu ứng ----
  sfx(name: SfxName, arg = 0): number {
    try { if (!this.audible || !this.ctx || !this.sfxBus) return 0; const len = SFX[name](this.ctx, this.sfxBus, this.ctx.currentTime + 0.01, arg); this.log('sfx:' + name + (arg ? ':' + arg : '')); return len; } catch { return 0; }
  }
  /** Học sinh trả lời: nhạc nền hạ nhỏ nhường chỗ rồi tự phục hồi; đúng liên tiếp ≥3 dùng biến thể "streak". */
  answer(correct: boolean): number {
    this.duck(1200);
    if (!correct) { this.streak = 0; return this.sfx('wrong'); }
    this.streak++; return this.streak >= 3 ? this.sfx('streak', this.streak) : this.sfx('correct');
  }
  resetStreak() { this.streak = 0; }
  schedule(name: SfxName, ms: number, arg = 0) { const h = this.timer(() => { this.pending.delete(h); this.sfx(name, arg); }, ms); this.pending.add(h); }
  private duck(ms: number) {
    const m = this.music; if (!m || !this.ctx) return; this.log('duck');
    try { const t = this.ctx.currentTime; m.gain.gain.cancelScheduledValues(t); m.gain.gain.setTargetAtTime(DUCK_GAIN, t, 0.015);
      if (this.duckTimer) this.untimer(this.duckTimer);
      this.duckTimer = this.timer(() => { this.duckTimer = null; if (this.music === m && this.ctx) m.gain.gain.setTargetAtTime(MUSIC_GAIN, this.ctx.currentTime, 0.25); }, ms); } catch { /* bỏ qua */ }
  }

  // ---- nhạc nền ----
  /** Bắt đầu nhạc nền cho game. Gọi lại cùng bản nhạc khi đang chạy: không làm gì (không khởi động lại, không chồng). Trả về hàm dừng. */
  startMusic(theme: Theme): () => void {
    if (this.music && this.music.theme !== theme) this.stopMusicNow();
    if (this.want !== theme) this.resumeBar.delete(theme);
    this.want = theme; this.paused = false; this.syncMusic();
    return () => { if (this.want === theme) this.stopMusic(); };
  }
  /** Dừng hẳn (thoát game, đổi màn): lần sau bắt đầu lại từ đầu bản nhạc. */
  stopMusic() { this.want = null; this.paused = false; if (this.music) this.resumeBar.delete(this.music.theme); this.stopMusicNow(); }
  /** Tạm dừng (nút Tạm dừng): nhớ vị trí để tiếp tục. */
  pauseMusic() { this.paused = true; this.stopMusicNow(); }
  resumeMusic() { this.paused = false; this.syncMusic(); }

  private syncMusic() {
    if (!this.want || this.paused || this.music || !this.audible || !this.ctx || !this.master) return;
    const ctx = this.ctx, bus = ctx.createGain(), theme = this.want;
    bus.gain.setValueAtTime(0.0001, ctx.currentTime); bus.gain.linearRampToValueAtTime(MUSIC_GAIN, ctx.currentTime + 0.4); bus.connect(this.master);
    const m: Music = { theme, bar: this.resumeBar.get(theme) ?? 0, nextAt: ctx.currentTime + 0.08, timer: null, gain: bus, stopped: false };
    this.music = m; this.log('music:start:' + theme);
    const tick = () => {
      if (m.stopped || this.music !== m) return;
      try { while (m.nextAt < ctx.currentTime + 0.7) { const len = playBar(m.theme, ctx, bus, m.bar, m.nextAt); m.nextAt += len; m.bar = (m.bar + 1) % TRACKS[m.theme].bars.length; } } catch { /* bỏ qua */ }
      m.timer = this.timer(tick, 100);
    };
    tick();
  }
  private stopMusicNow() {
    const m = this.music; if (!m) return; m.stopped = true; this.music = null; if (m.timer != null) this.untimer(m.timer);
    this.resumeBar.set(m.theme, m.bar);
    try { if (this.ctx) { const t = this.ctx.currentTime; m.gain.gain.cancelScheduledValues(t); m.gain.gain.setValueAtTime(Math.max(m.gain.gain.value, 0.0001), t); m.gain.gain.linearRampToValueAtTime(0.0001, t + 0.08); setTimeout(() => { try { m.gain.disconnect(); } catch { /* bỏ qua */ } }, 250); } } catch { /* bỏ qua */ }
    this.log('music:stop');
  }

  // ---- vòng đời ----
  /** Rời game/màn: dừng nhạc nền, hủy mọi âm đã hẹn giờ, đặt lại chuỗi đúng. */
  leave() { this.stopMusic(); this.pending.forEach((h) => this.untimer(h)); this.pending.clear(); if (this.duckTimer) { this.untimer(this.duckTimer); this.duckTimer = null; } this.streak = 0; this.log('leave'); }
  /** Chuyển tab / khóa màn hình. */
  setHidden(h: boolean) {
    if (h === this.hidden) return; this.hidden = h;
    try { if (h) { this.stopMusicNow(); void this.ctx?.suspend?.().catch?.(() => undefined); } else { void this.ctx?.resume?.().catch?.(() => undefined); this.syncMusic(); } } catch { /* bỏ qua */ }
    this.log(h ? 'hidden' : 'visible');
  }
  release() { this.leave(); try { void this.ctx?.close?.().catch?.(() => undefined); } catch { /* bỏ qua */ } this.ctx = null; this.master = null; this.sfxBus = null; }
}

function browserEnv(): AudioEnv {
  const w = typeof window !== 'undefined' ? (window as unknown as Record<string, unknown>) : null;
  const Ctor = (w?.AudioContext ?? w?.webkitAudioContext) as (new () => AudioContext) | undefined;
  let storage: AudioEnv['storage'] = null; try { storage = typeof localStorage !== 'undefined' ? localStorage : null; } catch { storage = null; }
  let debug = false; try { debug = storage?.getItem('math-adventure.audiodebug') === '1'; } catch { /* bỏ qua */ }
  return { createContext: Ctor ? () => new Ctor() : null, storage, log: debug && w ? (e) => { ((w.__audioLog ??= []) as string[]).push(e); } : undefined };
}
export const audio = new AudioManager(browserEnv());
/** Cài bộ lắng nghe toàn cục: mở khóa âm thanh ở lần chạm đầu; dừng/tiếp tục khi chuyển tab. Gọi một lần. */
export function installAudioListeners(target: Document = document): () => void {
  const go = () => audio.unlock(); const evs = ['pointerdown', 'touchend', 'keydown', 'click'] as const;
  evs.forEach((e) => target.addEventListener(e, go, { passive: true }));
  const vis = () => audio.setHidden(target.visibilityState === 'hidden'); target.addEventListener('visibilitychange', vis);
  return () => { evs.forEach((e) => target.removeEventListener(e, go)); target.removeEventListener('visibilitychange', vis); };
}
