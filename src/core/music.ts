/**
 * Bốn bản nhạc nền (không lời) và công thức tạo tiếng. Mọi âm do trình duyệt tự tổng hợp bằng Web Audio:
 * không tệp âm thanh, không tải từ Internet, không dùng giai điệu có bản quyền (giai điệu do chính phần mềm sáng tác).
 * Mỗi bản có 8 ô nhịp, mỗi ô nhịp 8 phách "móc đơn"; lặp liền mạch (ô cuối dẫn về ô đầu).
 */
export type Theme = 'timed' | 'summit' | 'quest' | 'detective';
export type Ctx = BaseAudioContext;

const NOTE: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
/** "A4" → tần số (Hz). */
export function freq(n: string): number {
  const m = /^([A-G](?:#|b)?)(\d)$/.exec(n); if (!m) throw new Error('Nốt không hợp lệ: ' + n);
  const semi = (m[1] === 'Bb' ? 10 : NOTE[m[1]]) + (Number(m[2]) + 1) * 12; return 440 * Math.pow(2, (semi - 69) / 12);
}
/** Chuỗi "E5:1 G5:1 r:2" → danh sách [nốt|null, độ dài theo móc đơn]. */
export function parse(line: string): [string | null, number][] {
  return line.trim().split(/\s+/).map((t) => { const [n, d] = t.split(':'); return [n === 'r' ? null : n, Number(d)] as [string | null, number]; });
}

export interface Track {
  bpm: number; bars: string[]; chords: string[][]; bassRoots: string[]; lead: 'pluck' | 'marimba' | 'saw' | 'celesta';
  /** Mẫu trống theo 8 phách của mỗi ô nhịp: k=trống bass, s=trống nhẹ, h=chập chả nhẹ. '' = không có trống. */
  drums: string[]; pad: boolean; arp: boolean;
}
/** Mỗi bản: 8 ô nhịp × 8 phách. Tổng độ dài mỗi ô nhịp phải đúng 8 (được kiểm tra bằng bài kiểm thử). */
export const TRACKS: Record<Theme, Track> = {
  // Chinh phục phép tính – sôi động, nhanh nhẹn (Đô trưởng, 126 nhịp/phút)
  timed: {
    bpm: 126, lead: 'pluck', pad: false, arp: false,
    bars: ['E5:1 G5:1 E5:1 C5:1 E5:2 G5:2', 'D5:1 G5:1 D5:1 B4:1 D5:2 G5:2', 'C5:1 E5:1 A5:1 E5:1 C5:2 A4:2', 'A4:1 C5:1 F5:1 C5:1 A5:2 F5:2',
      'G5:2 E5:1 G5:1 C6:2 G5:2', 'B5:2 G5:1 B5:1 D6:2 B5:2', 'A5:2 F5:1 A5:1 C6:2 A5:2', 'G5:2 D5:1 G5:1 B5:2 D5:2'],
    chords: [['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['C4', 'E4', 'A4'], ['C4', 'F4', 'A4'], ['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['C4', 'F4', 'A4'], ['B3', 'D4', 'G4']],
    bassRoots: ['C3', 'G2', 'A2', 'F2', 'C3', 'G2', 'F2', 'G2'],
    drums: ['k.h.sh.h', 'k.h.sh.h', 'k.h.sh.h', 'k.h.sh.h', 'k.h.sh.h', 'k.h.sh.h', 'k.h.sh.h', 'k.h.shsh'],
  },
  // Chinh phục đỉnh Toán học – phiêu lưu, khám phá (Sol trưởng, 104 nhịp/phút, dàn dây + marimba)
  summit: {
    bpm: 104, lead: 'marimba', pad: true, arp: false,
    bars: ['G4:2 B4:2 D5:4', 'A4:2 D5:2 F#5:4', 'G5:2 E5:2 B4:2 E5:2', 'E5:2 G5:2 C6:4', 'B5:2 G5:2 D5:2 G5:2', 'F#5:2 A5:2 D6:4', 'C6:2 B5:2 G5:2 E5:2', 'F#5:4 A5:2 D5:2'],
    chords: [['G3', 'B3', 'D4'], ['D3', 'F#3', 'A3'], ['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['G3', 'B3', 'D4'], ['D3', 'F#3', 'A3'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3']],
    bassRoots: ['G2', 'D2', 'E2', 'C2', 'G2', 'D2', 'C2', 'D2'],
    drums: ['k.......', '....k...', 'k.......', '....k...', 'k.......', '....k...', 'k...k...', 'k...k.s.'],
  },
  // Giải cứu vương quốc – kỳ ảo, hành động (La thứ, 138 nhịp/phút)
  quest: {
    bpm: 138, lead: 'saw', pad: true, arp: true,
    bars: ['A4:1 C5:1 E5:2 A5:2 E5:1 C5:1', 'F5:2 A5:2 C6:2 A5:2', 'G5:1 E5:1 C5:2 E5:2 G5:2', 'D5:2 G5:2 B5:2 G5:2', 'A5:2 C6:2 E6:2 C6:2', 'C6:2 A5:2 F5:2 A5:2', 'B5:2 D6:2 G5:2 D6:2', 'E6:2 B5:2 G#5:2 B5:2'],
    chords: [['A3', 'C4', 'E4'], ['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['A3', 'C4', 'F4'], ['G3', 'B3', 'D4'], ['G#3', 'B3', 'E4']],
    bassRoots: ['A2', 'F2', 'C3', 'G2', 'A2', 'F2', 'G2', 'E2'],
    drums: ['k.s.k.s.', 'k.s.k.s.', 'k.s.k.s.', 'k.s.k.sk', 'k.s.k.s.', 'k.s.k.s.', 'k.s.k.s.', 'k.s.ksks'],
  },
  // Thám tử Toán học – bí ẩn, điều tra (Rê thứ, 84 nhịp/phút). KHÔNG có nhịp đều kiểu tích tắc, không có trống.
  detective: {
    bpm: 84, lead: 'celesta', pad: true, arp: false,
    bars: ['r:2 D5:3 E5:1 F5:2', 'r:1 D5:3 C5:1 Bb4:3', 'G4:2 Bb4:2 D5:4', 'C#5:3 E5:1 A4:4', 'r:2 A4:2 D5:2 F5:2', 'D5:4 r:1 F5:1 E5:2', 'C#5:2 E5:2 G5:2 E5:2', 'D5:6 r:2'],
    chords: [['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['G2', 'Bb2', 'D3'], ['A2', 'C#3', 'E3'], ['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['A2', 'C#3', 'E3'], ['D3', 'F3', 'A3']],
    bassRoots: ['D2', 'Bb1', 'G2', 'A2', 'D2', 'Bb1', 'A2', 'D2'],
    drums: ['', '', '', '', '', '', '', ''],
  },
};
export const STEPS_PER_BAR = 8;
export const stepSeconds = (t: Track) => 60 / t.bpm / 2; // một "móc đơn"

// ---------------- công thức tiếng ----------------
interface Tone { f: number; at: number; dur: number; vol: number; type?: OscillatorType; attack?: number; decay?: 'exp' | 'hold'; cutoff?: number; detune?: number; vibrato?: number; to?: number }
export function tone(c: Ctx, out: AudioNode, o: Tone) {
  const osc = c.createOscillator(), g = c.createGain(), end = o.at + o.dur;
  osc.type = o.type ?? 'sine'; osc.frequency.setValueAtTime(o.f, o.at); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, end);
  if (o.detune) osc.detune.value = o.detune;
  if (o.vibrato) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = 5.5; d.gain.value = o.vibrato; l.connect(d).connect(osc.frequency); l.start(o.at); l.stop(end + 0.05); }
  const att = Math.min(o.attack ?? 0.008, o.dur * 0.5);
  g.gain.setValueAtTime(0.0001, o.at); g.gain.exponentialRampToValueAtTime(Math.max(o.vol, 0.0002), o.at + att);
  if (o.decay === 'hold') { g.gain.setValueAtTime(o.vol, Math.max(o.at + att, end - 0.12)); }
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  let src: AudioNode = osc; if (o.cutoff) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cutoff; src = osc.connect(f); }
  src.connect(g).connect(out); osc.start(o.at); osc.stop(end + 0.05);
}
let noiseBuf: AudioBuffer | null = null; let noiseCtx: BaseAudioContext | null = null;
export function noise(c: Ctx, out: AudioNode, at: number, dur: number, vol: number, hp = 6000, kind: BiquadFilterType = 'highpass') {
  if (!noiseBuf || noiseCtx !== c) { const len = Math.floor(c.sampleRate * 0.5); noiseBuf = c.createBuffer(1, len, c.sampleRate); const d = noiseBuf.getChannelData(0); let s = 987654321; for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } noiseCtx = c; }
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); src.buffer = noiseBuf; f.type = kind; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); src.connect(f).connect(g).connect(out); src.start(at); src.stop(at + dur + 0.02);
}
function lead(c: Ctx, out: AudioNode, kind: Track['lead'], f: number, at: number, dur: number) {
  switch (kind) {
    case 'pluck': tone(c, out, { f, at, dur: Math.min(dur, 0.32), vol: 0.1, type: 'triangle', cutoff: 3500 }); tone(c, out, { f: f * 2, at, dur: 0.12, vol: 0.025 }); break;
    case 'marimba': tone(c, out, { f, at, dur: Math.min(dur + 0.1, 0.6), vol: 0.12, type: 'sine', attack: 0.004 }); tone(c, out, { f: f * 4, at, dur: 0.08, vol: 0.04 }); tone(c, out, { f: f * 2, at, dur: 0.2, vol: 0.03 }); break;
    case 'saw': tone(c, out, { f, at, dur: dur * 0.95, vol: 0.05, type: 'sawtooth', cutoff: 2200, vibrato: 3, attack: 0.012 }); tone(c, out, { f, at, dur: dur * 0.95, vol: 0.03, type: 'square', cutoff: 1500, detune: 7 }); break;
    case 'celesta': tone(c, out, { f, at, dur: Math.min(dur + 0.4, 1.4), vol: 0.07, type: 'sine', attack: 0.006 }); tone(c, out, { f: f * 3, at, dur: 0.25, vol: 0.02 }); tone(c, out, { f: f * 5.04, at, dur: 0.12, vol: 0.008 }); break;
  }
}
/** Phát ô nhịp `bar` (0..7) bắt đầu tại thời điểm t; trả về thời lượng ô nhịp (giây). */
export function playBar(theme: Theme, c: Ctx, out: AudioNode, bar: number, t: number): number {
  const tr = TRACKS[theme], st = stepSeconds(tr), len = STEPS_PER_BAR * st;
  let at = t; for (const [n, d] of parse(tr.bars[bar])) { if (n) lead(c, out, tr.lead, freq(n), at, d * st); at += d * st; }
  const root = freq(tr.bassRoots[bar]);
  if (theme === 'detective') {
    tone(c, out, { f: root, at: t, dur: len * 1.05, vol: 0.08, type: 'triangle', cutoff: 500, attack: 0.5 });
  } else if (tr.arp) { for (let i = 0; i < 8; i++) tone(c, out, { f: i % 2 ? root * 2 : root, at: t + i * st, dur: st * 0.9, vol: 0.075, type: 'triangle', cutoff: 700, attack: 0.006 }); }
  else { for (const p of [0, 3, 4, 7]) tone(c, out, { f: p === 3 || p === 7 ? root * 2 : root, at: t + p * st, dur: st * (p === 0 ? 2.6 : 1.6), vol: 0.09, type: 'triangle', cutoff: 600, attack: 0.006 }); }
  if (tr.pad) for (const n of tr.chords[bar]) { tone(c, out, { f: freq(n), at: t, dur: len * 1.02, vol: theme === 'detective' ? 0.018 : 0.022, type: 'sawtooth', cutoff: theme === 'detective' ? 600 : 900, attack: len * 0.25, detune: 5 }); }
  const dr = tr.drums[bar] ?? '';
  for (let i = 0; i < dr.length; i++) { const x = dr[i], a = t + i * st;
    if (x === 'k') tone(c, out, { f: 120, to: 45, at: a, dur: 0.16, vol: 0.16, attack: 0.003 });
    else if (x === 's') noise(c, out, a, 0.09, 0.05, 1800);
    else if (x === 'h') noise(c, out, a, 0.04, 0.018, 7000); }
  return len;
}

// ---------------- hiệu ứng ngắn ----------------
export type SfxName = 'select' | 'start' | 'correct' | 'streak' | 'wrong' | 'unlock' | 'finish';
const arp = (c: Ctx, o: AudioNode, t: number, notes: string[], step: number, vol: number, dur = 0.5) => notes.forEach((n, i) => { const f = freq(n); tone(c, o, { f, at: t + i * step, dur, vol, type: 'triangle', cutoff: 5000 }); tone(c, o, { f: f * 2, at: t + i * step, dur: dur * 0.5, vol: vol * 0.3 }); });
export const SFX: Record<SfxName, (c: Ctx, o: AudioNode, t: number, n: number) => number> = {
  select: (c, o, t) => { tone(c, o, { f: 700, at: t, dur: 0.07, vol: 0.07 }); return 0.1; },
  start: (c, o, t) => { arp(c, o, t, ['G4', 'C5', 'E5'], 0.1, 0.1, 0.25); return 0.5; },
  /** Đúng: giai điệu ngắn đi lên Đô–Mi–Sol–Đô cao, ngân bằng hợp âm; vui và rõ. */
  correct: (c, o, t) => { arp(c, o, t, ['C5', 'E5', 'G5', 'C6'], 0.085, 0.15, 0.3); for (const n of ['C5', 'E5', 'G5', 'C6']) tone(c, o, { f: freq(n), at: t + 0.34, dur: 0.6, vol: 0.06, type: 'triangle' }); [2093, 2637].forEach((f, i) => tone(c, o, { f, at: t + 0.4 + i * 0.07, dur: 0.18, vol: 0.03 })); return 1.0; },
  /** Đúng liên tiếp (n ≥ 3): cao dần theo chuỗi, thêm một quãng nữa và lấp lánh. */
  streak: (c, o, t, n) => { const k = Math.pow(2, Math.min(5, Math.max(0, n - 3)) / 12), seq = ['C5', 'E5', 'G5', 'C6', 'E6']; seq.forEach((x, i) => { tone(c, o, { f: freq(x) * k, at: t + i * 0.07, dur: 0.28, vol: 0.14, type: 'triangle', cutoff: 6000 }); });
    for (const x of ['C5', 'G5', 'E6']) tone(c, o, { f: freq(x) * k, at: t + 0.36, dur: 0.7, vol: 0.06, type: 'triangle' }); [2637, 3136, 3951].forEach((f, i) => tone(c, o, { f: f * k, at: t + 0.4 + i * 0.06, dur: 0.18, vol: 0.03 })); return 1.1; },
  /** Sai: hai nốt mềm đi xuống (Mi–Đô) trong khoảng 0,5 giây; êm, không gắt, không đáng sợ. */
  wrong: (c, o, t) => { tone(c, o, { f: freq('E4'), at: t, dur: 0.22, vol: 0.13, type: 'triangle', cutoff: 1500, attack: 0.012 }); tone(c, o, { f: freq('C4'), to: freq('C4') * 0.985, at: t + 0.2, dur: 0.34, vol: 0.13, type: 'triangle', cutoff: 1200, attack: 0.012 }); return 0.55; },
  unlock: (c, o, t) => { tone(c, o, { f: 1700, to: 900, at: t, dur: 0.05, vol: 0.05, type: 'square', cutoff: 3500 }); arp(c, o, t + 0.12, ['C5', 'E5', 'A5'], 0.09, 0.1, 0.3); return 0.6; },
  /** Hoàn thành: giai điệu mừng ngắn, dài hơn tiếng "đúng" để phân biệt. */
  finish: (c, o, t) => { [['C5', 0], ['C5', 0.15], ['C5', 0.3], ['F5', 0.45], ['E5', 0.8], ['G5', 0.95]].forEach(([n, a]) => { tone(c, o, { f: freq(n as string), at: t + (a as number), dur: n === 'G5' ? 0.9 : 0.16, vol: 0.1, type: 'sawtooth', cutoff: 2600 }); tone(c, o, { f: freq(n as string) / 2, at: t + (a as number), dur: n === 'G5' ? 0.9 : 0.16, vol: 0.06, type: 'triangle' }); }); return 1.9; },
};
