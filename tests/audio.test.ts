import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AudioManager, MUTE_KEY, type AudioEnv } from '../src/core/audio.ts';
import { TRACKS, SFX, parse, freq, STEPS_PER_BAR, type Theme, type SfxName } from '../src/core/music.ts';

function fakeCtx() {
  const st = { osc: 0, resumed: 0, suspended: 0 };
  const P = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const N = (x: object = {}) => ({ connect: (o: unknown) => o, disconnect() {}, ...x });
  const ctx: any = { currentTime: 0, sampleRate: 8000, state: 'running', destination: N(), st,
    createGain: () => N({ gain: P() }), createOscillator: () => { st.osc++; return N({ frequency: P(), detune: { value: 0 }, type: 'sine', start() {}, stop() {} }); },
    createBiquadFilter: () => N({ frequency: P(), type: 'lowpass' }), createBuffer: (_c: number, l: number) => ({ getChannelData: () => new Float32Array(l) }),
    createBufferSource: () => N({ start() {}, stop() {} }), resume: async () => { st.resumed++; }, suspend: async () => { st.suspended++; }, close: async () => {} };
  return ctx;
}
function make(o: { throwOnCreate?: boolean; store?: Record<string, string> } = {}) {
  const store = o.store ?? {}; const timers: { fn: () => void; ms: number; dead: boolean }[] = []; const log: string[] = []; const ctxs: any[] = [];
  const env: AudioEnv = { createContext: o.throwOnCreate ? () => { throw new Error('blocked'); } : () => { const c = fakeCtx(); ctxs.push(c); return c; },
    storage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    setTimer: (fn, ms) => { const t = { fn, ms, dead: false }; timers.push(t); return t; }, clearTimer: (h) => { (h as any).dead = true; }, log: (e) => log.push(e) };
  return { m: new AudioManager(env), store, log, ctxs, live: () => timers.filter((t) => !t.dead && t.ms === 100).length };
}
const THEMES: Theme[] = ['timed', 'summit', 'quest', 'detective'];

