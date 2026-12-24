// Trang nghe thử âm thanh (độc lập, chạy offline): ba nhóm âm thanh – nhạc nền 4 game, đúng, sai.
import { SFX, TRACKS, playBar, stepSeconds, type Theme } from '../src/core/music';
const AC = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
let ctx: AudioContext | null = null, master: GainNode, bus: GainNode, bgm: { stop: () => void } | null = null;
const $ = (id: string) => document.getElementById(id)!;
function init() { if (ctx) return; ctx = new AC(); master = ctx.createGain(); master.gain.value = +(($('vol') as HTMLInputElement).value) / 100 * 1.6; master.connect(ctx.destination); bus = ctx.createGain(); bus.connect(master); void ctx.resume(); }
function stopBgm() { if (bgm) { bgm.stop(); bgm = null; } document.querySelectorAll('.on').forEach((e) => e.classList.remove('on')); }
function playBgm(t: Theme, btn: HTMLElement) {
  init(); stopBgm(); btn.classList.add('on'); const c = ctx!, g = c.createGain(); g.gain.value = 0.5; g.connect(master); let bar = 0, next = c.currentTime + 0.1, stopped = false, timer = 0;
  const tick = () => { if (stopped) return; while (next < c.currentTime + 0.7) { next += playBar(t, c, g, bar, next); bar = (bar + 1) % 8; } timer = window.setTimeout(tick, 100); }; tick();
  bgm = { stop() { stopped = true; clearTimeout(timer); g.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(() => g.disconnect(), 400); } };
}
function sfx(name: keyof typeof SFX, arg = 0) { init(); const c = ctx!; const m = bgm ? 1 : 0; if (m) { /* hạ nhỏ nhạc nền như trong game */ } SFX[name](c, master, c.currentTime + 0.02, arg); }
const info: Record<Theme, string> = { timed: 'Chinh phục phép tính – sôi động, nhanh nhẹn', summit: 'Chinh phục đỉnh Toán học – phiêu lưu, khám phá', quest: 'Giải cứu vương quốc – kỳ ảo, hành động', detective: 'Thám tử Toán học – bí ẩn, điều tra (không có tiếng tích tắc)' };
(Object.keys(info) as Theme[]).forEach((t) => { const b = document.createElement('button'); b.textContent = '▶ ' + info[t] + ` (${Math.round(8 * 8 * stepSeconds(TRACKS[t]))} giây/vòng, lặp liên tục)`; b.onclick = () => (b.classList.contains('on') ? stopBgm() : playBgm(t, b)); $('bgm').appendChild(b); });
$('stop').onclick = stopBgm;
$('vol').oninput = () => { if (ctx) master.gain.value = +(($('vol') as HTMLInputElement).value) / 100 * 1.6; };
$('ok').onclick = () => sfx('correct'); $('ok3').onclick = () => sfx('streak', 3); $('ok6').onclick = () => sfx('streak', 6); $('bad').onclick = () => sfx('wrong'); $('fin').onclick = () => sfx('finish');