test('bản nhạc: 8 ô nhịp, mỗi ô đúng 8 phách, nốt hợp lệ, có giai điệu thật (nhiều cao độ khác nhau)', () => {
  for (const t of THEMES) {
    const tr = TRACKS[t]; assert.equal(tr.bars.length, 8, t); assert.equal(tr.chords.length, 8); assert.equal(tr.bassRoots.length, 8); assert.equal(tr.drums.length, 8);
    const pitches = new Set<string>();
    tr.bars.forEach((b, i) => { const sum = parse(b).reduce((s, [, d]) => s + d, 0); assert.equal(sum, STEPS_PER_BAR, `${t} ô ${i + 1}`); parse(b).forEach(([n]) => { if (n) { assert.ok(freq(n) > 50 && freq(n) < 2000); pitches.add(n); } }); });
    assert.ok(pitches.size >= 7, `${t} có ít nốt khác nhau`);
    tr.chords.forEach((c) => c.forEach((n) => assert.ok(freq(n) > 40)));
  }
});
test('Thám tử: không trống, không nhịp đều kiểu tích tắc; nhịp chậm nhất', () => {
  assert.ok(TRACKS.detective.drums.every((d) => d === ''));
  assert.ok(TRACKS.detective.bpm < Math.min(TRACKS.timed.bpm, TRACKS.summit.bpm, TRACKS.quest.bpm));
  const rests = TRACKS.detective.bars.join(' ').split(' ').filter((x) => x.startsWith('r:')).length; assert.ok(rests >= 4, 'giai điệu có nghỉ, thưa');
});
test('phép tính nhanh nhẹn hơn, đỉnh Toán học phiêu lưu vừa phải', () => { assert.ok(TRACKS.timed.bpm >= 120 && TRACKS.quest.bpm >= 130 && TRACKS.summit.bpm < TRACKS.timed.bpm); });
test('đúng, đúng liên tiếp, sai: độ dài và tính chất', () => {
  const { m } = make(); m.unlock(); const len: Record<string, number> = {};
  (Object.keys(SFX) as SfxName[]).forEach((n) => { len[n] = m.sfx(n, 4); assert.ok(len[n] > 0 && len[n] < 3, n); });
  assert.ok(len.wrong <= 0.6, 'sai ngắn'); assert.ok(len.correct <= 1.1, 'đúng không kéo dài'); assert.ok(len.finish > len.correct, 'hoàn thành khác/dài hơn đúng');
});
test('đúng ≠ sai: hai tiếng dùng nốt khác nhau (tiếng đúng đi lên, tiếng sai đi xuống)', () => {
  const rec = (n: SfxName) => { const raw: [number, number][] = []; const c: any = { createOscillator: () => ({ type: '', frequency: { setValueAtTime: (v: number, at: number) => raw.push([v, at]), exponentialRampToValueAtTime() {} }, detune: {}, connect: (o: unknown) => o, start() {}, stop() {} }),
    createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (o: unknown) => o }), createBiquadFilter: () => ({ frequency: {}, connect: (o: unknown) => o }) }; SFX[n](c, {} as any, 0, 0); const by = new Map<number, number>(); for (const [v, at] of raw) by.set(+at.toFixed(3), Math.min(by.get(+at.toFixed(3)) ?? Infinity, v)); return [...by.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]); };
  const ok = rec('correct'), bad = rec('wrong');
  assert.ok(ok[1] > ok[0] && ok[2] > ok[1], 'đi lên'); assert.ok(bad[1] < bad[0], 'đi xuống'); assert.ok(Math.max(...bad) < Math.max(...ok));
});
test('không tạo AudioContext trước thao tác đầu tiên; mở khóa tạo đúng một cái', () => {
  const { m, ctxs } = make(); assert.equal(m.sfx('correct'), 0); m.startMusic('quest'); assert.equal(ctxs.length, 0); assert.equal(m.musicPlaying, false);
  m.unlock(); m.unlock(); assert.equal(ctxs.length, 1); assert.equal(m.musicPlaying, true, 'nhạc nền chờ mở khóa rồi phát');
});
test('bị chặn / không hỗ trợ: không lỗi', () => {
  const a = make({ throwOnCreate: true }); a.m.unlock(); assert.equal(a.m.sfx('correct'), 0); a.m.startMusic('summit'); a.m.leave(); assert.equal(a.m.getState().supported, false);
  const b = new AudioManager({ createContext: null, storage: null }); b.unlock(); assert.equal(b.answer(true), 0);
});
test('tắt tiếng lưu ở khóa cũ, đọc lại được, tắt cả nhạc nền lẫn hiệu ứng', () => {
  const { m, store } = make(); m.unlock(); m.startMusic('detective'); assert.equal(m.musicPlaying, true);
  m.setMuted(true); assert.equal(store[MUTE_KEY], '1'); assert.equal(m.musicPlaying, false); assert.equal(m.sfx('correct'), 0); assert.equal(m.answer(false), 0);
  assert.equal(make({ store }).m.getState().muted, true);
  m.setMuted(false); assert.equal(m.musicPlaying, true, 'bật lại: nhạc nền tiếp tục vì game vẫn đang chơi'); assert.ok(m.sfx('correct') > 0);
});
test('một nhạc nền tại một thời điểm; gọi lại cùng bản không khởi động lại; đổi game dừng bản cũ', () => {
  const { m, live, log } = make(); m.unlock(); m.startMusic('quest'); m.startMusic('quest'); assert.equal(live(), 1); assert.equal(log.filter((e) => e.startsWith('music:start')).length, 1);
  m.startMusic('detective'); assert.equal(live(), 1); assert.deepEqual(log.filter((e) => e.startsWith('music:')), ['music:start:quest', 'music:stop', 'music:start:detective']);
});
test('trả lời: nhạc nền KHÔNG bị dừng mà hạ nhỏ để nhường chỗ, rồi tiếp tục', () => {
  const { m, log } = make(); m.unlock(); m.startMusic('timed'); m.answer(true); assert.equal(m.musicPlaying, true);
  assert.ok(log.indexOf('duck') < log.findIndex((e) => e.startsWith('sfx:correct'))); m.answer(false); assert.equal(m.musicPlaying, true);
});
test('chuỗi đúng ≥3 dùng "streak", sai đặt lại', () => {
  const { m, log } = make(); m.unlock(); [true, true, true, false, true].forEach((x) => m.answer(x));
  assert.deepEqual(log.filter((e) => e.startsWith('sfx:')).map((e) => e.split(':')[1]), ['correct', 'correct', 'streak', 'wrong', 'correct']);
});
test('tạm dừng nhớ vị trí và tiếp tục đúng một lần; dừng hẳn thì bắt đầu lại từ đầu', () => {
  const { m, live } = make(); m.unlock(); m.startMusic('summit'); m.pauseMusic(); assert.equal(m.musicPlaying, false); assert.equal(live(), 0);
  m.resumeMusic(); m.resumeMusic(); assert.equal(m.musicPlaying, true); assert.equal(live(), 1);
  m.stopMusic(); assert.equal(m.musicPlaying, false); m.resumeMusic(); assert.equal(m.musicPlaying, false, 'đã dừng hẳn thì không tự phát');
});
test('rời game: dừng nhạc, hủy âm hẹn giờ, không tự phát lại khi bật/tắt tiếng', () => {
  const { m, live } = make(); m.unlock(); m.startMusic('quest'); m.schedule('finish', 500); m.leave(); assert.equal(m.musicPlaying, false); assert.equal(live(), 0);
  m.setMuted(true); m.setMuted(false); assert.equal(m.musicPlaying, false);
});
test('hàm dừng cũ không dừng nhạc của lượt mới', () => { const { m } = make(); m.unlock(); const stopOld = m.startMusic('quest'); m.startMusic('quest'); stopOld(); assert.equal(m.musicPlaying, false, 'cùng bản nhạc: hàm dừng thuộc game đó'); const s2 = m.startMusic('summit'); const s3 = m.startMusic('detective'); s2(); assert.equal(m.musicPlaying, true); s3(); assert.equal(m.musicPlaying, false); });
test('ẩn trang: dừng + suspend; hiện lại: tiếp tục không chồng', () => {
  const { m, ctxs, live } = make(); m.unlock(); m.startMusic('detective'); m.setHidden(true); assert.equal(m.musicPlaying, false); assert.equal(ctxs[0].st.suspended, 1);
  m.setHidden(true); m.setHidden(false); assert.equal(m.musicPlaying, true); assert.equal(live(), 1);
});
test('lỗi bên trong không làm hỏng', () => { const { m } = make(); m.unlock(); m.startMusic('timed'); m.answer(true); m.leave(); m.release(); });
