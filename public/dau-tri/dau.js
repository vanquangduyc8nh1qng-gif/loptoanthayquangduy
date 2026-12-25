// ĐẤU TRÍ - cuộc đua tới cúp: luật, bot, vẽ và điều khiển
'use strict';
{
const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* ---------- Số để chỉnh ---------- */
const TOC = 58, NL_DAU = 0, NL_MAX = 5, PHAT = 3.4, NGHI = 1.35, HOI = 9, DUNG = 104, SAO_NL = 5; // DUNG: đứng cách boss, SAO_NL: mấy sao đổi 1 năng lượng
const DUNGX = { nam: 26, da: 28, rong: 46, rong2: 38, cua: 20, ech: 22, cu: 24, oc: 28, ...Object.fromEntries(Object.entries(BOSS).filter(([, b]) => b.co).map(([k, b]) => [k, Math.max(26, b.co / 2 - 70)])) }, MAU1 = 50, CAU = 2;
// máu nhân vật: đầy, giây nằm khi hết máu, hồi khi đúng, hồi khi hạ boss, đòn boss, đòn skill
const HP = 300, GUC = 6, HOI_DUNG = 15, HOI_HA = 80, DON_SKILL = { cau: 55, tuong: 80, bang: 50, bao: 40, chuoi: 70, khoi: 30, doi: 0, leo: 45, thuoc: 0, trieu: 100, loc: 70 };
const HOI1 = [25, 150]; // đua với bot chỉ có một mạng nên hồi nhiều hơn: [khi đúng, khi hạ quái]
const DON1 = 0.6; // và mỗi đòn của quái chỉ bằng chừng này so với chơi 2 máy
const donQuai = (s, p) => Math.round(DON_QUAI[s] * (motMang() ? DON1 : 1) * (p.mau <= p.max / 2 ? GIAN : 1) / 5) * 5;
const SAI_MAX = 3; // sai chừng này câu liền thì bị loại, bên kia đi tiếp một mình
// đòn của quái theo chặng (hai đường như nhau), GIAN: nhân thêm khi quái còn nửa máu. Càng gần cúp càng đau
const DON_QUAI = { s0: 70, a1: 85, b1: 85, s2: 105, a2: 125, b2: 125, s3: 150 }, GIAN = 1.25;
const STUN = { cau: 4.4, tuong: 9.6, bang: 4.6, leo: 4.2, chuoi: 2 }, LUI = 170; // giây bị choáng dọc đường, LUI: Thiên lôi đẩy lùi bao xa
const HOI_DEN = 100; // người đến sau kịp tới sân đấu thì được hồi chừng này máu
const DON_LAN = 20; // dọc đường, mỗi câu đúng đánh lan sang đối thủ chừng này máu (chí mạng gấp đôi)
// đấu tay đôi trước boss cuối: mỗi mức [thêm mấy lớp, độ khó, máu mỗi đòn]. Cứ BAC câu đúng của cả hai thì lên một mức
const MUC = [[0, 0, 40], [0, 1, 50], [0, 2, 65], [1, 1, 80], [1, 2, 100]], BAC = 3, SAN = [[1190, 572], [1350, 572]], STUN_DAU = { cau: 2.5, bang: 2.5, leo: 2.5, tuong: 4, chuoi: 1.5 };
const BOT = [{ t: [17, 27, 42], p: [0.8, 0.66, 0.52], s: 0.012 }, { t: [6.6, 10.7, 17.5], p: [0.89, 0.77, 0.63], s: 0.06 }, { t: [5.2, 8.7, 14.5], p: [0.93, 0.85, 0.74], s: 0.09 }, { t: [4.6, 7.6, 12.6], p: [0.97, 0.92, 0.84], s: 0.14 }];
const MOC = { s0: [0, 0.17], a1: [0.17, 0.38], b1: [0.17, 0.38], s2: [0.38, 0.52], a2: [0.52, 0.73], b2: [0.52, 0.73], s3: [0.73, 1] }, NGA = { s0: ['a1', 'b1'], s2: ['a2', 'b2'] }, SAU = { a1: 's2', b1: 's2', a2: 's3', b2: 's3' };

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const toan = s => esc(s).replace(/\{((?:\^\{[^{}]*\}|[^{}\/])+)\/((?:\^\{[^{}]*\}|[^{}])+)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/√\[([^\]]*)\]/g, '<span class="rt">√<span>$1</span></span>').replace(/√(\d)/g, '<span class="rt">√<span>$1</span></span>').replace(/\n/g, '<br>');
let O = { mode: 'bot', the: -1, g: [5, 5], hk: 0, n: ['', ''], bot: 1, snd: true, ch: [0, 1], ao: 0, cup: 0 }; try { O = { ...O, ...JSON.parse(localStorage.getItem('dautri') || '{}') }; } catch { }
const luu = () => { try { localStorage.setItem('dautri', JSON.stringify(O)); } catch { } };
const touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Âm thanh ---------- */
let ac; const beep = (f, d = 0.12, t = 0, type = 'triangle', v = 0.16, f2 = f) => { if (!O.snd || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f2, T + d); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.001, T + d); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d); };
let nb; const xi = (f0, f1, d, q = 1, v = 0.25, t = 0) => { if (!O.snd || !ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = nb.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; n.buffer = nb; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + d); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.001, T + d); n.connect(f).connect(g).connect(ac.destination); n.start(T); n.stop(T + d); };
const amNo = (v = 0.5) => { xi(900, 60, 0.7, 0.5, v); beep(120, 0.5, 0, 'sine', v * 0.7, 32); };
const am = { ok() { beep(660, 0.1); beep(880, 0.16, 0.09); }, no() { beep(210, 0.3, 0, 'square', 0.1, 110); }, ban() { xi(400, 2600, 0.35, 1, 0.22); beep(260, 0.3, 0, 'sawtooth', 0.07, 1100); }, do() { beep(1040, 0.12); beep(1560, 0.3, 0.06); xi(5000, 7000, 0.3, 3, 0.2); }, bao() { beep(900, 0.09, 0, 'square', 0.09); beep(900, 0.09, 0.15, 'square', 0.09); }, gam(k) { const f = { rong: 90, rong2: 80, da: 70, cu: 420, oc: 200, ech: 160, cua: 240, nam: 300 }[k] || BOSS[k]?.gam || 180; beep(f, 0.6, 0, 'sawtooth', 0.2, f * 0.5); xi(f * 5, f * 2, 0.6, 1, 0.25); }, ha() { amNo(0.6); [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 0.6 + i * 0.09)); }, sao() { beep(1320, 0.07, 0, 'triangle', 0.08); beep(1760, 0.1, 0.06, 'triangle', 0.08); }, dem() { beep(440, 0.12); }, chay() { beep(880, 0.35); }, thang() { [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.26, i * 0.13)); },
  trung(k) { if ('cau tuong d0 toc b_rong chuoi'.includes(k)) amNo(0.45); else if ('bang bao d1 khien'.includes(k)) { xi(6000, 2400, 0.35, 4, 0.35); [1800, 2400, 3100].forEach((f, i) => beep(f, 0.18, i * 0.03, 'sine', 0.09, f * 0.7)); } else if ('d2 d3 leo b_cua'.includes(k)) { xi(3200, 700, 0.18, 1.2, 0.4); beep(170, 0.16, 0, 'square', 0.14, 60); } else { xi(1200, 200, 0.4, 1, 0.4); beep(200, 0.25, 0, 'sine', 0.22, 70); } } };
// nhạc nền tự sinh, đánh boss thì dồn hơn
let nn = 0, nk = 0; function nhac() { if (!ac || !O.snd || !G || G.ngung || G.het || $('game').hidden) { nn = 0; return; } const boss = G.p[0].mode === 'boss', d = boss ? 0.15 : 0.18, T = ac.currentTime; if (nn < T) nn = T + 0.05; while (nn < T + 0.4) { const t = nn - T, b = Math.floor(nk / 16) % 4, R = [0, 5, 3, 7][b], N = [0, 7, 12, 7, 3, 7, 12, 15, 0, 7, 10, 12, 15, 12, 10, 7]; if (nk % 4 === 0) beep(110 * 2 ** (R / 12) * (boss ? 0.75 : 1), d * 2.6, t, 'triangle', 0.1); if (boss ? nk % 2 === 0 : nk % 4 === 2) beep(440 * 2 ** ((R + N[nk % 16]) / 12), d * 1.4, t, 'square', 0.017); if (nk % 8 === 4) xi(1800, 900, 0.09, 1, 0.06, t); if (boss && nk % 8 === 0) beep(90, 0.14, t, 'sine', 0.2, 40); nn += d; nk++; } }

/* ---------- Trạng thái trận ---------- */
let canhG = 0, RU = [], QUAY = 0; // cảnh của trận, rương đang mở, thời gian quay chậm
const CANHV = [{ ten: 'Bình minh', nhan: '#fff6e0', nang: 'rgba(255,226,150,.07)' }, { ten: 'Hoàng hôn rực lửa', nhan: '#ffc9a0', nang: 'rgba(255,90,40,.14)' }, { ten: 'Đêm trăng', nhan: '#8a9ae6' }, { ten: 'Bão tuyết', nhan: '#d3e2ff', tuyet: 1 }, { ten: 'Dưới làn nước', nhan: '#b4e2ff' }, { ten: 'Tàn lửa bay', nhan: '#ffc4ae', nang: 'rgba(255,60,20,.07)' }, { ten: 'Bão cát', nhan: '#ffe2b0', nang: 'rgba(230,160,70,.12)' }, { ten: 'Cực quang', nhan: '#a9b6f2' }];
let G = null, W = null, bay = [], chu = [], nho = [], BV = {}, SAO = {};
for (const k in DOAN) { SAO[k] = []; for (let d = 46; d < DOAN[k].len - 16; d += 62) if (Math.abs(d - DOAN[k].bd) > 70 && d < (k === 's3' ? DOAN[k].bd : 1e9)) SAO[k].push(d); }
const doi = i => 1 - i, kia = i => i === 1, laBot = i => G.tu || i === 1 && G.kieu === 'bot', mucBot = i => G.muc ? G.muc[i] : G.bot, conMinh = i => G.loai === doi(i) || G.dau?.xong && G.dau.thua === doi(i); // G.tu, G.muc: chỉ để chạy thử cân bằng, máy đánh cả hai bên
const motMang = () => G.kieu === 'bot' && !G.hs; // đua với bot: hết máu là chết hẳn. G.hs: chỉ để chạy thử cân bằng theo luật 2 máy
function moi(net) { const de = net ? net.de : deDung(), hk = net ? net.hk : O.hk; // net: { ch, lop, n, ln, hat } của bạn ở máy kia, lop và hat là lớp và hạt giống bộ đề chung
  const lop = net ? net.lop : O.g[0], g = [lop, lop];
  const ch = [O.ch[0], net ? net.ch : pick(NV.map((_, c) => c).filter(c => c !== O.ch[0]))], ln = net ? net.ln : 0;
  const ao = net ? net.ao : [0, 0, 1, 2][O.bot]; const vung = net ? net.the : O.the >= 0 ? O.the : pick(THE.map((_, k) => k).filter(k => k !== the)); moTheGioi(vung); canhG = net ? THE[vung].canh[net.canh % THE[vung].canh.length] : pick(THE[vung].canh); RU = []; QUAY = 0; doiAnh = 0;
  G = { the: vung, dau: null, ao: [O.ao, ao], kieu: net ? 'net' : 'bot', bot: net ? -1 : O.bot, g, hat: net ? net.hat : String(Math.random()), de, hk: de ? 0 : hk, ch, dem: 3.2, t: 0, id: 1, het: 0, loai: -1, tLoai: 0, vay: -1, tVay: 0, ngung: false,
    n: [O.n[0].trim() || 'Bạn', net ? net.n : `Bot ${NV[ch[1]].ten}`],
    p: [0, 1].map(i => ({ lane: i ? 1 - ln : ln, hp: HP, hpm: HP, dc: 0, manh: 0, yeu: 0, seg: 's0', d: 0, mode: 'run', re: null, ha: {}, mau: 4, max: 4, trg: 0, them: 0, cho: 0, combo: 0, best: 0, noi: null, nham: 1, an: {}, sao: 0, nl: NL_DAU, hoi: 0, q: null, cat: null, kq: null, def: null, so: {}, stun: 0, kieu: '', cham: 0, nhanh: 0, khien: 0, goi: 0, mo: 0, bt: 0, dung: 0, sai: 0, dodo: 0, ban: 0, rec: CHU_DE[g[i]].map(() => [0, 0]), nk: [], qua: [], lien: 0, vui: 0 })) };
  BO = {}; napNguoi(ch[0], O.ao); napNguoi(ch[1], ao); vao();
}
const tien = p => { const [a, b] = MOC[p.seg]; return a + (b - a) * p.d / DOAN[p.seg].len; };
const D = p => DUONG[p.lane][p.seg], conBoss = p => !p.ha[p.seg];
function bao(i, txt, mau = '#fff') { chu.push({ i, txt, mau, t: 0, to: 1 }); }
/* ---------- Đề ---------- */
// Đua với bot: mỗi bên một bộ trộn, giữ qua các trận để đua lại vẫn gặp dạng mới.
// 2 máy: câu thứ n của mỗi phần (đường đua, sân đấu, câu đỡ từng mức) giống hệt nhau ở cả hai máy, ai làm nhanh thì sang câu trước.
const TEN_HK = ['', 'học kì 1', 'học kì 2'], RIENG = {}, boTron = i => RIENG[i + '.' + G.hk] ??= taoDe(undefined, G.hk); // mỗi học kì một bộ trộn
const MACH = [0, 0, 1, 0, 1, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2], CAU_NGA = { a1: 2, b1: 3, a2: 3, b2: 4 }; let BO = {}; // MACH: độ khó lần lượt của bộ đề đường đua, hết thì quay lại từ câu thứ 7
const mucSan = m => { const [tang, k] = MUC[Math.min(m, MUC.length - 1)], lop = G.hk ? G.g[0] : Math.min(9, G.g[0] + tang); return [lop, tang && lop === G.g[0] ? 2 : k]; };
const TAP_KHO = new WeakMap(), tapKho = d => { if (!TAP_KHO.has(d)) TAP_KHO.set(d, cauKho(d.cau)); return TAP_KHO.get(d); }; // để riêng, không ghi vào đề vì mã đề tính từ nội dung đề
function cauChung(p, kenh, lv) { // lấy câu sớm nhất chưa trả lời và không đang để dở (đang làm mà bị skill thì câu cũ để dở)
  const K = G.de && tapKho(G.de), tat = kenh === 'tat', vong = K && kenh === 'duong' && p.seg[0] === 'b' && K.size < G.de.cau.length, hop = i => tat ? K.has(i) : !vong || !K.has(i), soHop = K ? tat ? K.size : G.de.cau.length - (vong ? K.size : 0) : 0; if (G.de) kenh = 'thay'; // đường tắt chỉ lấy câu khó, đường vòng chỉ lấy câu thường
  const xong = p.so[kenh] || [], giu = [p.q, p.cat, p.q0].filter(q => q?.kenh === kenh).map(q => q.stt); let n = 0;
  const lay = n => layCau(kenh, n + 1), trung = n => G.de && (!hop(lay(n).i) || soHop > giu.length && giu.some(s => lay(s - 1).i === lay(n).i)); // đề ngắn quay vòng thì không đưa lại đúng câu đang để dở
  while (xong.includes(n + 1) || giu.includes(n + 1) || trung(n)) n++;
  return { ...lay(n), kenh, stt: n + 1, tat: tat ? 1 : 0 };
}
function layCau(kenh, stt) { // câu thứ stt của một phần trong bộ đề chung
  const B = BO[kenh] ??= { ke: G.de ? deThay() : taoDe(G.hat + kenh, G.hk), ds: [] };
  while (B.ds.length < stt) { const j = B.ds.length, [lop, k] = kenh === 'duong' ? [G.g[0], MACH[j < MACH.length ? j : 7 + (j - 7) % (MACH.length - 7)]] : kenh === 'san' ? mucSan(j >> 1) : kenh === 'tat' ? [G.g[0], 2] : [G.g[0], +kenh[2] || 0]; B.ds.push(B.ke(lop, k)); }
  return B.ds[stt - 1];
}
function deThay() { // đi lần lượt hết bộ đề rồi mới quay lại; có chọn trộn thì mỗi vòng xáo một lần, 2 máy xáo giống nhau
  const D = G.de, ng = quay(hat(G.hat)); let T = []; return () => { if (!T.length) { T = D.cau.map((_, i) => i); if (D.tron) for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(ng() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } } const i = T.shift(); return { ...D.cau[i], i, lop: G.g[0], time: D.giay }; };
}
const soCau = (p, s = p.seg) => (G.kieu === 'net' || G.de) && 'ab'.includes(s[0]) ? CAU_NGA[s] : DUONG[p.lane][s].cau.length; // 2 máy: đường tắt ít câu mà khó, đường vòng thêm một câu thường
function cauMoi(i, lv, boss, lop) { // boss: câu của boss hoặc sân đấu, không thì là câu đỡ skill
  const p = G.p[i], q = G.kieu === 'net' || G.de && !laBot(i) ? cauChung(p, !boss ? 'do' + lv : p.mode === 'dau' ? 'san' : p.seg[0] === 'a' ? 'tat' : 'duong', lv) : boTron(i)(lop || G.g[i], lv, p.goi > 0 && boss);
  q.id = G.id++; q.boss = boss; q.left = boss ? 0 : q.time; if (boss && p.mo > 0) { p.mo--; q.mo = 5; } if (boss && p.goi > 0 && q.type === 'pick') { p.goi--; q.cat = mix(q.opts.filter(o => o !== q.a)).slice(0, 2); }
  if (laBot(i)) { const B = BOT[mucBot(i)]; p.bt = B.t[lv] * (0.6 + Math.random() * 0.8) + (q.mo ? 5 : 0); p.bok = Math.random() < B.p[lv] + (q.cat ? 0.15 : 0); } return q;
}
const theBoss = (i, b) => { if (laBot(i)) return; const B = BOSS[b], d = document.createElement('div'); d.className = 'gb c' + i; d.style.setProperty('--k', B.mau); d.innerHTML = `${B.v}<b>${B.ten}</b><em>Hệ ${B.he}</em>`; $('arena').append(d); setTimeout(() => d.remove(), 2100); };
const cauBoss = i => { const p = G.p[i], L = D(p).cau, k = Math.min(L.length - 1, p.trg); p.q = cauMoi(i, L[k], true); };
function vaoBoss(i) { const p = G.p[i]; p.mode = 'boss'; if (p.gapBoss !== p.seg) { p.gapBoss = p.seg; if (G.dau) p.nham = 1; p.max = p.mau = soCau(p) * CAU + p.them; p.trg = 0; p.them = 0; nho[i].mh = p.mau; if (!kia(i)) { am.gam(D(p).b); theBoss(i, D(p).b); } } if (!p.def && !p.kq) cauBoss(i); }

// ---- chỗ tung và chỗ trúng, tính theo vị trí đang vẽ
const tayNv = i => { const [x, y] = cho(i); return [x + (nho[i].f ? -34 : 34), y - 48]; }, nguc = i => { const [x, y] = cho(i); return [x, y - 38]; }, bossO = (ln, s) => { const [x, y] = DUONG[ln][s].bp; return [x + 10, y + 14]; }, nguBoss = (ln, s) => { const [x, y] = bossO(ln, s); return [x, y - CAOQ(DUONG[ln][s].b) * 0.46]; };
const so = (x, y, txt, mau, to = 1.3) => chu.push({ x, y, txt, mau, t: 0, to }), BVs = (ln, s) => BV[ln + s] ??= { hit: 0, atk: 0, die: 0, to: 0 };
const dangVay = () => G.vay >= 0 && G.loai < 0 && !G.dau; // một bên đã tới sân đấu, bên kia còn trên đường: hết máu là bị loại hẳn
function matMau(i, dmg, tre = 0.45) { // nhân vật mất máu. Hết máu: 2 máy thì nằm một lúc rồi đứng dậy đầy máu, đua với bot thì chết hẳn
  const p = G.p[i]; if (!dmg || p.hp <= 0 || p.mode === 'chet') return; p.hp = Math.max(0, p.hp - dmg); chu.push({ i, txt: `−${dmg}`, mau: '#ff6a5e', t: -tre, to: 1.35 }); if (p.hp > 0) return; if (G.dau && p.mode === 'dau') { ketDau(i); return; } if (dangVay()) { p.ly = i === G.vay ? 'guc' : 'vay'; biLoai(i); return; }
  if (motMang()) { p.ly = 'het'; if (conMinh(i)) hetTran(i); else biLoai(i); return; }
  p.stun = Math.max(p.stun, GUC); p.kieu = 'guc'; p.combo = 0; chu.push({ i, txt: 'Hết máu!', mau: '#ff6a5e', t: -tre - 0.5, to: 1.5 });
}
const CUP_QUA = 10, QUA = { nl: ['+2 năng lượng', '#ffd23f', 'Đủ sức tung skill sớm hơn'], hp: ['Hồi 150 máu', '#8df07a', 'Khỏe lại để đánh con sau'], khien: ['Khiên miễn phí', '#bfe6fb', 'Đỡ hộ bạn một đòn'], toc: ['Giày gió 5 giây', '#ffb52b', 'Chạy nhanh gấp đôi'], cup: ['Kho báu: +' + CUP_QUA + ' cúp', '#ffe27a', 'Phần thưởng hạ boss cuối'] };
const demQua = L => Object.keys(QUA).map(q => [QUA[q][0], L.filter(x => x === q).length]).filter(x => x[1]).map(([t, n]) => n > 1 ? `${t} ×${n}` : t).join(', ');
/* Hạt đậu: điểm thưởng chung với trang lớp, luật tính nằm ở trang-lop/src/chung/vuon.js. Chỉ có ở bản trên trang lớp (WEB). */
let EM = null; // em đang đăng nhập; chưa hỏi được thì hạt chờ trong hangDoi
const hangDoi = [], HAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3C18 3 21 7 21 12C21 18 17 21 12 21C6 21 3 18 3 15C3 12 6 12 6 9C6 5 9 3 13 3Z" fill="#a6dc5a" stroke="#1d4f2a" stroke-width="1.6"/><path d="M10 8Q11 6 14 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
/** viec: 'haQuai' hoặc 'thangTran'. Trả về số hạt vừa được, null nếu không phải bản trên trang lớp. */
function congHat(viec, x = {}, g = G, tuNap = !!g.de && O.deWeb === 'may') {
  if (!WEB || !globalThis.VUON) return null; if (!EM) { hangDoi.push([viec, x, g, tuNap]); return { hat: 0 }; }
  const r = VUON.thuong(EM.id, v => VUON[viec](v, { ...x, thap: tuNap || g.g[0] < EM.lop })); g.hat_ = (g.hat_ || 0) + r.hat; g.hetHat = r.het; veHat(); return r;
}
function veHat() { const e = $('hatdau'); if (!e || !EM) return; e.innerHTML = HAT + `<span>${VUON.viHat(VUON.docVuon(EM.id))} hạt đậu</span>`; e.hidden = false; }
// quayLai: vừa rời tab rồi quay lại thì có thể đã đổi em, nên bỏ hạt chờ của trận trước
function nhanEm(x, quayLai) { // biết em nào đang chơi: đổi tài khoản giữa chừng thì hạt từ đây về sau tính cho em mới
  EM = { id: String(x.id || ''), lop: x.lop | 0 }; for (const y of hangDoi.splice(0)) if (!quayLai || y[2] === G) congHat(...y); veHat(); VUON.dongBo(EM.id).then(veHat);
}
const chuHat = r => !r ? '' : r.hat ? `<strong>${HAT}+${r.hat} hạt đậu${r.moi ? ', <span style="white-space:nowrap">quái mới!</span>' : ''}</strong>` : r.het ? `<strong>${HAT}Đủ hạt hôm nay rồi</strong>` : '';
function theQua(s, q, r) { // thẻ quà to giữa màn, hiện lúc rương bật nắp
  const g = G, b = BOSS[DUONG[G.p[0].lane][s].b].ten; setTimeout(() => { if (G !== g) return; const d = document.createElement('div'); d.className = 'qua'; d.style.setProperty('--k', QUA[q][1]); d.innerHTML = `<i>${QUA_HINH[q]}</i><span><small>Quà hạ ${esc(b)}</small><b>${esc(QUA[q][0])}</b><em>${QUA[q][2]}</em>${chuHat(r)}</span>`; $('arena').append(d); am.sao(); setTimeout(() => d.remove(), 2700); }, calm ? 0 : 900);
}
const QUA_HINH = Object.fromEntries(Object.entries({ nl: '<path d="M36 6 14 36h15l-5 22 24-32H33z"/>', hp: '<path d="M32 56C8 38 6 24 12 16c6-8 16-6 20 3 4-9 14-11 20-3 6 8 4 22-20 40z"/>', khien: '<path d="M32 6 54 14v16c0 14-9 23-22 28C19 53 10 44 10 30V14z"/><path d="M32 15v33c8-4 13-10 13-19V20z" fill="#14080b" opacity=".28"/>', toc: '<path d="M10 20h20l4 14 20 6v10H12z"/><path d="M2 26h10M0 34h11M4 42h8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>', cup: '<path d="M18 8h28v14c0 10-6 17-14 17s-14-7-14-17z"/><path d="M18 12H8c0 10 4 15 11 16M46 12h10c0 10-4 15-11 16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M28 38h8v9h8v8H20v-8h8z"/>' }).map(([k, v]) => [k, `<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${v}</svg>`]));
function hinhRuong(i, s, q) { const [x, y] = bossO(G.p[i].lane, s); RU.push({ x, y: y + 6, t: -1.35, q, i }); G.p[i].qua.push(q); if (!kia(i)) theQua(s, q, congHat('haQuai', { quai: DUONG[G.p[i].lane][s].b, thu: Object.keys(G.p[i].ha).length, bot: G.bot })); chu.push({ i, txt: QUA[q][0], mau: QUA[q][1], t: -2.1, to: 1.3 }); }
function moRuong(i, s) { // rương rơi ra sau mỗi boss, quà ngẫu nhiên; boss cuối luôn cho kho báu
  const p = G.p[i], q = s === 's3' ? 'cup' : pick([...(p.hp <= p.hpm - 150 ? ['hp', 'hp'] : []), ...(p.nl <= NL_MAX - 2 ? ['nl', 'nl'] : []), ...(p.khien ? [] : ['khien']), 'toc']); // chỉ cho món nhận được trọn vẹn
  if (q === 'nl') p.nl = Math.min(NL_MAX, p.nl + 2); if (q === 'hp') p.hp = Math.min(p.hpm, p.hp + 150); if (q === 'khien') p.khien = 1; if (q === 'toc') p.nhanh = Math.max(p.nhanh, 5); hinhRuong(i, s, q); phat(i, { k: 'r', e: s, q });
}
const CAUNOI = ['Cố lên!', 'Đuổi kịp nè!', 'Hay quá!', 'Ối trời ơi!'];
function noi(i, k) { const p = G.p[i]; if (p.noi && p.noi.t > 0 || G.het) return; p.noi = { k, t: 2.6 }; am.sao(); phat(i, { k: 'n', n: k }); }
function hoiMau(i, n) { const p = G.p[i]; if (p.hp <= 0 || p.hp >= p.hpm) return; n = Math.min(n, p.hpm - p.hp); p.hp += n; chu.push({ i, txt: `+${n}`, mau: '#8df07a', t: -0.2, to: 0.95 }); }
function hinhDanh(i, s, chieu, dmg, manh, nhan, het) {
  const ln = G.p[i].lane, d = DUONG[ln][s], bv = BVs(ln, s), nghe = !kia(i); nho[i].cast = 1;
  PHEP.tung(chieu, () => tayNv(i), () => nguBoss(ln, s), manh, () => { bv.hit = 0.32; const [x, y] = nguBoss(ln, s); so(x + (Math.random() - 0.5) * 30, y - 40, `−${dmg * MAU1}`, dmg > CAU ? '#ffd23f' : '#fff', 1.3 + dmg * 0.14); if (nhan && !(het && !kia(i))) so(x, y - 84, nhan, '#ff9f2b', 1.4); if (nghe) am.trung(chieu); if (het) { bv.die = 1.15; if (!kia(i) && !calm) { QUAY = 1.1; so(x, y - 96, 'KẾT LIỄU!', '#ff9f2b', 1.9); } PHEP.haBoss(x, y, CO[d.b] / 130, kia(i)); if (nghe) am.ha(); } }, kia(i));
}
function danhBoss(i, don, chieu, dmg, manh = 1, nhan = '') { // trừ máu ngay, hình trúng sau
  const p = G.p[i], s = p.seg, het = p.mau - dmg <= 0, gian = !het && p.mau > p.max / 2 && p.mau - dmg <= p.max / 2; p.mau = Math.max(0, p.mau - dmg);
  if (gian) { const [x, y] = nguBoss(p.lane, s); chu.push({ x, y: y - 100, txt: 'Boss nổi giận!', mau: '#ff6a5e', t: -0.8, to: 1.6 }); if (!kia(i)) setTimeout(() => G && am.gam(DUONG[p.lane][s].b), 800); }
  hinhDanh(i, s, chieu, dmg, manh, nhan, het); phat(i, { k: 'd', e: s, c: chieu, g: dmg, m: manh, n: nhan, h: het ? 1 : 0 });
  if (het) { hoiMau(i, motMang() ? HOI1[1] : HOI_HA); moRuong(i, s); p.ha[s] = 1; p.mode = 'run'; p.q = p.cat = p.q0 = null; p.cho = 1.75; p.vui = 2.2; p.kq = { ok: 1, t: 1.5, txt: `Hạ được ${BOSS[D(p).b].ten}!` }; } return het;
}
/* ---------- Hai bên đánh nhau ---------- */
function hinhKia(i, chieu, manh) { // đòn của i bay trúng đối thủ
  const j = doi(i), gan = Math.hypot(cho(0)[0] - cho(1)[0], cho(0)[1] - cho(1)[1]) < 330; nho[i].cast = 1;
  PHEP.tung(chieu, gan ? () => tayNv(i) : () => { const n = nguc(j); return [n[0] + (i ? 190 : -190), n[1] - 90]; }, () => nguc(j), manh, () => { G && (G.p[j].dau = 0.5, nho[j].kn = 0.6); if (gan || !kia(j)) am.trung(chieu); }, kia(j) && !gan);
}
function nhanDon(j, dmg, chieu, manh) { // j ăn đòn thường của đối thủ
  const p = G.p[j]; if (p.hp <= 0 || p.mode === 'chet' || p.mode === 'xong' || G.het) return; hinhKia(doi(j), chieu, manh);
  if ((G.dau || dangVay()) && p.khien) { p.khien = 0; PHEP.doDon(...nguc(j), '170,225,255'); bao(j, 'Khiên đỡ!', '#bfe6fb'); return; } matMau(j, dmg);
}
function danhKia(i, dmg, chieu, manh) { if (G.kieu === 'net' && !i) { hinhKia(0, chieu, manh); phat(0, { k: 'h', g: dmg, c: chieu, m: manh }); } else if (!(G.kieu === 'net')) nhanDon(doi(i), dmg, chieu, manh); }
const mucDau = () => Math.floor((G.p[0].dc + G.p[1].dc) / BAC), donDau = () => { const m = mucDau(); return MUC[Math.min(m, MUC.length - 1)][2] + Math.max(0, m - MUC.length + 1) * 20; };
const sachBang = p => { p.q = p.q0 = p.cat = p.def = p.kq = p.re = null; p.stun = p.cham = p.nhanh = p.mo = 0; p.kieu = ''; p.chay = false; };
function vaoDau(i) { // i tới sân đấu. Tới trước thì đứng đó đánh thẳng vào người đến sau, đủ hai người thì đấu tay đôi
  if (G.dau || G.loai >= 0) return; const p = G.p[i], j = doi(i), o = G.p[j]; sachBang(p); Object.assign(p, { mode: 'dau', seg: 's3', d: 0, dc: 0, combo: 0, manh: 0, yeu: 0, hpm: HP }); PHEP.doDon(...nguc(i), '255,220,120'); am.gam('rong');
  if (o.mode !== 'dau') { G.vay = i; G.tVay = G.t; p.hpToi = p.hp; p.hp = HP; p.cho = 1.6; bao(i, 'Tới trước!', '#ffd23f'); return; }
  p.hp = Math.min(HP, Math.max(1, p.hp) + HOI_DEN); p.cho = 2.4; sachBang(o); o.cho = 2.4; G.dau = { t: 0, truoc: j, muc: mucDau(), xong: 0, thua: -1 }; bay = []; am.bao();
}
function cauDau(i) {
  const p = G.p[i], [lop0, k] = mucSan(mucDau()), q = cauMoi(i, k, true, lop0), m = G.de ? 0 : q.kenh ? (q.stt - 1) >> 1 : mucDau(), lop = q.lop; // 2 máy: độ khó đi theo số thứ tự câu để hai bên cùng đề
  q.dau = 1; q.tren = lop > G.g[i] ? 1 : 0; q.time = q.left = Math.max(12, Math.round(q.time * 0.88 ** Math.max(0, m - MUC.length + 1))) + (q.mo ? 5 : 0);
  if (laBot(i)) { p.bt = Math.min(p.bt, q.time - 0.6); if (m > 2 && Math.random() < (m - 2) * 0.07) p.bok = false; } p.q = q;
}
function traLoiDau(i, ok, v, q) {
  const p = G.p[i]; p.q = null;
  if (ok) {
    p.nl = Math.min(NL_MAX, p.nl + 1); const cm = p.combo % 3 === 0; let g = donDau() * (cm ? 1.5 : 1); if (p.manh) { p.manh--; g *= 1.5; } if (p.yeu) { p.yeu--; g *= 0.5; } g = Math.round(g / 5) * 5; p.dc++;
    p.kq = { ok, t: 1, txt: 'Trúng rồi!' }; if (cm) bao(i, 'Chí mạng!', '#ff9f2b'); else if (p.combo > 1) bao(i, `Combo ${p.combo}`, '#ff9f2b'); if (!kia(i)) am.ok(); danhKia(i, g, 'd' + G.ch[i], cm ? 1.5 : 1.1);
  } else { p.kq = { ok, t: 2.8, txt: v == null && !laBot(i) ? 'Hết giờ, mất máu' : 'Sai rồi, mất máu', q }; if (!kia(i)) am.no(); nho[i].kn = 1; p.dau = 0.8; matMau(i, 25 + Math.min(6, mucDau()) * 5, 0); }
}
function hetTran(i) { // đua với bot: người chơi chết là hết trận, chơi lại từ đầu
  if (G.het) return; const L = G.p[i]; if (L.mode !== 'chet') { sachBang(L); Object.assign(L, { mode: 'chet', hp: 0, khien: 0, cho: 0, combo: 0 }); const [x, y] = nguc(i); PHEP.haBoss(x, y, 0.6); am.no(); }
  nho[0].k = nho[1].k = ''; bay = []; G.het = 1; G.chet = 1; G.thang = doi(i); ket();
}
function ketDau(thua) { // một bên gục: bên còn lại đầy máu, một mình vào boss cuối
  const w = doi(thua), L = G.p[thua], T = G.p[w]; Object.assign(G.dau, { xong: 1, thua, tx: 0 }); bay = [];
  sachBang(L); Object.assign(L, { mode: 'chet', hp: 0, khien: 0, cho: 0, combo: 0 }); sachBang(T); Object.assign(T, { mode: 'run', seg: 's3', d: 0, hpm: HP, hp: HP, cho: 3.4, vui: 1.8, nham: 1, manh: 0, yeu: 0 });
  const [x, y] = SAN[thua]; PHEP.haBoss(x, y - 30, 0.7); am.ha(); if (!calm) QUAY = 1.2; bao(thua, 'Gục ngã!', '#ff6a5e'); nho[0].k = nho[1].k = ''; if (motMang() && !thua) hetTran(0);
}
function biLoai(i) { // i sai SAI_MAX câu liền khi còn trên đường: nằm lại. Bên kia đi tiếp một mình, vẫn đánh đủ quái còn lại và boss cuối rồi mới tới cúp (chỉ không có trận tay đôi vì hết đối thủ)
  if (G.loai >= 0 || G.dau) return; const L = G.p[i], T = G.p[doi(i)], tuSan = T.mode === 'dau'; G.loai = i; G.tLoai = G.t; bay = [];
  sachBang(L); Object.assign(L, { mode: 'chet', hp: 0, khien: 0, cho: 0, combo: 0 }); if (T.def) { T.def = null; T.q = T.cat; T.cat = null; } T.vui = 1.5; T.nham = 1; T.lien = 0; if (tuSan) { sachBang(T); Object.assign(T, { mode: 'run', seg: 's3', d: 0, hpm: HP, hp: HP, cho: 2.4, tuSan: 1, manh: 0, yeu: 0 }); }
  const [x, y] = nguc(i); PHEP.haBoss(x, y, 0.6, kia(i)); if (kia(i)) am.ha(); else am.no(); bao(i, motMang() ? 'Gục ngã!' : 'Bị loại!', '#ff6a5e'); nho[0].k = nho[1].k = ''; if (motMang() && !i) hetTran(0);
}
function saiLien(i, q) { // gọi sau mỗi câu sai
  const p = G.p[i]; if (p.mode === 'chet') { p.cuoi = q; return; } if (p.lien < SAI_MAX) { if (p.lien === SAI_MAX - 1 && (motMang() || !conMinh(i))) bao(i, motMang() ? 'Sai thêm 1 câu là thua!' : 'Sai thêm 1 câu là bị loại!', '#ff6a5e'); return; }
  p.lien = 0; if (conMinh(i)) { if (motMang()) { p.cuoi = q; p.ly = 'sai'; hetTran(i); } else matMau(i, p.hp, 0); return; } // chỉ còn một mình thì nằm một lúc rồi đi tiếp, để luôn có người tới cúp
  p.cuoi = q; p.ly = 'sai'; if (G.dau) ketDau(i); else biLoai(i);
}
const donB = b => BOSS[b].chieu || 'b_' + b;
function hinhBossDanh(i, s, kh) {
  const ln = G.p[i].lane, b = DUONG[ln][s].b, bv = BVs(ln, s); bv.atk = 0.8; if (!kia(i)) am.gam(b);
  PHEP.tung(donB(b), () => { const [x, y] = nguBoss(ln, s); return [x, y - CO[b] * 0.06]; }, () => nguc(i), 1, () => { if (kh) { PHEP.doDon(...nguc(i), '170,225,255'); if (!kia(i)) am.do(); return; } dinh(i, 0.9); if (!kia(i)) am.trung(donB(b)); }, kia(i));
}
function traLoi(i, v) {
  const p = G.p[i], q = p.q; if (!q || p.kq || p.stun > 0 || G.dem > 0 || G.het || G.ngung) return; const ok = laBot(i) ? v === true : dung(q, v);
  if (q.kenh) (p.so[q.kenh] ??= []).push(q.stt); if (!q.tren && q.t !== undefined) p.rec[q.t][ok ? 0 : 1]++; ok ? p.dung++ : p.sai++; p.combo = ok ? p.combo + 1 : 0; p.best = Math.max(p.best, p.combo); if (!ok) p.lien++; else if (ok) p.lien = 0; if (!kia(i)) p.nk.push({ q: q.q, a: q.a, u: q.unit, sol: q.sol, opts: q.opts, ok: ok ? 1 : 0, tl: v == null ? '' : String(v).slice(0, 200), i: q.i, kenh: q.kenh, stt: q.stt });
  if (q.dau) traLoiDau(i, ok, v, q);
  else if (q.boss) {
    p.q = null; const s = p.seg;
    if (ok) { p.nl = Math.min(NL_MAX, p.nl + 1); p.trg++; hoiMau(i, motMang() ? HOI1[0] : HOI_DUNG); const cm = p.combo % 3 === 0; if (!danhBoss(i, 1, 'd' + G.ch[i], CAU + (cm ? 1 : 0), cm ? 1.5 : 1, cm ? 'Chí mạng!' : p.combo > 1 ? `Combo ${p.combo}` : '')) p.kq = { ok, t: NGHI, txt: cm ? 'Chí mạng!' : 'Trúng rồi!' }; if (!kia(i)) am.ok(); if (!G.dau && G.loai < 0) danhKia(i, DON_LAN * (cm ? 2 : 1), 'd' + G.ch[i], cm ? 1.1 : 0.8); }
    else {
      const kh = p.khien; if (kh) p.khien = 0; p.kq = { ok, t: kh ? 2.2 : PHAT, txt: v == null ? 'Hết giờ' : kh ? 'Sai rồi, may có khiên đỡ' : 'Sai rồi, boss đánh trả', q }; hinhBossDanh(i, s, kh); if (!kh) matMau(i, donQuai(s, p)); phat(i, { k: 'b', e: s, h: kh ? 1 : 0 });
    }
  } else {
    const s = p.def; p.def = null; p.q = null;
    if (ok) { p.dodo++; p.nl = Math.min(NL_MAX, p.nl + 1); p.kq = { ok, t: 0.9, txt: `Đỡ được ${SKILL[s].ten}!` }; PHEP.doDon(...nguc(i)); bao(i, 'Đỡ được!', '#c7f24b'); if (!kia(i)) am.do(); phat(i, { k: 'o' }); }
    else { p.kq = { ok, t: 2.8, txt: `Dính ${SKILL[s].ten}`, q }; phat(i, { k: 'i', s }); trung(i, s); }
    if (p.cat) { p.q0 = p.cat; p.cat = null; }
  }
  if (!ok) saiLien(i, q);
}
function dinh(i, t) { const p = G.p[i]; p.dau = t; nho[i].kn = 1; if (!kia(i)) $('loe').animate?.([{ opacity: 0.8 }, { opacity: 0 }], 500); }
function hinhDinh(i, s) {
  const a = doi(i), gan = Math.hypot(cho(0)[0] - cho(1)[0], cho(0)[1] - cho(1)[1]) < 330;
  PHEP.tung(s, gan ? () => tayNv(a) : () => { const n = nguc(i); return [n[0] - 170, n[1] - 120]; }, () => nguc(i), 1.1, () => { dinh(i, 1); if (!kia(i)) am.trung(s); }, kia(i)); bao(i, SKILL[s].ten, '#ff9a86'); if (s === 'thuoc' && G.p[i].mode === 'boss') BVs(G.p[i].lane, G.p[i].seg).to = 6;
}
const chup = p => ({ seg: p.seg, d: p.d, mode: p.mode, ha: { ...p.ha }, mau: p.mau, max: p.max, trg: p.trg });
function choKe(a, mau, nl) { if (G.kieu === 'net' && a) { phat(0, { k: 'l', g: mau, n: nl }); return; } if (mau) hoiMau(a, mau); if (nl) { G.p[a].nl = Math.min(NL_MAX, G.p[a].nl + nl); bao(a, `+${nl} năng lượng`, '#ffd23f'); } }
function nhanCho(i, x) { // nhận vị trí của bên kia khi bị đổi chỗ
  const p = G.p[i]; Object.assign(p, x, { ha: { ...x.ha }, re: null, gapBoss: x.mode === 'boss' ? x.seg : null, cho: 0.9 }); nho[i].mh = p.mau; p.cat = p.q0 = null; if (p.q?.boss) p.q = null; if (p.mode === 'boss' && !p.def && !p.kq) cauBoss(i);
}
function trung(i, s) { // không đỡ được
  const p = G.p[i], o = G.p[doi(i)], ngung = (t, k) => { p.stun = Math.max(p.stun, t); p.kieu = k; }; hinhDinh(i, s);
  if (s === 'trieu') choKe(doi(i), Math.min(p.hp, DON_SKILL.trieu), 0); if (s === 'loc') { const n = Math.min(2, p.nl); p.nl -= n; choKe(doi(i), 0, n); if (n) bao(i, `Mất ${n} năng lượng`, '#ffd23f'); }
  if (p.mode === 'dau' || s === 'doi' && o.mode === 'dau') { // sân đấu: choáng ngắn hơn, không ai chạy nên vài skill đổi tác dụng
    if (STUN_DAU[s]) ngung(STUN_DAU[s], s); if (s === 'bao') p.cham = 12; if (s === 'khoi') { p.mo = 2; if (p.cat) p.cat.mo = 5; } if (s === 'thuoc') p.yeu = 2;
    if (s === 'doi') { const a = p.hp, b = o.hp; p.hp = Math.min(p.hpm, Math.max(1, b)); if (G.kieu === 'net') phat(i, { k: 'x', hp: a }); else o.hp = Math.min(o.hpm, Math.max(1, a)); } matMau(i, DON_SKILL[s]); return;
  }
  if (STUN[s]) ngung(STUN[s], s); if (s === 'bao') p.cham = 12; if (s === 'khoi') { p.mo = 2; if (p.cat) p.cat.mo = 5; }
  if (s === 'chuoi') { if (p.mode === 'boss') { p.mode = 'run'; p.cat = p.q0 = null; } p.d = Math.max(p.ha[p.seg] ? D(p).bd + 5 : 0, p.d - LUI); }
  if (s === 'thuoc') { if (p.mode === 'boss') { p.mau += CAU; p.max = Math.max(p.max, p.mau); } else p.them += CAU; }
  matMau(i, DON_SKILL[s]);
  if (s === 'doi' && o.mode !== 'chet' && o.mode !== 'xong') { const cu = chup(p); // bên kia vừa bị loại thì không đổi chỗ
    nhanCho(i, chup(o)); if (G.kieu === 'net') phat(i, { k: 'x', x: cu }); else nhanCho(doi(i), cu); }
}
const nhamBoss = (i, s) => G.p[i].mode === 'boss' && G.p[i].nham && !SKILL[s].minh;
function dungSkill(i, k) {
  const p = G.p[i], s = NV[G.ch[i]].sk[k], S = SKILL[s]; if (G.dem > 0 || G.het || G.ngung || !duoc(i, k)) return false;
  p.nl -= S.gia; p.hoi = HOI; p.ban++; am.ban(); if (S.gia > 1) catCanh(i, s);
  if (S.minh) { nho[i].cast = 1; PHEP.tung(s, () => tayNv(i), () => nguc(i), 1, null, kia(i)); phat(i, { k: 'm', s }); bao(i, S.ten, '#fff3c4'); if (s === 'toc') p.mode === 'dau' ? p.manh = 2 : p.nhanh = 6; if (s === 'khien') p.khien = 1; if (s === 'goi') p.goi = 2; return true; }
  if (nhamBoss(i, s)) { if (!danhBoss(i, 2, s, S.gia, 1.35, S.ten + '!') && p.q) p.q.mo = 0; return true; }
  nho[i].cast = 1; bao(i, S.ten, '#fff3c4'); bay.push({ tu: i, s, t: 0 }); phat(i, { k: 's', s }); return true;
}
const duoc = (i, k) => { const p = G.p[i], o = G.p[doi(i)], s = NV[G.ch[i]].sk[k], S = SKILL[s]; if (p.nl < S.gia || p.hoi > 0 || p.stun > 0 || p.cho > 0 || p.mode === 'chet' || p.mode === 'xong') return false; if (S.minh) return !(s === 'khien' && p.khien) && !(s === 'goi' && p.goi) && !(s === 'toc' && p.manh); if (nhamBoss(i, s)) return !p.def; if (o.mode === 'chet') return false; if (s === 'doi' && (G.dau || dangVay())) return !o.def && o.stun <= 0 && o.hp > p.hp && !bay.some(b => b.tu === i); return !o.def && o.stun <= 0 && !bay.some(b => b.tu === i) && !(s === 'doi' && (o.seg === 's3' && tien(o) > 0.9 || tien(o) <= tien(p))); };
function catCanh(i, s) { // dải chữ khi tung chiêu lớn
  const d = document.createElement('div'); d.className = 'cut c' + i; d.style.setProperty('--k', NV[G.ch[i]].mau); d.innerHTML = `<div>${heroSvg(G.ch[i], 'joy', G.ao[i])}<b>${SKILL[s].ten}</b></div>`; $('arena').append(d); setTimeout(() => d.remove(), 1150);
}
function toi(b) { // skill bay tới nơi
  const i = doi(b.tu), p = G.p[i]; if (G.kieu === 'net' && i === 1) return; // máy bên kia tự xử lí
  if (p.mode === 'chet') return;
  if (p.def || p.stun > 0 || p.cho > 0) { b.t = 0.97; bay.push(b); return; } if (p.khien) { p.khien = 0; PHEP.doDon(...nguc(i), '170,225,255'); bao(i, 'Khiên đỡ!', '#bfe6fb'); am.do(); phat(i, { k: 'o' }); return; }
  p.kq = null; if (p.q) { p.cat = p.q; p.q = null; } else if (p.q0) { p.cat = p.q0; p.q0 = null; }
  p.def = b.s; p.q = cauMoi(i, Math.min(2, SKILL[b.s].gia - 1), false); if (!kia(i)) am.bao();
}
function chonDuong(i, k) { const p = G.p[i], N = NGA[p.seg]; if (!N || conBoss(p) || p.re || G.ngung) return; p.re = N[k]; if (!kia(i)) am.dem(); }

function buoc(dt) {
  if (G.dem > 0) { const a = Math.ceil(G.dem); G.dem -= dt; if (Math.ceil(G.dem) !== a) G.dem > 0 ? am.dem() : am.chay(); return; }
  G.t += dt; if (G.dau) { G.dau.t += dt; if (G.dau.xong) G.dau.tx += dt; else if (mucDau() > G.dau.muc) { G.dau.muc = mucDau(); so(1270, 470, G.de ? 'Đòn đau hơn!' : 'Câu khó hơn, đòn đau hơn!', '#ffd23f', 1.7); am.bao(); } }
  for (const i of [0, 1]) {
    if (G.het) return; if (G.kieu === 'net' && i === 1) { buocKia(dt); continue; } const p = G.p[i]; if (p.mode === 'xong' || p.mode === 'chet') continue; for (const k of ['hoi', 'stun', 'dau', 'vui', 'cho']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
    if (p.hp <= 0 && p.stun <= 0) { p.hp = p.hpm; p.kieu = ''; p.vui = 1; PHEP.doDon(...nguc(i), '140,255,150'); bao(i, 'Đứng dậy!', '#8df07a'); if (!kia(i)) am.do(); }
    if (p.kq && (p.kq.t -= dt) <= 0) { p.kq = null; if (p.q0) { p.q = p.q0; p.q0 = null; if (laBot(i)) p.bt = 2 + Math.random() * 3; } else if (p.mode === 'boss' && !p.q) cauBoss(i); }
    if (p.q?.mo > 0) p.q.mo = Math.max(0, p.q.mo - dt);
    if (p.q0 && !p.kq && !p.q && !p.def) { p.q = p.q0; p.q0 = null; } if (p.mode === 'boss' && !p.q && !p.kq && !p.def) cauBoss(i); if (p.mode === 'dau' && !p.q && !p.kq && !p.def && p.cho <= 0 && p.stun <= 0) cauDau(i);
    if (p.mode === 'dau' && p.cham > 0) p.cham = Math.max(0, p.cham - dt);
    if ((p.def || p.q?.dau) && p.q && !p.kq && p.stun <= 0 && (p.q.left -= dt * (p.q.dau && p.cham > 0 ? 1.6 : 1)) <= 0) { traLoi(i, null); if (p.mode === 'chet') continue; }
    p.chay = !!(G.dau?.xong && p.cho > 0 && p.cho < 1.7);
    if (p.stun <= 0 && p.cho <= 0 && p.mode === 'run') { if (p.nhanh > 0) p.nhanh = Math.max(0, p.nhanh - dt);
      const S = D(p); let v = TOC * (p.nhanh > 0 ? 2 : 1); if (p.cham > 0) { v *= 0.5; p.cham -= dt; } p.chay = true; p.d += v * dt; const an = p.an[p.seg] ??= []; SAO[p.seg].forEach((x, k) => { if (Math.abs(x - p.d) < 12 && !an.includes(k)) { an.push(k); p.sao++; const m = nguc(i); PHEP.bui(5, m[0], m[1], { k: 'sao', v0: 40, v1: 120, up: -60, g: 200, r0: 4, r1: 7, col: '#ffd23f', s1: 0.6 }); if (!kia(i)) am.sao(); if (p.sao % SAO_NL === 0) { p.nl = Math.min(NL_MAX, p.nl + 1); bao(i, '+1 năng lượng', '#ffd23f'); } } });
      if (conBoss(p) && p.d >= S.bd - DUNG - (DUNGX[S.b] || 0)) { p.d = Math.max(4, S.bd - DUNG - (DUNGX[S.b] || 0)); p.chay = false; vaoBoss(i); }
      else if (p.d >= S.len) { if (p.seg === 's3') { p.d = S.len; p.chay = false; p.vui = 9; if (G.kieu === 'net') { p.mode = 'xong'; NET.xong = G.t; NET.luc = performance.now(); continue; } G.het = 1; G.thang = i; ket(); return; } const n = SAU[p.seg] || p.re; if (n === 's3' && conMinh(i)) { Object.assign(p, { seg: 's3', d: 0, re: null, hp: p.hpm, cho: 1.2, vui: 1 }); bao(i, 'Tới boss cuối!', '#ffd23f'); continue; } if (n === 's3') { p.d = S.len; vaoDau(i); continue; } if (n) { p.d -= S.len; p.seg = n; p.re = null; } else { p.d = S.len; p.chay = false; } }
    }
    if (laBot(i)) { // bot
      const B = BOT[mucBot(i)]; if (p.q && !p.kq && p.stun <= 0 && (p.bt -= dt) <= 0) { if (p.bt < -0.5 || p.bok !== undefined) traLoi(i, p.bok ? true : false); }
      if (NGA[p.seg] && !conBoss(p) && !p.re) chonDuong(i, Math.random() < ([0.2, 0.45, 0.75, 0.95][mucBot(i)] ?? 0.5) ? 0 : 1);
      if (Math.random() < B.s * dt * 4) { // chọn skill theo tình thế: bị dẫn thì phá, đang dẫn thì hạ boss cho nhanh
        const o = G.p[doi(i)], thua = G.dau || dangVay() ? o.hp > p.hp : tien(o) > tien(p) + 0.02, ks = [2, 1, 0], sk = k => NV[G.ch[i]].sk[k], khon = mucBot(i) > 0; p.nham = khon ? (thua && o.mode === 'boss' ? 0 : p.mau <= 3 || !thua ? 1 : 0) : Math.random() < 0.5 ? 1 : 0;
        const dung_ = ks.filter(k => duoc(i, k) && (!khon || !SKILL[sk(k)].minh || (p.mode === 'dau' || (sk(k) === 'toc' ? p.mode === 'run' : p.mode === 'boss'))) && !(khon && sk(k) === 'thuoc' && !G.dau && !p.nham && o.mode !== 'boss')); if (dung_.length) dungSkill(i, khon ? dung_[0] : pick(dung_)); }
      if (!(G.dau?.xong) && Math.random() < dt * 0.035) noi(i, tien(p) > tien(G.p[0]) ? 0 : 1);
    }
  }
  for (const b of bay) b.t += dt / 0.8; const den = bay.filter(b => b.t >= 1); bay = bay.filter(b => b.t < 1); den.forEach(toi); if (G.kieu === 'net') xetThang();
}

/* ---------- Vẽ bản đồ ---------- */
const cv = $('map'), c = cv.getContext('2d'), IMG = {}, TRANG = {}, napAnh = (k, v) => { const m = new Image(), s = v.startsWith('data:') || v.startsWith('/dau-tri/anh/') ? v : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v); let lan = 0; m.onerror = () => { m.hong = 1; if (++lan < 40) setTimeout(() => { m.src = s; }, Math.min(5000, 500 * lan)); }; m.onload = () => { m.hong = 0; }; m.src = s; IMG[k] = m; return m; }; // tải hụt thì tự thử lại
const CO = { nam: 196, da: 200, oc: 200, ech: 176, cua: 196, cu: 204, rong: 288, rong2: 246, ...Object.fromEntries(Object.entries(BOSS).filter(([, b]) => b.co).map(([k, b]) => [k, b.co])) }, CAOQ = k => CO[k] * KT[k][1] / KT[k][0];
const napNguoi = (c0, ao) => { if (NV[c0].anh) { TU_THE.forEach(t => { const n = `h${c0}_${ao}_${t}`; IMG[n] || napAnh(n, `/dau-tri/anh/${n}.webp`); }); return; } const n = `h${c0}_${ao}`; IMG[n] || napAnh(n, TR[n]); };
function moTheGioi(k) { // đổi vùng đất: quái, nền, cây cối
  if (k !== the || !W) W = null; datThe(k); const T = THE[k]; for (const ln of DUONG) for (const s in ln) { const b = ln[s].b; IMG[b] || napAnh(b, TR['q' + b]); }
  if (k) { IMG['nen' + k] || napAnh('nen' + k, `/dau-tri/anh/nen_${T.id}.webp`); VAT.forEach((v, j) => IMG[v + k] || napAnh(v + k, `/dau-tri/anh/vat_${T.id}_${j}.webp`)); }
}
IMG_NEN = () => san('nen' + the) ? IMG['nen' + the] : null;
const nenXong = () => !the || san('nen' + the) || IMG['nen' + the]?.hong;
let doiAnh = 0, THE_ANH = []; const anhTran = () => [...new Set(DUONG.flatMap(ln => Object.values(ln).map(s => s.b)))].concat(the ? ['nen' + the, ...VAT.map(v => v + the)] : [], G.ch.flatMap((c0, i) => NV[c0].anh ? TU_THE.map(t => `h${c0}_${G.ao[i]}_${t}`) : [`h${c0}_${G.ao[i]}`]));
const duAnh = dt => { if (anhTran().every(san)) return true; doiAnh += dt; return doiAnh > 8; }; // đợi ảnh tối đa 8 giây rồi vẫn cho chạy
async function taiTruoc() { // lúc rảnh ở màn chính, tải sẵn ảnh mọi vùng đất để vào trận không thiếu hình
  const L = Object.keys(BOSS).map(k => [k, TR['q' + k]]); THE.forEach((T, k) => { if (k) { L.push(['nen' + k, `/dau-tri/anh/nen_${T.id}.webp`]); VAT.forEach((v, j) => L.push([v + k, `/dau-tri/anh/vat_${T.id}_${j}.webp`])); } });
  THE_ANH = Object.keys(BOSS).filter(k => BOSS[k].co).map(k => { const m = new Image(); m.src = `/dau-tri/anh/b_${k}.webp`; return m; }); // ảnh thẻ giới thiệu quái
  for (const [k, v] of L) if (!IMG[k]) { const m = napAnh(k, v); await new Promise(r => { m.addEventListener('load', r, { once: true }); setTimeout(r, 3000); }); }
}
setTimeout(taiTruoc, 1200);
napAnh('cup', CUP); RUONG.forEach((r, i) => napAnh('ruong' + i, r)); for (const k in IC) napAnh('i' + k, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80" fill="#fff">${IC[k].replace(/var\(--k\)/g, INK)}</svg>`);
const san = k => IMG[k] && IMG[k].complete && IMG[k].naturalWidth, GOT = {};
const vai_ = (w, h) => { const t = document.createElement('canvas'); t.width = Math.max(1, w | 0); t.height = Math.max(1, h | 0); return t; };
function vien(m, day) { // viền tối mảnh quanh tranh cho nổi khỏi nền, tô một lần
  const w = m.naturalWidth || m.width, h = m.naturalHeight || m.height, D = day + 2, v = vai_(w, h), q = v.getContext('2d'), t = vai_(w + D * 2, h + D * 2), g = t.getContext('2d'); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#150b10'; q.fillRect(0, 0, w, h);
  g.globalAlpha = 0.75; for (let i = 0; i < 12; i++) g.drawImage(v, D + Math.cos(i / 12 * 6.283) * day, D + Math.sin(i / 12 * 6.283) * day); g.globalAlpha = 1; g.drawImage(m, D, D); t.D = D; return t;
}
const got = k => GOT[k] || (san(k) ? GOT[k] = vien(IMG[k], 4) : null);
function bo(ch, ao) { // cắt tranh tướng thành thân, hai chân, tay cầm vũ khí
  const n = `h${ch}_${ao}`; if (GOT[n] || !san(n)) return GOT[n]; const m = IMG[n], [ox, oy, w0] = KHUNGH[ch], k = m.naturalWidth / w0, J = KHOP[ch], R = { k, ox, oy }, W0 = m.naturalWidth, H0 = m.naturalHeight, duong = (g, P) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo((x - ox) * k, (y - oy) * k)); g.closePath(); }, than = vai_(W0, H0), b = than.getContext('2d'); b.drawImage(m, 0, 0);
  for (const s of ['cT', 'cP', 'tT', 'tP']) if (J[s]) { const t = vai_(W0, H0), g = t.getContext('2d'); g.save(); duong(g, J[s][0]); g.clip(); g.drawImage(m, 0, 0); g.restore(); R[s] = vien(t, 2.2); b.save(); b.globalCompositeOperation = 'destination-out'; duong(b, J[s][0]); b.fill(); b.restore(); } for (const [x, y, w, h] of J.xoa || []) b.clearRect((x - ox) * k, (y - oy) * k, w * k, h * k); R.than = vien(than, 2.2); return GOT[n] = R;
}
function trangHoa(k) { if (TRANG[k] || !san(k)) return TRANG[k]; const m = IMG[k], t = document.createElement('canvas'); t.width = m.naturalWidth; t.height = m.naturalHeight; const g = t.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, t.height); return TRANG[k] = t; }
const anh = (k, x, y, w, h, o = {}) => { if (!san(k)) return; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.globalAlpha = o.a ?? 1; c.drawImage(IMG[k], -w / 2, -h, w, h); c.restore(); };
const cho = i => { const p = G.p[i]; if (p.mode === 'dau' || p.mode === 'chet' && G.dau) return [...SAN[i], i ? -1 : 1]; if ((G.dau?.xong || p.tuSan) && p.seg === 's3' && p.d < 2 && p.cho > 0) { const u = 1 - Math.min(1, p.cho / 1.7), b = diem(p.lane, 's3', 0); return [SAN[i][0] + (b[0] - SAN[i][0]) * u, SAN[i][1] + (b[1] - SAN[i][1]) * u, 1]; } if (p.seg === 's3' && p.d >= DOAN.s3.len - 1) return [p.lane ? 1772 : 1652, 578, p.lane ? -1 : 1]; return diem(p.lane, p.seg, p.d); };
// tranh ghép khớp: chạy thì hai chân guồng, tung chiêu thì vung vũ khí
const tiaNho = (x1, y1, x2, y2, w, col, n = 9, xo = 16) => { const P = [[x1, y1]], L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L; for (let i = 1; i < n; i++) { const u = i / n, r = (Math.random() - 0.5) * 2 * xo; P.push([x1 + (x2 - x1) * u + nx * r, y1 + (y2 - y1) * u + ny * r]); } P.push([x2, y2]); c.lineJoin = c.lineCap = 'round'; for (const [W, s] of [[w * 4, `rgba(${col},.25)`], [w * 2, `rgba(${col},.75)`], [w * 0.8, '#fff']]) { c.lineWidth = W; c.strokeStyle = s; c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.stroke(); } };
function veNguoi(ch, x, y, s, o) {
  if (NV[ch].anh) { // tướng vẽ sẵn 4 tư thế
    const u = 1 - o.cast, danh = o.cast > 0 && u < 0.75, t = danh ? 'danh' : o.run ? (Math.sin(o.ph || 0) > 0 ? 'chay1' : 'chay2') : 'dung', g = got(`h${ch}_${o.ao || 0}_${t}`) || got(`h${ch}_${o.ao || 0}_dung`); if (!g) return;
    const tho = calm ? 0 : Math.sin(o.now * 2.6 + ch), nh = o.f === 'joy' && !o.run && !calm ? Math.abs(Math.sin(o.now * 7)) : 0, H = 590, k = H / 640; c.save(); c.translate(x, y); c.scale((o.flip ? -s : s) * 0.42, s * 0.42); c.rotate((o.r || 0) + (o.run ? 0.04 : 0) + (danh ? (u < 0.3 ? -0.1 : 0.1) : 0) - (o.f === 'ouch' && !o.run ? 0.08 : 0)); c.translate(danh ? Math.sin(u / 0.75 * Math.PI) * 40 : 0, -nh * 40 - (o.run ? Math.abs(Math.cos(o.ph || 0)) * 18 : 0)); c.scale(1, 1 + tho * 0.006); c.globalAlpha = o.a ?? 1;
    c.drawImage(g, -g.width * k / 2, -(g.height - g.D) * k, g.width * k, g.height * k); c.restore(); return;
  }
  const B = bo(ch, o.ao || 0); if (!B) return; const J = KHOP[ch], a = o.a ?? 1, w = Math.sin(o.ph || 0), run = o.run ? 1 : 0, u = 1 - o.cast, vung = o.cast > 0 ? (u < 0.35 ? u / 0.35 : u < 0.5 ? 1 - (u - 0.35) / 0.15 * 1.3 : -0.3 * (1 - (u - 0.5) / 0.5)) : 0, tho = calm ? 0 : Math.sin(o.now * 2.6 + ch), vui = o.f === 'joy' && !run && !calm ? 1 : 0, dau = o.f === 'ouch' && !run ? 1 : 0, nh = vui ? Math.abs(Math.sin(o.now * 7)) : 0;
  c.save(); c.translate(x, y); c.scale((o.flip ? -s : s) * 0.42, s * 0.42); c.rotate((o.r || 0) + run * 0.09 + (o.cast > 0 ? (u < 0.35 ? -0.12 : 0.15) * Math.min(1, (1 - u) * 3) : 0) - dau * 0.07); c.translate(-J.x, -J.y - run * Math.abs(Math.cos(o.ph || 0)) * 16 - nh * 40); c.globalAlpha = a;
  const m = (k, r = 0, dx = 0, dy = 0, sy = 1) => { const t = B[k]; if (!t) return; const [, px, py] = J[k] || [0, J.x, J.y]; c.save(); c.translate(px + dx, py + dy); c.rotate(r); c.scale(1, sy); c.drawImage(t, B.ox - px - t.D / B.k, B.oy - py - t.D / B.k, t.width / B.k, t.height / B.k); c.restore(); }, q = Math.cos(o.ph || 0);
  m('cT', run * w * 0.62, run * -w * 16, -run * (8 + Math.max(0, q) * 34)); m('cP', -run * w * 0.62, run * w * 16, -run * (8 + Math.max(0, -q) * 34));
  const up = -nh * 4 + tho * 1.6 * (1 - run); m('than', run * w * 0.018, 0, up, 1 + (1 - run) * tho * 0.004);
  const rt = [vung * 1.9 + run * w * 0.3 + vui * (1.5 + nh * 0.3), 0, vung * 0.5 + run * w * 0.16 + vui * 0.35 * nh + tho * 0.02, vung * -0.42 + run * (0.1 + w * 0.05) - vui * 0.25 * nh][ch], ry = ch === 3 ? -Math.max(0, vung) * 60 - run * 26 : 0, rp = -vung * 0.5 - run * w * 0.16 - vui * 0.35 * nh - tho * 0.02;
  m('tT', rt, 0, up + ry); m('tP', rp, 0, up);
  if (a > 0.9) { const [X, Y, R, col] = J.sang, sg = 1 + Math.sin(o.now * 9) * 0.1 + Math.max(0, vung) * 1.4; if (ch !== 3 || vung > 0) PHEP.sang(c, X, Y + up + (ch === 3 ? ry : 0), R * 1.5 * sg, col, ch === 3 ? vung * 0.8 : 0.4); c.globalAlpha = 1; if (ch === 2 && !dau) { const xo = (px, py, r, X1, Y1) => [px + (X1 - px) * Math.cos(r) - (Y1 - py) * Math.sin(r), py + up + (X1 - px) * Math.sin(r) + (Y1 - py) * Math.cos(r)], A = xo(86, 190, rt, 70, 26), C = xo(250, 216, rp, 322, 74); tiaNho(A[0], A[1], (A[0] + C[0]) / 2, Math.min(A[1], C[1]) - 6, 3.4 + Math.max(0, vung) * 4, '255,205,60', 6, 18); tiaNho((A[0] + C[0]) / 2, Math.min(A[1], C[1]) - 6, C[0], C[1], 3.4 + Math.max(0, vung) * 4, '255,205,60', 6, 18); } }
  c.restore();
}
function sinhKhiQuai(k, w, h, now, dg) {
  const t = calm ? 0 : now, bang = ['gau', 'cutuyet', 'mamut'].includes(k), nuoc = ['cuaan', 'sua', 'bachtuoc'].includes(k), cat = ['bocap', 'ran', 'nhansu'].includes(k);
  if (!bang && !nuoc && !cat) return;
  c.save();
  // Hạt băng, bong bóng và cát chuyển động theo loài; không thêm hạt vào mảng vật lí.
  for (let i = 0; i < (dg ? 7 : 4); i++) {
    const u = (t * (nuoc ? .25 : .16) + i * .157) % 1, a = i * 2.4 + t * .35;
    const x = Math.cos(a) * w * (.36 + u * .12), y = nuoc ? -h * u : -h * .42 + Math.sin(a) * h * .36;
    c.globalAlpha = calm ? .35 : Math.sin(u * Math.PI) * .7;
    c.strokeStyle = bang ? '#d4f8ff' : nuoc ? '#adf6ff' : '#f4cf83'; c.fillStyle = c.strokeStyle; c.lineWidth = 1.6;
    c.beginPath();
    if (nuoc) { c.arc(x, y, 3 + i % 3 * 2, 0, Math.PI * 2); c.stroke(); }
    else if (bang) { c.moveTo(x, y - 6); c.lineTo(x + 3, y); c.lineTo(x, y + 6); c.lineTo(x - 3, y); c.closePath(); c.fill(); }
    else { c.ellipse(x, y * .25, 3 + i % 2, 1.5, a, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
}
function veBoss(k, x, y, w, o) { // o: now, dg (đang đánh), hit, atk, die, huong, a
  const g = got(k), [W0, H0] = KT[k], s = w / W0, t = o.now, tr = o.hit > 0.16 || o.die > 0 && Math.sin(o.die * 17) > 0.5, u = o.atk > 0 ? 1 - o.atk / 0.8 : 0, lao = o.atk > 0 ? (u < 0.32 ? -u / 0.32 * 0.4 : Math.sin((u - 0.32) / 0.68 * Math.PI)) : 0, bay_ = ['cua', 'cu', 'cutuyet', 'doi'].includes(k), lo = ['da', 'oc', 'rong', 'kydalua', 'doi', 'ronglua'].includes(k), xa = bay_ ? 60 : k.startsWith('rong') ? 22 : 34; if (!g) { c.save(); c.globalAlpha = 0.85; c.fillStyle = BOSS[k].mau; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y - w * 0.34, w * 0.36, w * 0.34, 0, 0, 7); c.fill(); c.stroke(); c.restore(); return; } // chưa có ảnh thì vẽ khối tạm, không để quái tàng hình
  const tho = calm ? 0 : Math.sin(t * (o.dg ? 5 : 2.4)) * (o.dg ? 0.03 : 0.018), nhay = bay_ ? 16 + (calm ? 0 : Math.sin(t * 2.6) * 9) : k === 'sua' ? 20 + (calm ? 0 : Math.sin(t * 2) * 12) : 0, lac = o.hit > 0 ? Math.sin(o.hit * 80) * 9 : 0, nghien = calm ? 0 : Math.sin(t * (o.dg ? 2.6 : 1.3)) * (k === 'ran' || k === 'bachtuoc' ? .045 : .02);
  c.save(); c.globalAlpha = o.a; c.fillStyle = 'rgba(10,6,16,.42)'; c.beginPath(); c.ellipse(x, y - (bay_ ? 0 : 5), w * (bay_ ? 0.3 : 0.48), w * (bay_ ? 0.07 : 0.11), 0, 0, 7); c.fill(); c.translate(x + o.huong * lao * xa + lac, y + 6 - nhay - (o.atk > 0 && !bay_ ? Math.max(0, lao) * 12 : 0));
  if (o.die > 0) c.scale(1 + (1.15 - o.die) * 0.28, 1 + (1.15 - o.die) * 0.28); c.scale(s * (o.huong < 0 ? -1 : 1) * (1 - tho - (o.hit > 0 ? 0.08 : 0)), s * (1 + tho + (o.hit > 0 ? 0.06 : 0) + (u && u < 0.32 ? 0.1 : 0))); c.rotate(lao * (bay_ ? 0.3 : 0.12)); c.transform(1, 0, nghien, 1, 0, 0);
  const G2 = tr ? trangHoa(k) : g, D = tr ? 0 : g.D * W0 / IMG[k].naturalWidth, X = -W0 / 2 - D, Y = -H0 - D, W2 = W0 + D * 2, H2 = H0 + D * 2;
  if (bay_) { const f = calm ? 0 : Math.sin(t * (o.dg ? 6.5 : 4)) * 0.2 + (o.atk > 0 ? 0.25 : 0), cx = 0.56, wt = G2.width || G2.naturalWidth, ht = G2.height || G2.naturalHeight, xx = X + W2 * cx; for (const e of [0, 1]) { c.save(); c.translate(xx, 0); c.transform(1, e ? f : -f, 0, 1, 0, 0); c.drawImage(G2, e ? wt * cx : 0, 0, wt * (e ? 1 - cx : cx) + (e ? 0 : 1), ht, e ? 0 : -W2 * cx, Y, W2 * (e ? 1 - cx : cx) + (e ? 0 : 0.6), H2); c.restore(); }
    if (!calm && !(o.die > 0) && Math.random() < (o.dg ? 0.55 : 0.25)) { const q = Math.random() * 6.283, r = W0 * 0.42; tiaNho(Math.cos(q) * r, -H0 * 0.66 + Math.sin(q) * r * 0.5, Math.cos(q) * r * 1.45, -H0 * 0.66 + Math.sin(q) * r * 0.95, 2.6, k === 'cu' ? '190,120,255' : '90,170,255', 5, 12); } }
  else c.drawImage(G2, X, Y, W2, H2);
  if (!tr && !(o.die > 0)) sinhKhiQuai(k, W0, H0, t, o.dg);
  if (lo && !tr && !(o.die > 0)) { const xanh = k === 'oc'; for (const [px, py, r, v] of [[-34, -H0 + 6, 1, 0], [26, -H0 + 32, 0.75, 1.7]]) for (let i = 0; i < 6; i++) { const q = ((calm ? 0.3 : t * 1.3) + i / 6 + v) % 1; PHEP.sang(c, px + Math.sin(q * 5 + i * 2 + t) * 11 * q, py - q * 82 * r, (30 - q * 17) * r, xanh ? (q < 0.4 ? '150,230,255' : '50,120,255') : q < 0.35 ? '255,200,80' : q < 0.7 ? '255,110,30' : '180,60,40', (1 - q) * 0.75); } PHEP.sang(c, -56, -H0 * 0.7, 60, xanh ? '70,170,255' : '255,140,40', 0.28 + Math.sin(t * 7) * 0.1); }
  if (k === 'ech' || k === 'rong2') for (let i = 0; i < 6; i++) { const q = i * 1.047 + (calm ? 0 : t * 0.5), px = Math.cos(q) * W0 * 0.56, py = -H0 * 0.62 + Math.sin(q) * H0 * 0.42, r = 7 + i % 3 * 4; c.save(); c.translate(px, py); c.rotate(q); c.fillStyle = i % 2 ? '#e8f8ff' : '#8fd4ff'; c.strokeStyle = '#3a78c0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -r * 1.7); c.lineTo(r * 0.7, 0); c.lineTo(0, r * 1.7); c.lineTo(-r * 0.7, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.restore();
}
const hienBoss = (ln, s, ai) => { // cho đỡ rối: mỗi bên chỉ hiện quái ở đoạn đang chạy, riêng đường mình xem thêm con kế tiếp. Boss cuối chỉ có một con
  const p = G.p[ai]; if (BVs(ln, s).die > 0 || p.seg === s && p.mode !== 'chet' && p.mode !== 'dau') return true; if (p.mode === 'chet' || p.mode === 'dau' || G.dau || ai !== (G.p[0].mode === 'chet' ? 1 : 0)) return false;
  return p.re ? p.re === s : (NGA[p.seg] || [SAU[p.seg]]).includes(s);
};
let cam = null, pip = null, BAY = Array.from({ length: 11 }, (_, i) => ({ x: 120 + i * 137, y: 120 + i * 191 % 700, s: i * 7, m: ['#ff9ac0', '#fff3a0', '#fff', '#b9e4ff'][i % 4] })), hv = {};
const chu_ = ln => G.p[0].lane === ln ? 0 : 1; // ai chạy đường này
function canh(K, vx, vy, vw, vh, now, big) { // vẽ khung cảnh với máy quay K = [x, y, rộng] vào khung màn hình cho trước
  const z = vw / K[2], x0 = K[0], y0 = K[1], x1 = x0 + K[2], y1 = y0 + vh / z, thay = (x, y, r) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r + 60;
  c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip(); c.fillStyle = THE[the].mau; c.fillRect(vx, vy, vw, vh); const rg = calm || K.pip ? 0 : PHEP.rung; c.translate(vx + (Math.random() - 0.5) * rg, vy + (Math.random() - 0.5) * rg); c.scale(z, z); c.translate(-x0, -y0);
  const ax = Math.max(0, x0), ay = Math.max(0, y0), bx = Math.min(MW, x1), by = Math.min(MH, y1), k = W.width / MW; c.drawImage(W, ax * k, ay * k, (bx - ax) * k, (by - ay) * k, ax, ay, bx - ax, by - ay);
  if (y0 < 0) { c.save(); c.scale(1, -1); c.drawImage(W, ax * k, 0, (bx - ax) * k, 200 * k, ax, -0.5, bx - ax, 200); c.restore(); } if (y1 > MH) { c.save(); c.translate(0, MH * 2 - 0.5); c.scale(1, -1); c.drawImage(W, ax * k, (MH - 200) * k, (bx - ax) * k, 200 * k, ax, MH - 200, bx - ax, 200); c.restore(); }
  if (CANHV[canhG].tuyet && !the) { c.fillStyle = 'rgba(240,248,255,.42)'; c.fillRect(x0, y0, K[2], vh / z); }
  // nước chảy, gợn hồ
  c.lineCap = 'round'; c.strokeStyle = THE[the].gon; c.lineWidth = 3.5; for (let i = 0; i < 26; i++) { const f = (i * 2.4 + now * (calm ? 0 : 3)) % (SONG.length - 2), a = SONG[f | 0], b = SONG[(f | 0) + 1], u = f % 1, X = a[0] + (b[0] - a[0]) * u + Math.sin(i * 5) * 22, Y = a[1] + (b[1] - a[1]) * u; if (!thay(X, Y, 20)) continue; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 3, Y + 8, X - 1, Y + 16); c.stroke(); }
  if (thay(905, 540, 180)) for (let i = 0; i < 4; i++) { const u = (now * 0.35 + i / 4) % 1; c.globalAlpha = 1 - u; c.lineWidth = 2.5; c.beginPath(); c.ellipse(830 + i * 48, 512 + i * 23 % 52, 5 + u * 30, 2 + u * 13, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
  const L = [];
  for (const ln of [0, 1]) for (const s in SAO) SAO[s].forEach((d, k) => { if ((G.p[chu_(ln)].an[s] || []).includes(k)) return; const q = diem(ln, s, d); if (!thay(q[0], q[1], 30)) return; L.push([q[1] - 4, () => { const y = q[1] - 16 - (calm ? 0 : Math.sin(now * 3 + d) * 4), w = Math.cos(now * 2.6 + d); c.fillStyle = 'rgba(60,40,20,.25)'; c.beginPath(); c.ellipse(q[0], q[1], 9, 3.5, 0, 0, 7); c.fill(); c.save(); c.translate(q[0], y); c.scale(0.25 + Math.abs(w) * 0.75, 1); saoVe(0, 0, 13, '#e08a0a'); saoVe(0, -1.5, 11, '#ffd93b'); c.restore(); }]); });
  for (const [x, y, k, q] of CAY) if (thay(x, y, 60)) L.push([y, () => { if (the && VAT.includes(k)) { const m = IMG[k + the]; if (!san(k + the)) return; const w = 100 * q * VAT_TO[k], h = w * m.naturalHeight / m.naturalWidth; c.save(); c.translate(x, y); if (the === 4 && !calm && k !== 'l') c.transform(1, 0, Math.sin(now * 1.3 + x * 0.02) * 0.06, 1, 0, 0); c.drawImage(m, -w / 2, -h * 0.95, w, h); c.restore(); return; } const m = hv[k] ??= veCay(k), f = k === 't' ? 1.22 : k === 'p' ? 1.1 : 0.86, w = 100 * q * f, h = 110 * q * f; c.save(); c.translate(x, y); c.transform(1, 0, calm || !'tpb'.includes(k) ? 0 : Math.sin(now * 1.3 + x * 0.02 + y * 0.01) * 0.045, 1, 0, 0); c.drawImage(m, -w / 2, -h * 0.945, w, h); c.restore(); }, 1]);
  for (const [x, y] of DUOC) if (thay(x, y, 60)) L.push([y + 70, () => { const f = 1 + Math.sin(now * 13 + x) * 0.12; PHEP.sang(c, x, y - 6, 62 * f, '255,150,50', 0.5); for (const [m, col] of [[1, '#ff6a1e'], [0.66, '#ffb52b'], [0.34, '#fff3c4']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 9 * m, y + 3); c.quadraticCurveTo(x - 12 * m, y - 12 * m, x + Math.sin(now * 9 + x) * 3, y - 29 * m * f); c.quadraticCurveTo(x + 12 * m, y - 12 * m, x + 9 * m, y + 3); c.fill(); } }]);
  if (G.dau && !G.dau.xong) L.push([470, () => { PHEP.sang(c, 1270, 548, 190 + Math.sin(now * 5) * 14, '255,150,50', 0.45); }]);
  L.push([552, () => { PHEP.sang(c, 1712, 478, 120, '255,220,90', 0.35 + Math.sin(now * 3) * 0.1); anh('cup', 1712, 548 + (calm ? 0 : Math.sin(now * 2) * 4), 92, 112); }]);
  for (const ln of [0, 1]) for (const s in KHUNG) { const d = DUONG[ln][s], bv = BVs(ln, s), [bxx, byy] = bossO(ln, s); if (!thay(bxx, byy, 180)) continue; const ai = chu_(ln); if (!hienBoss(ln, s, ai)) continue; const con = !G.p[ai].ha[s] || bv.die > 0, dg = G.p[ai].seg === s && G.p[ai].mode === 'boss'; L.push([byy, () => { if (!con) { c.globalAlpha = 0.5; c.fillStyle = '#3a2a20'; c.beginPath(); c.ellipse(bxx, byy, 42, 13, 0, 0, 7); c.fill(); c.globalAlpha = 1; return; } const gi = dg && G.p[ai].mau <= G.p[ai].max / 2 && !(bv.die > 0); if (bv.to > 0) PHEP.sang(c, bxx, byy - 60, 150, '190,255,70', 0.5); if (gi) { PHEP.sang(c, bxx, byy - CO[d.b] * 0.4, CO[d.b] * (0.95 + Math.sin(now * 9) * 0.07), '255,40,20', 0.72, false); for (let k = 0; k < 6; k++) { const u = (now * 1.1 + k / 6) % 1; PHEP.sang(c, bxx + Math.sin(k * 2.4) * CO[d.b] * 0.42, byy - u * CO[d.b] * 1.05, (1 - u) * 22, k % 2 ? '255,90,20' : '255,170,40', 0.8); } } veBoss(d.b, bxx, byy, CO[d.b] * (bv.to > 0 ? 1.22 : gi ? 1.12 : 1) * (K.pip ? 1.1 : 1), { now, dg, hit: bv.hit, atk: bv.atk, die: bv.die, huong: cho(ai)[0] < bxx ? -1 : 1, a: 1 }); }]); }
  for (const i of [0, 1]) { const p = G.p[i], [x, y, dx] = cho(i), M = nho[i]; if (Math.abs(dx) > 0.4 && (p.chay || p.mode === 'dau')) M.f = dx < 0; if (p.mode === 'boss' && !p.chay) M.f = bossO(p.lane, p.seg)[0] < x; if (thay(x, y, 120)) L.push([y + 0.1, () => {
    const run = p.chay && !calm, f = p.mode === 'chet' ? 'ouch' : p.dau > 0 || p.stun > 0 ? 'ouch' : p.vui > 0 || G.het && G.thang === i ? 'joy' : 'idle', s = 0.43 * big, kn = M.kn > 0 ? Math.sin(M.kn * Math.PI) : 0, X = x + (M.f ? 1 : -1) * kn * 34, Y = y - kn * 24;
    c.fillStyle = i ? 'rgba(221,47,38,.6)' : 'rgba(21,97,209,.6)'; c.beginPath(); c.ellipse(x, y, 25 * big, 9 * big, 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = i ? '#ffb3a8' : '#bcd8ff'; c.stroke();
    const o = { ao: G.ao[i], flip: M.f, f, now, ph: M.ph || 0, run, cast: M.cast || 0, r: p.mode === 'chet' ? (M.f ? 1.45 : -1.45) : p.stun > 0 && p.kieu === 'chuoi' ? 1.2 : p.stun > 0 && p.kieu === 'guc' ? -1.45 : -kn * 0.5 };
    if (p.nhanh > 0 && p.chay) { for (let k = 1; k < 4; k++) veNguoi(G.ch[i], X - (M.f ? -1 : 1) * k * 19, Y, s, { ...o, a: 0.3 - k * 0.07 }); PHEP.sang(c, X, Y - 36, 66, '255,130,40', 0.55); }
    const HQ = ['255,130,30', '130,220,255', '255,232,130', '110,255,180', '90,200,255', '190,255,200'][G.ch[i]]; if (p.combo >= 3 && p.stun <= 0) for (let k = 0; k < 7; k++) { const u = (now * 1.4 + k / 7) % 1; PHEP.sang(c, X + Math.sin(k * 2.6 + now * 3) * 27 * big, Y - u * 96 * big, (1 - u) * 21 * big, HQ, 0.75); }
    if (p.stun <= 0 && p.mode !== 'chet') PHEP.sang(c, X + (M.f ? -1 : 1) * 25 * big, Y - 42 * big, (24 + Math.sin(now * 6) * 4) * big, HQ, 0.5);
    veNguoi(G.ch[i], X, Y, s, o); c.save(); c.translate(X, Y); c.scale(big, big);
    if (p.khien) { PHEP.sang(c, 0, -42, 70, '150,215,255', 0.5); c.strokeStyle = 'rgba(240,250,255,.95)'; c.fillStyle = 'rgba(150,215,250,.25)'; c.lineWidth = 3.5; c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(Math.cos(k / 8 * 6.283 + now * 0.6) * 52, -42 + Math.sin(k / 8 * 6.283 + now * 0.6) * 54); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const q = k / 8 * 6.283 + now * 0.6; c.beginPath(); c.moveTo(Math.cos(q) * 52, -42 + Math.sin(q) * 54); c.lineTo(-Math.cos(q) * 52, -42 - Math.sin(q) * 54); c.stroke(); } }
    if (p.stun > 0 && p.kieu === 'bang') { PHEP.sang(c, 0, -42, 80, '140,215,255', 0.5); c.fillStyle = 'rgba(170,228,255,.6)'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (const [a, b] of [[-38, 8], [-45, -46], [-22, -92], [16, -101], [45, -54], [40, 8]]) c.lineTo(a, b); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-22, -92); c.lineTo(-7, -46); c.lineTo(-38, 8); c.moveTo(-7, -46); c.lineTo(45, -54); c.stroke(); for (const [a, h, r] of [[-44, 40, -0.4], [42, 46, 0.4], [-20, 26, -0.1], [22, 24, 0.15]]) PHEP.gai(c, a, 10, h, 9, r); }
    if (p.stun > 0 && p.kieu === 'leo') { PHEP.sang(c, 0, -10, 70, '110,255,180', 0.4); for (let k = 0; k < 7; k++) { const q = (k + 0.5) / 7 * Math.PI; PHEP.gai(c, Math.cos(q) * 44, 4 + Math.sin(q) * 13, 52 + k % 3 * 16, 11, -Math.cos(q) * 0.34, ['#d3c6a6', '#8f8369', '#4a4337']); } }
    if (p.stun > 0 && p.kieu === 'tuong') for (let k = 0; k < 9; k++) { const q = k / 9 * 6.283, h = 46 + Math.sin(now * 11 + k * 2) * 11, X2 = Math.cos(q) * 56, Y2 = Math.sin(q) * 19; PHEP.sang(c, X2, Y2 - 12, 25, '255,90,20', 0.8); for (const [m, col] of [[1, '#e8432a'], [0.62, '#ffb52b'], [0.3, '#fff3c4']]) { c.fillStyle = col; c.beginPath(); c.moveTo(X2 - 11 * m, Y2 + 3); c.quadraticCurveTo(X2 - 13 * m, Y2 - h * 0.4 * m, X2 + Math.sin(now * 9 + k) * 5, Y2 - h * m); c.quadraticCurveTo(X2 + 13 * m, Y2 - h * 0.4 * m, X2 + 11 * m, Y2 + 3); c.fill(); } }
    if (p.stun > 0 && (p.kieu === 'cau' || p.kieu === 'chuoi' || p.kieu === 'guc')) for (let k = 0; k < 4; k++) saoVe(Math.cos(now * 5 + k * 1.57) * 30, (p.kieu === 'guc' ? -38 : -84) + Math.sin(now * 5 + k * 1.57) * 9, 8, '#ffe071');
    c.translate(0, -15);
    if (p.mode !== 'chet') { const u = p.hp / p.hpm, hv_ = M.hv = (M.hv ?? u) + (u - (M.hv ?? u)) * 0.06, bw = 74; c.fillStyle = INK; c.beginPath(); c.roundRect(-bw / 2 - 3, -109, bw + 6, 14, 6); c.fill(); c.fillStyle = '#fff3c4'; c.fillRect(-bw / 2, -106, bw * Math.max(0, hv_), 8); c.fillStyle = u > 0.5 ? '#4fc93f' : u > 0.25 ? '#ffb52b' : '#e8432a'; c.fillRect(-bw / 2, -106, bw * u, 8); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-bw / 2, -106, bw * u, 3); }
    if (p.noi && p.noi.t > 0) { const tx = CAUNOI[p.noi.k], q = Math.min(1, (2.6 - p.noi.t) * 7); c.save(); c.translate(0, -122); c.scale(q, q); c.font = '800 17px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; const w = c.measureText(tx).width + 24; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-w / 2, -36, w, 31, 12); c.stroke(); c.fill(); c.beginPath(); c.moveTo(-7, -6); c.lineTo(0, 6); c.lineTo(8, -6); c.fill(); c.stroke(); c.fillRect(-7, -9, 15, 5); c.fillStyle = INK; c.fillText(tx, 0, -14); c.restore(); }
    if (p.def) { const q = 1 + Math.sin(now * 10) * 0.1; c.fillStyle = '#dd2f26'; c.beginPath(); c.arc(0, -132, 17 * q, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '800 25px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -123); } c.restore();
  }]); }
  for (const r of RU) if (r.t > 0 && thay(r.x, r.y, 60)) L.push([r.y + 1, () => { const mo = r.t > 0.5, u = Math.min(1, r.t / 0.35), y = r.y - (1 - u) * 150 + (u >= 1 && r.t < 0.5 ? -Math.abs(Math.sin((r.t - 0.35) * 21)) * 8 : 0); if (mo) { PHEP.sang(c, r.x, r.y - 40, 95, '255,225,110', Math.min(1, (r.t - 0.5) * 4) * Math.min(1, (2.3 - r.t) * 2)); for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283 + now; c.save(); c.globalAlpha = 0.35; c.translate(r.x, r.y - 38); c.rotate(q); c.fillStyle = '#fff3a0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -88); c.lineTo(9, -88); c.fill(); c.restore(); } } anh('ruong' + (mo ? 1 : 0), r.x, y, 78, 73, { a: Math.min(1, (2.3 - r.t) * 3) }); }]);
  const CV = CANHV[canhG]; L.sort((a, b) => a[0] - b[0]); if (!CV.nhan) L.forEach(o => o[1]()); else {
  L.forEach(o => o[2] && o[1]()); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = CV.nhan; c.fillRect(x0, y0, K[2], vh / z); c.restore(); if (CV.nang) { c.fillStyle = CV.nang; c.fillRect(x0, y0, K[2], vh / z); } if (canhG === 2) for (const i of [0, 1]) { const [x, y] = cho(i); PHEP.sang(c, x, y - 30, 190, '255,205,120', 0.4); } L.forEach(o => o[2] || o[1]()); }
  if (canhG === 2) { for (let k = 0; k < 70; k++) { const x = (k * 263) % MW + Math.sin(now * 0.6 + k) * 40, y = (k * 431) % MH + Math.cos(now * 0.8 + k * 2) * 26; if (thay(x, y, 12)) PHEP.sang(c, x, y, 15, '215,255,110', 0.4 + Math.sin(now * 3 + k * 1.7) * 0.4); } }
  // bướm, bóng mây
  if (!the) for (const b of BAY) { const x = b.x + Math.sin(now * 0.5 + b.s) * 70, y = b.y + Math.sin(now * 0.8 + b.s * 2) * 34, w = Math.abs(Math.sin(now * 11 + b.s)); if (!thay(x, y, 10)) continue; c.fillStyle = b.m; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * 4 * w, y, 5 * w + 0.6, 6.5, k * 0.5, 0, 7); c.fill(); } }
  for (let i = 0; i < 9; i++) { const x = (i * 263 + now * (9 + i % 3 * 5)) % 2200 - 200, y = 90 + i * 337 % 940; if (thay(x, y, 230)) { c.save(); c.translate(x, y); c.scale(1, 0.32); PHEP.sang(c, 0, 0, 230, canhG === 1 ? '255,190,150' : canhG === 2 ? '120,150,230' : '205,240,232', 0.2, false); c.restore(); } }
  if (canhG < 2 && the < 2) for (let i = 0; i < 7; i++) { const x = (now * 46 + i * 24 + (i % 2) * 8) % 2600 - 300, y = 210 + Math.abs(i - 3) * 15 + Math.sin(now * 0.4) * 60, w = Math.sin(now * 7 + i) * 6; if (!thay(x, y, 14)) continue; c.strokeStyle = 'rgba(20,14,20,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 10, y - w); c.quadraticCurveTo(x - 4, y - 3, x, y); c.quadraticCurveTo(x + 4, y - 3, x + 10, y - w); c.stroke(); }
  c.fillStyle = 'rgba(6,24,30,.12)'; for (let i = 0; i < 5; i++) { const x = (i * 430 + now * 15) % 2100 - 250, y = 90 + i * 190 % 800; for (const [a, b, r] of [[0, 0, 110], [90, 18, 84], [-88, 22, 74]]) { c.beginPath(); c.ellipse(x + a, y + b, r, r * 0.42, 0, 0, 7); c.fill(); } }
  for (const b of bay) { const a = cho(b.tu), d = cho(doi(b.tu)), t = b.t, x = a[0] + (d[0] - a[0]) * t, y = a[1] - 45 + (d[1] - a[1]) * t - Math.sin(t * Math.PI) * 120; const m = [['255,110,30'], ['130,210,255'], ['255,225,110'], ['100,240,170'], ['90,190,255'], ['180,250,190']][G.ch[b.tu]][0]; PHEP.sang(c, x, y, 72, m); PHEP.sang(c, x, y, 36, '255,255,255'); }
  PHEP.ve(c);
  // máu boss, chỉ hiện khi đang đánh
  for (const i of [1, 0]) { const p = G.p[i], M = nho[i]; if (p.mode !== 'boss' || K.pip && !i) continue; const d = D(p), [x, y] = bossO(p.lane, p.seg); if (!thay(x, y - 50, 10)) continue; const w = 132, Y = Math.max(y0 + 66 / z * (K.pip ? 0 : 1), y - CAOQ(d.b) * (d.b === 'cu' || d.b === 'cua' ? 1.17 : d.b === 'da' || d.b === 'oc' ? 1.17 : 1.04) - 22), u = Math.max(0, p.mau / p.max), h = Math.max(0, (M.mh ?? p.mau) / p.max); c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 3, Y - 3, w + 6, 17, 7); c.fill(); c.fillStyle = '#fff3c4'; c.fillRect(x - w / 2, Y, w * Math.min(1, h), 11); c.fillStyle = i ? '#ff6a5e' : '#5aa2ff'; c.fillRect(x - w / 2, Y, w * u, 11); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - w / 2, Y, w * u, 4); c.font = '800 12px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK; const tx = `${BOSS[d.b].ten}  ${p.mau * MAU1}`; if (!K.pip) { c.strokeText(tx, x, Y + 10); c.fillStyle = '#fff'; c.fillText(tx, x, Y + 10); } }
  if (!K.pip) { c.textAlign = 'center'; c.lineJoin = 'round'; for (const p of chu) { if (p.t < 0) continue; const a = p.i === undefined ? [p.x, p.y + 60] : cho(p.i), q = Math.min(1, p.t * 7), fs = 15 * p.to * big * (1.5 - q * 0.5) * Math.max(1, K[2] / 640); c.globalAlpha = Math.min(1, (1.35 - p.t) * 3); c.font = `800 ${fs}px "Alegreya Sans",sans-serif`; c.lineWidth = fs * 0.28; c.strokeStyle = INK; const y = Math.max(y0 + 118 / z, a[1] - (p.i === undefined ? 60 : 137) - p.t * 30); c.strokeText(p.txt, a[0], y); c.fillStyle = p.mau; c.fillText(p.txt, a[0], y); } c.globalAlpha = 1; }
  c.restore();
}
const saoVe = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } c.fill(); };
let LAP = [];
function ve(dt, now) {
  const w = cv.clientWidth, h = cv.clientHeight, dp = Math.min(w < 600 ? 2 : 1.6, devicePixelRatio || 1); if (!w) return; if (cv.width !== (w * dp | 0) || cv.height !== (h * dp | 0)) { cv.width = w * dp; cv.height = h * dp; } if (!W) { if (!nenXong()) return; W = veBanDo(); }
  if (QUAY > 0) { QUAY -= dt; dt *= 0.3; } RU = RU.filter(r => (r.t += dt) < 2.3); for (const p of G.p) if (p.noi && p.noi.t > 0) p.noi.t -= dt;
  { const p = G.p[0], b = D(p).b, m = { rong: 'L', rong2: '170,225,255', da: 'L', cu: '190,120,255', nam: '190,235,110', cua: '110,210,255', oc: '90,180,255', ech: '170,225,255' }[b] || BOSS[b].hat; if (!p.ha[p.seg] && Math.random() < dt * 9) { const [x, y] = bossO(p.lane, p.seg); PHEP.bui(1, x, y - 20, { v0: 4, v1: 20, up: -46, rx: CO[b] * 0.45, ry: 34, r0: 3, r1: 7, col: m, s0: 0.7, s1: 1.4 }); } }
  PHEP.cap(dt); for (const s in BV) for (const k of ['hit', 'atk', 'die', 'to']) if (BV[s][k] > 0) BV[s][k] = Math.max(0, BV[s][k] - dt);
  for (const i of [0, 1]) { const M = nho[i], p = G.p[i]; M.cast = Math.max(0, (M.cast || 0) - dt / 0.75); M.kn = Math.max(0, (M.kn || 0) - dt / 0.5); M.mh = (M.mh ?? p.mau) + (p.mau - (M.mh ?? p.mau)) * Math.min(1, dt * 2.6); if (p.chay) { M.ph = (M.ph || 0) + dt * (p.nhanh > 0 ? 21 : p.cham > 0 ? 6 : 12); if (Math.random() < dt * 14) { const [x, y] = cho(i); PHEP.bui(1, x, y, { k: 'khoi', v0: 5, v1: 26, up: -14, r0: 4, r1: 9, col: '232,205,150', s0: 0.3, s1: 0.6, no: 8 }); } if (p.nhanh > 0) { const [x, y] = nguc(i); PHEP.bui(1, x, y + 24, { v0: 0, v1: 30, up: -70, r0: 6, r1: 13, col: 'L', s1: 0.5 }); } if (p.cham > 0 && Math.random() < 0.5) { const [x, y] = nguc(i); PHEP.bui(1, x, y - 50, { v0: 0, v1: 40, rx: 50, g: 90, r0: 3, r1: 6, col: '225,245,255', s0: 0.6, s1: 1.1 }); } } }
  chu = chu.filter(p => (p.t += dt) < 1.35);
  const P = [cho(0), cho(1)], day = $('halves').dataset.h | 0, vw0 = w, vh0 = h; cam ??= [null, null];
  const ngam = i => { // máy quay bám theo người i: đánh boss thì phóng gần
    const minh = i; if ((G.dau?.xong || G.loai >= 0) && G.p[i].mode === 'chet') i = doi(i); const san_ = G.dau && (!G.dau.xong || G.dau.tx < 1.7), p = G.p[i], bo = p.mode === 'boss' || p.cho > 0 && BVs(p.lane, p.seg).die > 0, tren = 58, hh = Math.max(110, vh0 - day - tren); let cx, cy, vw;
    if (san_) { cx = 1270; cy = 520; vw = Math.max(vw0 < 600 ? 330 : 560, 250 * vw0 / hh); } else if (bo) { const b = bossO(p.lane, p.seg), B = CAOQ(D(p).b) + 22; cx = (P[i][0] + b[0]) / 2; cy = Math.max(P[i][1], b[1]) + 26 - (B + 70) / 2; vw = Math.max(vw0 < 600 ? 330 : 500, (B + 122) * vw0 / hh); } else { cx = P[i][0] + 50; cy = P[i][1] - 40; vw = Math.max(vw0 < 600 ? 470 : 820, 300 * vw0 / hh); }
    const z = vw0 / vw, vh = vh0 / z; cy += (day - tren) / 2 / z; const T = [vw >= MW ? (MW - vw) / 2 : Math.min(Math.max(cx - vw / 2, 0), MW - vw), Math.min(Math.max(cy - vh / 2, -190), MH + 170 - vh), vw]; const xa = cam[minh] && Math.abs(cam[minh][0] - T[0]) > 900; cam[minh] = cam[minh] && !xa ? cam[minh].map((v, k) => v + (T[k] - v) * Math.min(1, dt * 3.4)) : T; return cam[minh];
  };
  c.setTransform(dp, 0, 0, dp, 0, 0); const to = K => Math.max(1, 0.8 / (vw0 / K[2]));
  { const K = ngam(0); canh(K, 0, 0, w, h, now, to(K)); }
  // cửa sổ nhỏ theo dõi đối thủ, vì nó chạy đường khác
  pip = null; if (!(G.dau?.xong) && G.loai < 0) { const K0 = cam[0], zz = w / K0[2], sx = (P[1][0] - K0[0]) * zz, sy = (P[1][1] - K0[1]) * zz; if (sx < 10 || sx > w - 10 || sy < 60 || sy > h - day) { const pw = w < 600 ? 128 : 226, ph = w < 600 ? 96 : 146, x = 12, y = 60, K = [P[1][0] - 130, P[1][1] - 108, 260]; if (G.p[1].mode === 'boss') { const b = bossO(G.p[1].lane, G.p[1].seg); K[0] = (P[1][0] + b[0]) / 2 - 165; K[1] = P[1][1] - 168; K[2] = 330; } K.pip = 1; c.fillStyle = '#dd2f26'; c.beginPath(); c.roundRect(x - 4, y - 4, pw + 8, ph + 25, 10); c.fill(); canh(K, x, y, pw, ph, now, 1); c.fillStyle = '#fff'; c.font = '700 14px "Alegreya Sans",sans-serif'; c.textAlign = 'left'; c.fillText(G.n[1], x + 5, y + ph + 15, pw - 10); pip = 1; } }
  if ((canhG < 2 || canhG === 4) && !calm) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = w * (0.02 + i * 0.23) + Math.sin(now * 0.15 + i) * 50, W1 = 46 + i % 3 * 34, g = c.createLinearGradient(x, 0, x + h * 0.4, h); g.addColorStop(0, `rgba(255,${canhG ? 160 : 232},${canhG ? 90 : 160},${0.15 + Math.sin(now * 0.5 + i * 2) * 0.05})`); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + W1, 0); c.lineTo(x + W1 * 2 + h * 0.42, h); c.lineTo(x + h * 0.42, h); c.fill(); } c.restore(); }
  { const g = c.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.42, w / 2, h * 0.5, Math.max(w, h) * 0.72); g.addColorStop(0, 'rgba(10,4,12,0)'); g.addColorStop(1, 'rgba(10,4,12,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  if (canhG === 4) { c.strokeStyle = 'rgba(225,248,255,.6)'; c.lineWidth = 1.6; for (let i = 0; i < 36; i++) { const u = (now * (0.05 + i % 5 * 0.014) + i * 0.137) % 1; c.beginPath(); c.arc((i * 97.3 % w + Math.sin(now * 1.4 + i) * 14 + w) % w, h - u * h, 2 + i % 5, 0, 7); c.stroke(); } }
  if (canhG === 5) for (let i = 0; i < 50; i++) { const u = (now * (0.06 + i % 5 * 0.02) + i * 0.137) % 1; c.globalAlpha = Math.sin(u * 3.14) * 0.9; c.fillStyle = ['#ffcf5a', '#ff8a2a', '#ff5a1e'][i % 3]; c.beginPath(); c.arc((i * 97.3 % w + Math.sin(now + i) * 30 + w) % w, h - u * h, 1.4 + i % 3, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (canhG === 6) { c.strokeStyle = 'rgba(255,226,170,.5)'; c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const u = (now * (0.35 + i % 5 * 0.08) + i * 0.137) % 1, x = u * (w + 160) - 80, y = (i * 61.7 % h + Math.sin(now * 2 + i) * 14); c.lineWidth = 1 + i % 3 * 0.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 26 - i % 4 * 9, y + 3); c.stroke(); } }
  if (canhG === 7) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = w * (0.1 + i * 0.26) + Math.sin(now * 0.25 + i * 2) * 90, g = c.createLinearGradient(x - 120, 0, x + 120, 0), m = i % 2 ? '90,255,190' : '150,120,255'; g.addColorStop(0, `rgba(${m},0)`); g.addColorStop(0.5, `rgba(${m},.17)`); g.addColorStop(1, `rgba(${m},0)`); c.fillStyle = g; c.fillRect(x - 120, 0, 240, h * 0.75); } c.restore(); }
  if (canhG === 3) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const u = (now * (0.06 + i % 5 * 0.018) + i * 0.137) % 1; c.beginPath(); c.arc((i * 97.3 % w + Math.sin(now + i) * 22 + w) % w, u * h, 1.6 + i % 3, 0, 7); c.fill(); } }
  if (canhG === 1) for (let i = 0; i < 16; i++) { const u = (now * 0.05 + i * 0.137) % 1; c.save(); c.translate((i * 131 % w + u * 160) % w, u * h); c.rotate(now + i); c.fillStyle = i % 2 ? '#ff9f45' : '#e8642e'; c.beginPath(); c.ellipse(0, 0, 7, 3.4, 0, 0, 7); c.fill(); c.restore(); }
  // viền màn hình theo trạng thái của mình
  { const p = G.p[0], m = p.stun > 0 && p.kieu === 'bang' || p.cham > 0 ? '190,232,255' : p.stun > 0 && (p.kieu === 'tuong' || p.kieu === 'cau') ? '255,90,20' : p.mo > 0 || p.q?.mo > 0 ? '70,45,110' : p.stun > 0 && p.kieu === 'leo' ? '70,60,44' : ''; if (m) { const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.36, w / 2, h / 2, Math.max(w, h) * 0.66); g.addColorStop(0, `rgba(${m},0)`); g.addColorStop(1, `rgba(${m},.85)`); c.fillStyle = g; c.fillRect(0, 0, w, h); } if (p.cham > 0) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const u = (now * (0.35 + i % 5 * 0.09) + i * 0.137) % 1; c.globalAlpha = 0.85; c.beginPath(); c.arc((i * 97 % w + u * 170) % w, u * h, 2 + i % 4, 0, 7); c.fill(); } c.globalAlpha = 1; } }
}

/* ---------- Bảng câu hỏi và nút ---------- */
const half = i => $$('.half')[i];
function vao() {
  $('home').hidden = $('share').hidden = $('end').hidden = $('dung').hidden = true; $('game').hidden = false; $('game').className = 'solo'; bay = []; chu = []; cam = null; BV = {}; nho = [{}, {}]; PHEP.xoa();
  $('duong').innerHTML = `<i></i><s class="dt" style="left:73%" title="Sân đấu">⚔</s>${Object.entries(MOC).filter(([k]) => k[0] !== 'b').map(([k, [a, b]]) => `<s style="left:${(a + (b - a) * DOAN[k].bd / DOAN[k].len) * 100}%"></s>`).join('')}<em>${CUP}</em>` + [1, 0].map(i => `<b class="m${i}">${heroMat(G.ch[i], G.ao[i])}</b>`).join('');
  $('halves').innerHTML = [0].map(i => { const n = NV[G.ch[i]], k = 'QWE'; return `<section class="half s${i}"><div class="nl"><button class="av" style="background:${n.mau}" aria-label="Nói một câu">${heroMat(G.ch[i], G.ao[i])}<q>Nói</q></button><div class="noi" hidden>${CAUNOI.map(t => `<button>${t}</button>`).join('')}</div><div><b>${esc(G.n[i])}</b><span class="mg" title="Sai 3 câu liền là bị loại, trả lời đúng thì đầy lại"></span><span class="mh"><u></u><em></em></span><span class="ch"></span><small></small></div></div><div class="kh"><div class="bd"></div><div class="tm"><u></u></div><div class="pad"></div></div><div class="sk">${n.sk.map((s, j) => `<button data-s="${j}" style="--k:${n.mau}" title="${SKILL[s].mo}"><span class="ic">${icon(s, n.mau)}<u></u></span><b>${SKILL[s].ten}</b><i>${SKILL[s].gia}</i><kbd>${k[j]}</kbd></button>`).join('')}<button class="nh"><b></b><kbd>R</kbd></button></div></section>`; }).join('');
  $$('.sk [data-s]').forEach(b => b.onclick = () => dungSkill($$('.half').indexOf(b.closest('.half')), +b.dataset.s)); $$('.half').forEach((h, i) => { h.querySelector('.av').onclick = () => { const n = h.querySelector('.noi'); n.hidden = !n.hidden; }; h.querySelectorAll('.noi button').forEach((b, k) => b.onclick = () => { noi(i, k); h.querySelector('.noi').hidden = true; }); });
  $$('.nh').forEach(b => b.onclick = () => doiNham($$('.half').indexOf(b.closest('.half')))); do_cao();
}
const doiNham = i => { const p = G.p[i]; if (p.mode === 'boss' && !G.dau) { p.nham = p.nham ? 0 : 1; am.dem(); } };
const do_cao = () => { const a = half(0); if (!a) return; const h = $('halves').offsetLeft > 0 ? 0 : Math.round(a.getBoundingClientRect().height); $('halves').dataset.h = h; $('game').style.setProperty('--h', h + 'px'); };
const bang = (i, h, k = '') => { const b = half(i).querySelector('.bd'); b.className = 'bd ' + k; b.innerHTML = h; b.scrollTop = 0; };
function pad(i, k, h) { half(i).querySelector('.pad').outerHTML = `<div class="pad ${k}">${h}</div>`; return half(i).querySelector('.pad'); }
const co = q => q.q.length > 95 ? 'xl' : q.q.length > 42 ? 'lg' : '';
function veNua(i) {
  const p = G.p[i], M = nho[i], H = half(i), q = p.q, nga = NGA[p.seg] && !conBoss(p) && !p.re, st = p.stun > 0;
  const k = [G.dem > 0, p.mode === 'chet', q?.id, p.kq?.txt, p.def, st && p.kieu, nga && p.cho <= 0, q?.mo > 0, !!p.kq].join();
  if (k !== M.k) {
    M.k = k; H.classList.toggle('bi', !!p.def); let an = false;
    if (p.kq) { const x = p.kq; if (x.q) { bang(i, `<div><b class="dn">${esc(x.txt)}.</b> ${toan(x.q.q.replace(/\n/g, '  '))} <b>Đáp án: ${toan(x.q.a)} ${esc(x.q.unit)}</b><div class="sol">${toan(x.q.sol)}</div></div>`, x.q.q.length > 60 ? 'xl' : 'lg'); pad(i, 'trong', ''); } else an = true; }
    else if (p.mode === 'chet') { bang(i, `<div><b class="dn">${LY(i)} nên ${motMang() ? 'thua' : 'bị loại'}.</b> ${motMang() ? 'Chơi lại từ đầu nhé.' : `${esc(G.n[doi(i)])} đang đánh tiếp quái còn lại để tới cúp.`}${p.cuoi ? `<br>Câu vừa rồi: ${toan(p.cuoi.q.replace(/\n/g, '  '))} <b>Đáp án: ${toan(p.cuoi.a)} ${esc(p.cuoi.unit || '')}</b><div class="sol">${toan(p.cuoi.sol || '')}</div>` : ''}</div>`, 'lg'); pad(i, 'trong', ''); }
    else if (st) { bang(i, `<span>${{ cau: 'Choáng vì phượng hỏa', tuong: 'Vòng lửa vây quanh', bang: 'Bị nhốt trong băng', leo: 'Bị nhốt trong lồng đá', chuoi: 'Bị sét đánh văng', guc: 'Hết máu, đang gượng dậy' }[p.kieu]}, <span class="cho"></span></span>`, 'lg'); pad(i, 'trong', ''); }
    else if (q) {
      bang(i, `<span>${p.def ? `<b class="dn">${esc(G.n[doi(i)])} tung ${SKILL[p.def].ten}, giải đúng để đỡ!</b><br>` : q.dau ? dangVay() ? `<b class="dn">Đang tấn công ${esc(G.n[doi(i)])}: trúng mất ${donDau()} máu${q.tren ? '. Câu lớp ' + q.lop : ''}</b><br>` : `<b class="dn">Đấu tay đôi, mức ${mucDau() + 1}: trúng mất ${donDau()} máu${q.tren ? '. Câu lớp ' + q.lop : ''}</b><br>` : dangVay() && G.vay !== i ? `<b class="dn">${esc(G.n[G.vay])} đã tới sân đấu và đang đánh bạn. Nhanh lên!</b><br>` : ''}${q.tat ? '<small class="stt">Câu khó</small>' : ''}${q.kenh === 'duong' || q.kenh === 'thay' ? `<small class="stt">Câu ${q.kenh === 'thay' ? (G.de.tron ? (q.stt - 1) % G.de.cau.length : q.i) + 1 + '/' + G.de.cau.length : q.stt}</small>` : ''}<span class="${q.mo > 0 ? 'mo' : ''}">${toan(q.q)}</span></span>`, co(q));
      if (q.type === 'pick') { const ks = '1234', P = pad(i, 'op' + (Math.max(...q.opts.map(o => o.length)) > 15 ? ' wd' : ''), q.opts.map((o, j) => `<button ${q.cat?.includes(o) ? 'disabled' : ''}><kbd>${ks[j]}</kbd>${toan(o)}${q.unit ? ` <small>${esc(q.unit)}</small>` : ''}</button>`).join('')); $$('button', P).forEach((b, j) => b.onclick = () => traLoi(i, q.opts[j])); }
      else { if (M.qid !== q.id) M.buf = ''; const P = pad(i, 'kp', `<output></output>${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', ','].map(c => `<button data-c="${c}">${c}</button>`).join('')}<button data-c="<">Xóa</button><button class="ok" data-c="ok">Chốt</button>`); $$('button', P).forEach(b => b.onclick = () => go(i, b.dataset.c)); vO(i); } M.qid = q.id;
    } else if (nga && G.dem <= 0 && p.cho <= 0) {
      bang(i, '<span>Rẽ đường nào?</span>'); const P = pad(i, 'ng', NGA[p.seg].map((s, j) => { const S = DUONG[p.lane][s], tn = ['dễ', 'vừa', 'khó'], cs = S.cau, m = [0, 1, 2].map(l => [cs.filter(x => x === l).length, tn[l]]).filter(x => x[0]).map(x => `${x[0]} câu ${x[1]}`).join(', '), mo_ = G.kieu === 'net' || G.de ? `${soCau(p, s)} câu ${j ? 'thường' : 'khó'}${G.kieu === 'net' ? ', chung đề với bạn kia' : ''}` : m; return `<button><kbd>${j + 1}</kbd>${BOSS[S.b].v}<span><b>${S.ten}</b>${j ? 'Xa hơn, nhiều sao' : 'Đường tắt'}. ${BOSS[S.b].ten}: ${mo_}</span></button>`; }).join('')); $$('button', P).forEach((b, j) => b.onclick = () => chonDuong(i, j));
    } else an = true;
    H.classList.toggle('an', an);
  }
  const ch = H.querySelector('.cho'); if (ch) { const x = `còn ${Math.ceil(p.stun)} giây`; if (ch.textContent !== x) ch.textContent = x; }
  const tm = H.querySelector('.tm'); tm.style.visibility = (p.def || q?.dau) && q && !p.kq ? '' : 'hidden'; if ((p.def || q?.dau) && q) { tm.firstChild.style.width = Math.max(0, q.left / q.time * 100) + '%'; tm.classList.toggle('low', q.left < 5); }
  const mat = p.mode === 'chet' ? SAI_MAX : Math.min(SAI_MAX, p.lien), mg = conMinh(i) && !motMang() ? '' : '♥'.repeat(SAI_MAX - mat) + '<s>' + '♥'.repeat(mat) + '</s>'; if (M.mg !== mg) { M.mg = mg; H.querySelector('.mg').innerHTML = mg; H.querySelector('.mg').classList.toggle('nguy', p.lien === SAI_MAX - 1); }
  const e = p.nl + '|' + p.sao + '|' + p.hp + '|' + p.hpm; if (M.e !== e) { M.e = e; const u = H.querySelector('.mh u'); u.style.width = p.hp / p.hpm * 100 + '%'; u.style.background = p.hp > p.hpm / 2 ? '#4fc93f' : p.hp > p.hpm / 4 ? '#ffb52b' : '#e8432a'; H.querySelector('.mh em').textContent = p.hp; H.querySelector('.ch').innerHTML = Array.from({ length: NL_MAX }, (_, n) => `<i class="${n < p.nl ? 'co' : ''}"></i>`).join(''); H.querySelector('.nl small').textContent = `Sao ${p.sao % SAO_NL}/${SAO_NL}`; }
  const nb = H.querySelector('.nh'), nt = p.mode === 'boss' && !G.dau ? (p.nham ? 'Nhắm: boss' : 'Nhắm: đối thủ') : ''; nb.style.visibility = nt ? '' : 'hidden'; if (nt && nb.firstChild.textContent !== nt) nb.firstChild.textContent = nt;
  $$('.sk [data-s]', H).forEach((b, k) => { const d = !duoc(i, k) || G.dem > 0; if (b.disabled !== d) b.disabled = d; b.querySelector('u').style.height = p.hoi / HOI * 100 + '%'; });
}
const vO = i => { const o = half(i).querySelector('output'); if (o) o.innerHTML = `<span>${esc(nho[i].buf || '…')} <small>${esc(G.p[i].q?.unit || '')}</small></span>`; };
function go(i, x) { const q = G.p[i].q; if (!q || q.type !== 'fill') return; let s = nho[i].buf; if (x === 'ok') { if (/\d/.test(s)) traLoi(i, s); return; } if (x === '<') s = s.slice(0, -1); else if (x === '−') s = s[0] === '−' ? s.slice(1) : '−' + s; else if (s.length < 8 && !(x === ',' && (s.includes(',') || !/\d/.test(s)))) s += x; nho[i].buf = s; vO(i); }


let truoc = 0;
function khung(now) { requestAnimationFrame(khung); now /= 1000; const dt = Math.min(0.1, now - truoc); truoc = now; if (!G || $('game').hidden) return; if (!duAnh(dt)) { if ($('dem').dataset.d !== 'tai') { $('dem').dataset.d = 'tai'; $('dem').classList.add('dai'); $('dem').innerHTML = '<span>Đang tải hình...</span>'; } return; } if (!nenXong()) { ve(0, now); return; } if (!G.ngung && !G.het) buoc(dt); if (!G) return; hien(G.ngung ? 0 : dt, now); }
const LY = i => ({ sai: 'Sai 3 câu liền', vay: 'Tới sân đấu quá chậm, bị đánh hết máu', guc: 'Hết máu ở sân đấu' })[G.p[i].ly] || 'Hết máu';
function hien(dt, now) { ve(dt, now); nhac(); $$('.half').forEach((_, i) => veNua(i)); [0, 1].forEach(i => $('duong').querySelector('.m' + i).style.left = tien(G.p[i]) * 100 + '%'); const d = G.dem > 0 ? String(Math.min(3, Math.ceil(G.dem))) : G.t < 0.8 ? 'Chạy!' : G.chet ? 'Gục ngã rồi!' : G.loai >= 0 && G.t - G.tLoai < 3 && !G.het ? `${G.n[G.loai]} bị loại!` : dangVay() && G.t - G.tVay < 3.2 ? `${G.n[G.vay]} tới sân đấu trước!` : G.dau && !G.dau.xong && G.dau.t < 2.5 ? 'Đấu tay đôi!' : G.dau?.xong && G.dau.tx < 3 && !G.het ? `${G.n[doi(G.dau.thua)]} vào boss cuối!` : ''; if ($('dem').dataset.d !== d) { $('dem').dataset.d = d; $('dem').classList.toggle('dai', d.length > 6); $('dem').innerHTML = d ? `<span>${esc(d)}<small>${G.chet ? LY(0) : G.loai >= 0 ? `${LY(G.loai)}. ${esc(G.n[doi(G.loai)])} đánh tiếp một mình tới cúp` : dangVay() ? (G.vay ? 'Nhanh lên! Hết máu trước khi tới nơi là bị loại' : `Mỗi câu đúng đánh thẳng vào ${esc(G.n[1])}`) : G.dau ? (G.dau.xong ? '' : 'Ai gục trước thì mất lượt vào boss cuối') : THE[the].ten + ', ' + CANHV[canhG].ten.toLowerCase()}</small></span>` : ''; } }

function ket() {
  const w = G.thang; if (!G.chet) G.p[w].vui = 9; tinhHang(w); if (!w && !G.chet) congHat('thangTran'); const thuongHat = WEB && EM ? `<span class="hd">${HAT}<b>+${G.hat_ || 0} hạt đậu</b> ${G.hetHat ? 'Hôm nay săn quái đủ hạt rồi, làm bài trên trang lớp để kiếm thêm.' : 'Đem về vườn đổi đồ cho bạn Đậu.'} <a href="/#/vuon">Ra vườn đậu</a></span>` : ''; if (WEB && EM) VUON.dongBo(EM.id); if (!G.chet) { const [x, y] = nguc(w); for (let k = 0; k < 4; k++) PHEP.bui(26, x, y - 60, { k: 'sao', v0: 90, v1: 420, up: -160, g: 420, r0: 7, r1: 15, col: ['#ffd23f', '#ff7fa8', '#8fd2f5', '#c7f24b'], s0: 1, s1: 2, tre: 0.6 }); } if (!w) am.thang(); else am.no(); setTimeout(() => {
    if (!G || !G.het) return; $('tt').innerHTML = THUONG + thuongHat; $('et').textContent = G.chet ? 'Bạn gục rồi, chơi lại từ đầu nhé' : w ? `${G.n[1]} lấy cúp trước rồi` : 'Bạn ẵm cúp'; $('again').textContent = G.kieu === 'net' ? 'Sẵn sàng đua lại' : G.chet ? 'Chơi lại từ đầu' : 'Đua lại'; $('home2').textContent = G.kieu === 'net' ? 'Về phòng chờ' : 'Đổi nhân vật'; $('cd').textContent = ''; PHEP.xoa(); $('es').textContent = `${Math.floor(G.t / 60)} phút ${String(Math.round(G.t % 60)).padStart(2, '0')} giây. ${G.chet ? `${LY(0)}. Bạn đã hạ ${Object.keys(G.p[0].ha).length}/5 quái.` : G.p[1 - w].ly || G.loai >= 0 ? `${G.n[1 - w]}: ${LY(1 - w).toLowerCase()} nên bị loại, ${G.n[w] === 'Bạn' ? 'bạn' : G.n[w]} đi một mình tới cúp.` : `${G.n[w]} hạ ${G.n[1 - w]} ở sân đấu rồi thắng boss cuối.`} Vùng đất: ${THE[the].ten}.`;
    $('sum').innerHTML = [0, 1].map(i => { const p = G.p[i]; return `<div><b>${esc(G.n[i])}${G.de && laBot(i) ? '' : ', ' + (G.de ? esc(G.de.ten) : 'lớp ' + G.g[i] + (G.hk ? ', ôn thi ' + TEN_HK[G.hk] : ''))}</b><div class="dh">${danhHieu(i).map(x => `<span>${x}</span>`).join('')}</div><p><span>Trả lời đúng</span><span>${p.dung}/${p.dung + p.sai}</span></p><p><span>Skill đã tung</span><span>${p.ban}</span></p><p><span>Skill đỡ được</span><span>${p.dodo}</span></p><p><span>Quà hạ quái</span><span>${demQua(p.qua) || 'chưa có'}</span></p>${p.rec.map(([r, x], t) => r + x && !G.de ? `<p><span>${esc(CHU_DE[G.g[i]][t])}</span><span>${r}/${r + x}</span><i><u style="width:${r / (r + x) * 100}%;background:var(--p${i})"></u></i></p>` : '').join('')}</div>`; }).join('');
    xemLai(); guiBai(); $('end').hidden = false;
  }, 2300);
}
/* ---------- Xem lại bài: câu sai, toàn bộ đáp án, câu bạn kia sai ---------- */
const chuA = x => (x.opts?.length ? 'ABCD'[x.opts.indexOf(x.a)] + '. ' : '') + '';
const dongCau = (x, tt = '') => `<li>${tt}${toan(x.q)}${x.ok === 0 ? `<br><span class="tls">Đã trả lời: ${x.tl ? toan(x.tl) + ' ' + esc(x.u || '') : 'hết giờ, chưa trả lời'}</span>` : ''}<br><b>Đáp án: ${chuA(x)}${toan(x.a)} ${esc(x.u || '')}</b>${x.sol ? `<div class="lg_">Lời giải: ${toan(x.sol)}</div>` : ''}</li>`;
function saiKia() { // câu sai của bạn kia, dựng lại từ số thứ tự vì hai máy chung đề
  const L = NET.st && Array.isArray(NET.st.w) ? NET.st.w.slice(0, 80) : []; return L.filter(x => Array.isArray(x) && /^(thay|duong|tat|san|do[0-2])$/.test(x[0]) && (x[0] === 'thay') === !!G.de && Number.isInteger(x[1]) && x[1] > 0 && x[1] < 20000).map(([k, n, tl]) => { const c = layCau(k, n); return { q: c.q, a: c.a, u: c.unit, sol: c.sol, opts: c.opts, ok: 0, tl: String(tl ?? '').slice(0, 200) }; });
}
function xemLai(tab = 'sai') {
  const N = G.p[0].nk, sai = N.filter(x => !x.ok), net = G.kieu === 'net', kiaL = net ? saiKia() : [], tatCa = G.de ? G.de.cau.map((c, i) => { const L = N.filter(x => x.i === i); return { q: c.q, a: c.a, u: c.unit, sol: c.sol, opts: c.opts, tt: !L.length ? ['chua', 'Chưa làm tới'] : L.every(x => x.ok) ? ['dung', 'Làm đúng'] : L.some(x => x.ok) ? ['nua', 'Có lần sai'] : ['sai', 'Làm sai'] }; }) : N.map(x => ({ ...x, ok: undefined, tt: x.ok ? ['dung', 'Làm đúng'] : ['sai', 'Làm sai'] }));
  const T = [['sai', `Câu làm sai (${sai.length})`], ['het', `${G.de ? 'Đáp án của thầy cô' : 'Toàn bộ lời giải'} (${tatCa.length})`]].concat(net ? [['kia', `${G.n[1]} làm sai (${kiaL.length})`]] : []);
  $('tabs').innerHTML = T.map(([k, t]) => `<button data-v="${k}" aria-pressed="${k === tab}">${esc(t)}</button>`).join(''); $$('#tabs button').forEach(b => b.onclick = () => xemLai(b.dataset.v));
  $('rev').innerHTML = (tab === 'het' ? tatCa.map(x => dongCau(x, `<i class="tt ${x.tt[0]}">${x.tt[1]}</i>`)) : (tab === 'kia' ? kiaL : sai).map(x => dongCau(x))).join('') || '<li>Không sai câu nào.</li>';
}

/* ---------- Bài làm của học sinh: gửi về máy thầy cô, lưu trên máy đó ---------- */
let BL = []; try { BL = JSON.parse(localStorage.getItem('dautri-bl') || '[]').filter(x => x && x.id && Array.isArray(x.sai)); } catch { }
const chuanBai = x => { const s = (v, n) => String(v ?? '').slice(0, n), n = v => Math.max(0, Math.min(999, v | 0)); return { id: s(x?.id, 20), ten: s(x?.ten, 20) || 'Chưa đặt tên', de: s(x?.de, 60), kq: s(x?.kq, 40), dung: n(x?.dung), tong: n(x?.tong), giay: Math.max(0, Math.min(9999, x?.giay | 0)), luc: Number(x?.luc) || 0, sai: (Array.isArray(x?.sai) ? x.sai : []).slice(0, 100).map(c => ({ q: s(c?.q, 600), a: s(c?.a, 200), u: s(c?.u, 20), sol: s(c?.sol, 1500), tl: s(c?.tl, 200), opts: (Array.isArray(c?.opts) ? c.opts : []).slice(0, 4).map(o => s(o, 200)), ok: 0 })) }; };
const nhanBai = L => { const co = new Set(BL.map(x => x.id)), M = L.map(chuanBai).filter(x => x.id && !co.has(x.id) && co.add(x.id)); if (M.length) { BL = BL.concat(M).sort((a, b) => a.luc - b.luc).slice(-200); try { localStorage.setItem('dautri-bl', JSON.stringify(BL)); } catch { } } $('bai').hidden = quaMang && !laChu; $('bai').textContent = `Bài làm của học sinh (${BL.length})`; };
const kqBai = () => !G.het ? 'Bỏ dở' : G.thang ? (G.p[0].ly === 'sai' ? 'Bị loại vì sai 3 câu liền' : G.p[0].ly === 'vay' ? 'Bị loại vì tới quá chậm' : 'Thua') : 'Thắng';
let CHO_GUI = [], dangGui = false; try { CHO_GUI = JSON.parse(localStorage.getItem('dautri-gui') || '[]').filter(x => x && x.id); } catch { }
const luuGui = () => { try { localStorage.setItem('dautri-gui', JSON.stringify(CHO_GUI)); } catch { } };
async function guiTiep() { // bài chưa tới máy thầy cô thì giữ lại, có mạng gửi tiếp
  if (dangGui || !quaMang) return; dangGui = true; try { while (CHO_GUI.length) { const x = CHO_GUI[0], r = await fetch('bai-lam', { method: 'POST', body: JSON.stringify(x), signal: globalThis.AbortSignal?.timeout?.(10000) }); if (!r.ok && r.status !== 400 && r.status !== 413) break; CHO_GUI = CHO_GUI.filter(y => y !== x); luuGui(); } } catch { } dangGui = false;
}
setInterval(guiTiep, 5000);
function guiBai(kq = kqBai()) {
  const p = G.p[0]; if (!p.nk.length || G.daGui) return; G.daGui = 1; const x = chuanBai({ id: Math.random().toString(36).slice(2, 12), ten: O.n[0].trim(), de: G.de ? G.de.ten : (G.hk ? 'Ôn thi ' + TEN_HK[G.hk] : 'Đề có sẵn') + ' lớp ' + G.g[0], kq, dung: p.dung, tong: p.dung + p.sai, giay: G.t, luc: Date.now(), sai: p.nk.filter(c => !c.ok) });
  if (!quaMang) return nhanBai([x]); CHO_GUI = CHO_GUI.concat(x).slice(-30); luuGui(); guiTiep();
}
const layBai = async () => { if (!laChu) return; try { const r = await fetch('bai-lam'); if (r.ok) nhanBai(await r.json()); } catch { } };
const gio = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
function veBai() {
  const D = new Map(); for (const b of BL) for (const c of b.sai) { const e = D.get(c.q) || { c, n: 0, ai: new Set() }; e.n++; e.ai.add(b.ten); D.set(c.q, e); } const top = [...D.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  $('blt').innerHTML = !BL.length ? '<p>Chưa có bài nào. Học sinh chơi xong một trận thì bài làm hiện ở đây.</p>' : (top.length ? `<h3>Câu sai nhiều nhất</h3><ol class="ds">${top.map(e => `<li>${toan(e.c.q)}<br><b>Đáp án: ${chuA(e.c)}${toan(e.c.a)} ${esc(e.c.u)}</b><br><small>Sai ${e.n} lần: ${esc([...e.ai].join(', '))}</small></li>`).join('')}</ol>` : '') + '<h3>Từng bài</h3>' + BL.slice().reverse().map(b => `<details><summary><b>${esc(b.ten)}</b> · đúng ${b.dung}/${b.tong} · ${esc(b.kq)} · ${esc(b.de)} · ${gio(b.luc)}</summary><ul class="ds">${b.sai.map(c => dongCau(c)).join('') || '<li>Không sai câu nào.</li>'}</ul></details>`).join('');
  $('bltai').disabled = $('blxoa').disabled = !BL.length;
}
const thuong_ = s => s.replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '$1/$2').replace(/\^\{([^}]*)\}/g, '^$1').replace(/√\[([^\]]*)\]/g, '√($1)');
$('bai').onclick = async () => { await layBai(); veBai(); $('bl').hidden = false; }; $('blx').onclick = () => $('bl').hidden = true;
$('blxoa').onclick = async () => { if (!confirm('Xóa toàn bộ bài làm đã lưu? Nên lưu ra file trước.')) return; if (laChu) try { const r = await fetch('bai-lam', { method: 'POST', body: '{"xoa":1}' }); if (!r.ok) throw 0; } catch { alert('Chưa xóa được, máy chủ không trả lời.'); return; } BL = []; try { localStorage.removeItem('dautri-bl'); } catch { } nhanBai([]); veBai(); };
$('bltai').onclick = () => taiFile('bai-lam-hoc-sinh.txt', BL.map(b => `${b.ten} - đúng ${b.dung}/${b.tong} - ${b.kq} - ${b.de} - ${gio(b.luc)}\n` + (b.sai.map((c, i) => thuong_(`  ${i + 1}. ${c.q.replace(/\n/g, ' ')}\n     Học sinh trả lời: ${c.tl || 'hết giờ'}\n     Đáp án: ${chuA(c)}${c.a} ${c.u}${c.sol ? '\n     Lời giải: ' + c.sol : ''}`)).join('\n') || '  Không sai câu nào.')).join('\n\n'));
function veNha() { if (G) guiBai(); if (NET.room) NET.roi(); G = null; $('phong').hidden = true; $('game').hidden = $('end').hidden = $('dung').hidden = true; $('home').hidden = $('share').hidden = false; }
const ngung = v => { if (!G || G.het) return; G.ngung = v && G.kieu !== 'net'; $('dung').hidden = !v; $('dt').textContent = G.kieu === 'net' ? 'Trận vẫn đang chạy' : 'Tạm dừng'; };

/* ---------- Phòng 2 máy: mỗi máy tự tính phần của mình, gửi trạng thái và sự kiện cho máy kia ---------- */
const BAN = 7; // tăng số này mỗi khi đổi luật, đề hoặc gói tin: hai máy khác bản không ghép với nhau
const NET = { ns: null, room: null, ma: '', ghe: 0, rd: 0, go: '', goCu: null, r: '', out: [], n: 0, da: 0, st: null, xong: 0, luc: 0, mat: 0, t0: 0, thay: 0 };
const so_ = (v, a, b, d = 0) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, ten_ = v => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 10);
function phat(i, e) { if (!G || G.kieu !== 'net' || i) return; NET.out.push({ ...e, i: ++NET.n, r: NET.r }); if (NET.out.length > 9) NET.out.shift(); }
NET.ban = () => { // bạn ở máy kia
  if (!NET.room) return null; const L = NET.room.peers().filter(p => p.kind === 'viewer' && !p.sameTab && p.presence?.v === BAN); if (NET.ghe) return L.find(p => p.presence.ghe === 0) || null;
  return L.filter(p => p.presence.ghe === 1).sort((a, b) => so_(a.presence.t0, 0, 1e15) - so_(b.presence.t0, 0, 1e15) || (a.peer < b.peer ? -1 : 1))[0] || null;
};
NET.lech = () => !NET.ban() && !!NET.room?.peers().some(p => p.kind === 'viewer' && !p.sameTab && p.presence?.v && p.presence.v !== BAN) ? 'Hai máy đang mở hai bản game khác nhau. Tải lại trang (F5) ở cả hai máy rồi vào lại phòng.' : '';
NET.vao = async (ma, ghe) => {
  if (!NET.ns || NET.dangVao || NET.room) return; NET.dangVao = true; mo(); $('nn').textContent = 'Đang vào phòng...'; try { NET.room = await NET.ns.join('dautri-' + ma); NET.de = ghe ? null : deDung(); NET.deK = maDe(NET.de); if (NET.de) { const r = NET.room; try { await r.luuDe(NET.de); } catch { NET.room = null; r.leave().catch(() => { }); throw new Error('DE'); } } } catch (e) { NET.room = null; $('nn').textContent = e.message === 'PHONG_DAY' ? 'Phòng này đã đủ 2 bạn.' : e.message === 'DE' ? 'Chưa gửi được bộ đề lên phòng. Tắt rồi mở lại choi-2-may.bat và thử lại.' : 'Chưa vào được phòng. Đợi vài giây rồi thử lại.'; return; } finally { NET.dangVao = false; }
  Object.assign(NET, { ma, ghe, rd: 0, go: '', goCu: null, goTo: '', peer: '', uid: Math.random().toString(36).slice(2), r: '', out: [], st: null, t0: Date.now(), thay: performance.now(), coBan: false, xong: 0, stCuoi: null }); $('nn').textContent = ''; NET.gui(); NET.phong();
};
const maDe = d => d ? String(hat(JSON.stringify(d))) : '';
NET.taiDe = P => { // khách lấy bộ đề của chủ phòng
  const k = String(P.de?.k || ''); if (k === NET.deK || NET.taiLuc && performance.now() - NET.taiLuc < 1500) return; if (!k) { NET.de = null; NET.deK = ''; return; }
  NET.taiLuc = performance.now(); const r = NET.room; r.layDe?.().then(d => { d = chuanDe(d); if (d && NET.room === r && maDe(d) === k) { NET.de = d; NET.deK = k; NET.taiLuc = 0; } }).catch(() => { });
};
NET.lop = () => { const P = NET.ghe ? NET.ban()?.presence : null; return NET.ghe ? (P ? so_(P.g, 3, 9, 5) | 0 : 0) : O.g[0]; }; // lớp chung của phòng, do chủ phòng chọn
NET.hk = () => { const P = NET.ghe ? NET.ban()?.presence : null; return NET.ghe ? (P ? so_(P.hk, 0, 2) | 0 : 0) : O.hk; }; // học kì của phòng, cũng do chủ phòng chọn
NET.roi = () => { const r = NET.room; NET.room = null; NET.ma = ''; if (r) r.leave().catch(() => { }); };
NET.sanSang = v => { NET.rd = v ? 1 : 0; am.dem(); NET.gui(); NET.vePhong(); };
NET.phong = loi => { if (G) guiBai(); G = null; PHEP.xoa(); for (const k of ['home', 'share', 'game', 'end', 'dung']) $(k).hidden = true; $('phong').hidden = false; NET.loi = loi || ''; NET.sig = ''; NET.vePhong(); };
NET.gui = () => { // gửi trạng thái, khoảng 20 lần mỗi giây
  if (!NET.room) return; const x = { v: BAN, lg: NET.lop(), hk: NET.hk(), dk: NET.deK || '', de: !NET.ghe && NET.de ? { k: NET.deK, n: NET.de.cau.length, ten: NET.de.ten } : null, th: O.the, ghe: NET.ghe, t0: NET.t0, uid: NET.uid, to: NET.goTo, nm: ten_(O.n[0]), ch: O.ch[0], ao: O.ao, g: O.g[0], rd: NET.rd, go: NET.go, ev: NET.out, st: null };
  if (G && G.kieu === 'net') { const p = G.p[0]; x.st = { r: NET.r, hp: p.hp, hm: p.hpm, dc: p.dc, s: p.seg, d: Math.round(p.d), m: p.mode, h: p.mau, cb: p.combo, bs: p.best, x: p.max, k: p.trg, u: p.stun > 0 ? p.kieu : '', kh: p.khien, nh: p.nhanh > 0 ? 1 : 0, cm: p.cham > 0 ? 1 : 0, f: p.def || '', o: p.mo > 0 || p.q?.mo > 0 ? 1 : 0, c: p.chay ? 1 : 0, ha: Object.keys(p.ha).join(), a: p.an, sa: p.sao, n: p.nl, z: [p.dung, p.sai, p.ban, p.dodo], re: p.rec, w: p.nk.filter(x => !x.ok).slice(-80).map(x => [x.kenh, x.stt, x.tl.slice(0, 120)]), li: p.lien, ly: p.ly || '', tv: G.vay === 0 ? G.tVay : 0, xg: NET.xong }; NET.stCuoi = x.st; } else if (NET.xong) x.st = NET.stCuoi; // đã về phòng chờ vẫn báo kết quả, phòng khi bạn kia lỡ mất tin
  NET.room.presence(x).catch(() => { });
};
NET.nhip = () => {
  if (!NET.room) return; NET.gui(); const b = NET.ban(), P = b && b.presence, now = performance.now(); if (b) { NET.thay = now; NET.coBan = true; }
  if (b && NET.peer && NET.peer !== b.peer) {
    Object.assign(NET, { peer: b.peer, rd: 0, go: '', goCu: null, goTo: '', out: [], st: null });
    NET.phong('Bạn kia đã kết nối lại. Cả hai bấm sẵn sàng để bắt đầu trận mới.'); NET.gui(); return;
  }
  if (b) NET.peer = b.peer;
  if (NET.ghe && P) { const L = NET.room.peers().filter(p => p.kind === 'viewer' && !p.sameTab && p.presence?.v === BAN && p.presence.ghe === 1); if (!G && L.some(p => so_(p.presence.t0, 0, 1e15) < NET.t0 - 1500)) NET.du ??= now; else NET.du = null; if (NET.du && now - NET.du > 9000) { NET.du = null; NET.roi(); veNha(); $('nn').textContent = 'Phòng này đã đủ 2 bạn.'; return; } }
  if (NET.ghe && !b && !NET.coBan && now - NET.thay > 8000) { const l = NET.lech(); NET.roi(); veNha(); $('nn').textContent = l || 'Không thấy phòng này. Kiểm tra lại mã.'; return; }
  if (P && !NET.ghe && NET.de && String(P.dk || '') !== NET.deK && now - (NET.guiLuc || 0) > 3000) { NET.guiLuc = now; NET.room.luuDe(NET.de).catch(() => { }); } // máy chủ lỡ mất đề thì gửi lại
  const cho_ = !G || G.het; if (NET.ghe && P) { if (cho_) NET.taiDe(P); const l = NET.lop(), h = NET.hk(), m = l + '.' + h; if (cho_ && NET.rd && NET.lopCu && m !== NET.lopCu) { NET.rd = 0; NET.loi = `Chủ phòng đổi sang lớp ${l}${h ? ', ' + TEN_HK[h] : ''}. Bấm sẵn sàng lại nhé.`; } NET.lopCu = m; } // chủ phòng phát lệnh chạy khi cả hai sẵn sàng
  if (P && !NET.ghe && cho_ && NET.rd && P.rd === 1 && P.lg === O.g[0] && P.hk === O.hk && String(P.dk || '') === (NET.deK || '')) { NET.goTo = P.uid; NET.go = Math.random().toString(36).slice(2, 9).padEnd(7, '0'); NET.chay(P, NET.go); return; }
  if (P && NET.ghe) { const g = String(P.go || ''); if (NET.goCu === null) NET.goCu = ''; if (g && g !== NET.goCu && NET.rd && P.to === NET.uid) { NET.goCu = g; NET.chay(P, g); return; } }
  if (G && G.kieu === 'net') {
    if (!P || P.st && P.st.r === NET.r) NET.lac = 0; else if (!G.het && now - (NET.lac ||= now) > 4000) { NET.lac = 0; NET.rd = 0; NET.phong('Bạn kia đã về phòng chờ vì rớt mạng. Cả hai bấm sẵn sàng để đua lại.'); return; } // máy kia còn trong phòng nhưng không còn ở trận này
    if (P) { if (P.st && P.st.r === NET.r) NET.nhanSt(P.st); if (Array.isArray(P.ev)) for (const e of P.ev) if (e && e.r === NET.r && e.i > NET.da) { NET.da = e.i; NET.nhanEv(e); if (!G) return; } }
    if (!G.het && now - NET.thay > 6000) { NET.rd = 0; NET.phong('Bạn kia bị rớt mạng. Đợi bạn ấy vào lại phòng này rồi bấm sẵn sàng.'); return; }
    if (G.het) $('cd').textContent = NET.rd ? 'Đang đợi bạn kia bấm sẵn sàng...' : P && P.rd === 1 ? `${G.n[1]} đã sẵn sàng đua lại` : '';
    if (G.het) $('again').textContent = NET.rd ? 'Chờ chút, để đã' : 'Sẵn sàng đua lại';
  } else NET.vePhong();
};
NET.chay = (P, r) => { Object.assign(NET, { stCuoi: null, lac: 0, r, rd: 0, out: [], da: 0, xong: 0, luc: 0, st: null }); if (Array.isArray(P.ev)) for (const e of P.ev) if (e && e.r !== r && e.i > NET.da) NET.da = so_(e.i, 0, 1e9); $('phong').hidden = $('end').hidden = true; moi({ ch: so_(P.ch, 0, NV.length - 1) | 0, lop: NET.ghe ? so_(P.g, 3, 9, 5) | 0 : O.g[0], hk: NET.ghe ? so_(P.hk, 0, 2) | 0 : O.hk, hat: r, de: NET.de || null, n: ten_(P.nm) || 'Bạn kia', ln: NET.ghe, ao: so_(P.ao, 0, 2) | 0, ...(() => { const h = [...r].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 99991, 0), c = so_(NET.ghe ? P.th : O.the, -1, THE.length - 1, -1) | 0; return { canh: h, the: c >= 0 ? c : h % THE.length }; })() }); NET.gui(); };
NET.nhanSt = t => {
  const p = G.p[1]; NET.st = t; if (!KHUNG[t.s]) return; p.lien = so_(t.li, 0, SAI_MAX); p.ly = ['sai', 'vay', 'guc'].includes(t.ly) ? t.ly : p.ly;
  if (t.m === 'chet' && !G.dau) { if (G.loai < 0) biLoai(1); else if (G.loai === 0 && !NET.ghe) { G.loai = -1; const m = G.p[0]; Object.assign(m, { mode: 'run', hp: m.hpm, cho: 1, lien: 0, ly: '', cuoi: null }); biLoai(1); } } // cùng bị loại một lúc thì chủ phòng được đi tiếp
  if (t.m === 'dau' && !G.dau && G.loai < 0 && p.mode !== 'dau') { const tv = so_(t.tv, 0, 1e5); vaoDau(1); if (G.dau && tv && (tv < G.tVay || tv === G.tVay && NET.ghe)) { const m = G.p[0]; m.hp = Math.max(1, Math.min(HP, Math.max(1, m.hpToi) + HOI_DEN) - (HP - m.hp)); G.vay = G.dau.truoc = 1; } }
  if (t.m === 'chet' && G.dau && (!G.dau.xong || G.dau.thua === 0 && !NET.ghe && G.p[0].mode === 'chet')) ketDau(1); if (G.dau && !G.dau.xong && t.m !== 'dau' && t.m !== 'chet' || G.dau?.xong && G.dau.thua === 0 && t.m === 'dau') return; const d = so_(t.d, 0, DOAN[t.s].len); if (p.seg !== t.s || Math.abs(p.d - d) > 90) { p.seg = t.s; p.d = d; } p.dt = d; p.mode = ['boss', 'run', 'xong', 'dau', 'chet'].includes(t.m) ? t.m : 'run'; p.mau = so_(t.h, 0, 40); p.max = so_(t.x, 1, 40, 4); p.trg = so_(t.k, 0, 9); p.hpm = so_(t.hm, HP, HP * 2, HP); p.dc = so_(t.dc, 0, 999); p.hp = so_(t.hp, 0, p.hpm, HP); p.combo = so_(t.cb, 0, 999); p.best = so_(t.bs, 0, 999); p.kieu = String(t.u); p.stun = t.u ? 1 : 0; p.khien = t.kh ? 1 : 0; p.nhanh = t.nh ? 1 : 0; p.cham = t.cm ? 1 : 0; p.mo = t.o ? 1 : 0; p.def = SKILL[t.f] ? t.f : null; p.chay = !!t.c;
  p.ha = Object.fromEntries(String(t.ha).split(',').filter(k => KHUNG[k]).map(k => [k, 1])); p.an = t.a && typeof t.a === 'object' ? Object.fromEntries(Object.entries(t.a).filter(([k, v]) => KHUNG[k] && Array.isArray(v))) : {}; p.sao = so_(t.sa, 0, 99); p.nl = so_(t.n, 0, 5); if (Array.isArray(t.z)) [p.dung, p.sai, p.ban, p.dodo] = t.z.map(v => so_(v, 0, 999)); if (Array.isArray(t.re) && t.re.length === CHU_DE[G.g[1]].length) p.rec = t.re.map(x => [so_(x?.[0], 0, 999), so_(x?.[1], 0, 999)]);
};
NET.nhanEv = e => {
  if (conMinh(0) && 'hslx'.includes(e.k)) return; // đòn đến muộn của người đã bị loại
  const cs = PHEP.KEYS.includes(e.c), sk = SKILL[e.s];
  if (e.k === 'd' && KHUNG[e.e] && cs) { hinhDanh(1, e.e, e.c, so_(e.g, 0, 9), so_(e.m, 0.5, 2, 1), String(e.n || '').slice(0, 24), e.h ? 1 : 0); if (e.h) { G.p[1].cho = 1.5; G.p[1].vui = 2.2; } if (SKILL[e.c]?.gia > 1) catCanh(1, e.c); }
  if (e.k === 'r' && KHUNG[e.e] && Object.hasOwn(QUA, e.q)) hinhRuong(1, e.e, e.q);
  if (e.k === 'n' && CAUNOI[e.n]) { G.p[1].noi = { k: e.n | 0, t: 2.6 }; note_(`${G.n[1]}: ${CAUNOI[e.n | 0]}`); }
  if (e.k === 'b' && KHUNG[e.e]) hinhBossDanh(1, e.e, e.h ? 1 : 0);
  if (e.k === 'h' && cs && !G.het) nhanDon(0, so_(e.g, 0, 600), e.c, so_(e.m, 0.5, 2, 1));
  if (e.k === 'l') { hoiMau(0, so_(e.g, 0, 100)); G.p[0].nl = Math.min(NL_MAX, G.p[0].nl + (so_(e.n, 0, 2) | 0)); }
  if (e.k === 'x' && Number.isFinite(e.hp) && ['dau', 'run', 'boss'].includes(G.p[0].mode) && G.p[0].hp > 0) G.p[0].hp = so_(e.hp, 1, G.p[0].hpm);
  if (e.k === 'o') { PHEP.doDon(...nguc(1)); bao(1, 'Đỡ được!', '#c7f24b'); note_('Bị đỡ mất rồi!'); }
  if (e.k === 'i' && sk) { hinhDinh(1, e.s); note_(`${G.n[1]} dính ${sk.ten}!`); }
  if (e.k === 'm' && sk) { nho[1].cast = 1; PHEP.tung(e.s, () => tayNv(1), () => nguc(1), 1, null, true); }
  if (e.k === 's' && sk && !G.het && G.p[0].mode !== 'xong' && G.p[0].mode !== 'chet') { nho[1].cast = 1; if (sk.gia > 1) catCanh(1, e.s); bay.push({ tu: 1, s: e.s, t: 0 }); }
  if (e.k === 'x' && e.x && !G.dau && G.p[0].mode !== 'dau' && G.loai < 0 && KHUNG[e.x.seg] && G.p[0].mode !== 'xong') { const x = e.x; nhanCho(0, { seg: x.seg, d: so_(x.d, 0, DOAN[x.seg].len), mode: x.mode === 'boss' ? 'boss' : 'run', ha: Object.fromEntries(Object.keys(x.ha || {}).filter(k => KHUNG[k]).map(k => [k, 1])), mau: so_(x.mau, 0, 40, 4), max: so_(x.max, 1, 40, 4), trg: so_(x.trg, 0, 9) }); PHEP.tung('doi', () => nguc(0), () => nguc(0), 1); }
};
const note_ = t => { const n = nho[0]; so(...(([x, y]) => [x, y - 62])(cho(0)), t, '#c7f24b', 1.2); };
function buocKia(dt) { const p = G.p[1]; for (const k of ['dau', 'vui', 'cho']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); if (p.dt === undefined) return; if (p.chay) p.dt = Math.min(DOAN[p.seg].len, p.dt + TOC * (p.nhanh ? 2 : 1) * (p.cham ? 0.5 : 1) * dt); p.d += (p.dt - p.d) * Math.min(1, dt * 7); }
function xetThang() { // ai chạm cúp trước, tính theo đồng hồ của trận
  if (G.het) return; const a = NET.xong, b = NET.st ? so_(NET.st.xg, 0, 1e5) : 0; let w = -1; if (a && b) w = a < b || a === b && !NET.ghe ? 0 : 1; else if (a && performance.now() - NET.luc > 1300) w = 0; else if (b && (G.p[0].mode === 'chet' || G.t > b + 0.15)) w = 1; if (w < 0) return; G.het = 1; G.thang = w; ket();
}
NET.vePhong = () => {
  if ($('phong').hidden) return; const b = NET.ban(), P = b && b.presence, lop = NET.lop() || O.g[0], hk = NET.hk(), D = NET.de, dangTai = NET.ghe && P?.de && String(P.de.k) !== NET.deK, x = [NET.deK, dangTai, NET.ma, NET.rd, O.ch[0], lop, hk, O.n[0], O.ao, P && [P.ch, P.ao, P.g, P.nm, P.rd], NET.loi, NET.lech()].join('|'); if (x === NET.sig) return; NET.sig = x; $('ma').textContent = NET.ma;
  const the = (ten, ch, g, rd, i, ao) => `<div class="the t${i}" style="--k:${NV[ch].mau}">${heroSvg(ch, rd ? 'joy' : 'idle', ao)}<b>${esc(ten)}</b><span>${NV[ch].ten}${D || dangTai ? '' : ', lớp ' + g}</span><span>Đường ${(i ? 1 - NET.ghe : NET.ghe) ? 'dưới' : 'trên'}</span><em>${rd ? 'Sẵn sàng' : 'Chưa sẵn sàng'}</em></div>`;
  $('haiban').innerHTML = the(ten_(O.n[0]) || 'Bạn', O.ch[0], lop, NET.rd, 0, O.ao) + (P ? the(ten_(P.nm) || 'Bạn kia', so_(P.ch, 0, NV.length - 1) | 0, lop, P.rd === 1, 1, so_(P.ao, 0, 2) | 0) : '<div class="the trong"><b>Đang đợi bạn kia</b><span>Ở máy kia, chọn 2 máy tính, gõ mã phòng rồi bấm Vào phòng</span></div>');
  $('pl').textContent = dangTai ? 'Đang nhận bộ đề từ máy chủ phòng...' : D ? `Bộ đề: ${D.ten}, ${D.cau.length} câu. Hai bạn làm cùng một đề.` : NET.ghe ? `Cả hai làm chung đề ${hk ? 'ôn thi ' + TEN_HK[hk] + ' ' : ''}lớp ${lop}, do chủ phòng chọn.` : `Chọn lớp cho cả hai, hai bạn làm chung đề${hk ? ' ôn thi ' + TEN_HK[hk] : ''}:`; $('pg').hidden = !!NET.ghe || !!D; $$('#pg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === lop));
  $('pn').textContent = NET.lech() || NET.loi || (P ? 'Cả hai bấm sẵn sàng là chạy.' : ''); $('ss').textContent = NET.rd ? 'Chờ chút, để đã' : 'Sẵn sàng'; $$('#pnv button').forEach((n, k) => n.setAttribute('aria-pressed', k === O.ch[0]));
};
setInterval(NET.nhip, 50);

/* ---------- Hạng và áo: lưu trên máy của người chơi ---------- */
const HANG = [['Tập Sự', 0, '#b9b3c9'], ['Đồng', 60, '#d08a4e'], ['Bạc', 150, '#c3d2e6'], ['Vàng', 300, '#ffcf33'], ['Kim Cương', 550, '#6fe0ff'], ['Cao Thủ', 900, '#ff6a9a']], hang = c0 => HANG.filter(h => c0 >= h[1]).pop();
let THUONG = '';
function tinhHang(w) {
  const cu = hang(O.cup), them = (w ? (O.cup > 30 ? -6 : G.chet ? 0 : 4) : 30 + (G.kieu === 'net' ? 10 : G.bot * 8)) + (G.p[0].qua.includes('cup') ? CUP_QUA : 0), aoCu = AO.filter(a => O.cup >= a.can).length; O.cup = Math.max(0, O.cup + them); luu(); const moi_ = hang(O.cup), aoM = AO.filter(a => O.cup >= a.can);
  THUONG = `<b>${them > 0 ? '+' : ''}${them} cúp</b> Hạng ${moi_[0]}, ${O.cup} cúp.${moi_[1] > cu[1] ? ` <b>Lên hạng ${moi_[0]}!</b>` : ''}${aoM.length > aoCu ? ` <b>Mở khóa giáp ${aoM[aoM.length - 1].ten}!</b>` : ''}`; form();
}
function danhHieu(i) { const p = G.p[i], o = G.p[1 - i], n = p.dung + p.sai, R = []; if (n > 4 && p.dung / n >= 0.9) R.push('Tay thần toán'); if (p.best >= 5) R.push(`Combo ${p.best}`); if (p.dodo >= 3 && p.dodo > o.dodo) R.push('Vua đỡ đòn'); if (p.ban >= 6 && p.ban > o.ban) R.push('Trùm tung chiêu'); if (p.sao >= 15) R.push('Săn sao'); if (G.dau?.xong && G.dau.thua !== i) R.push('Vua sân đấu'); if (!R.length) R.push('Chiến binh gan dạ'); return R; }

/* ---------- Bộ đề của thầy cô: lưu trên máy này ---------- */
let DT = { txt: '', tron: 0, giay: 30 }, DE = null; try { DT = { ...DT, ...JSON.parse(localStorage.getItem('dautri-de') || '{}') }; } catch { }
const docDT = () => { const R = docDe(DT.txt); DE = chuanDe({ ...R, tron: DT.tron, giay: DT.giay }); return R; }; docDT();
let DL = null, dlK = '', laChu = false; // DL: đề thầy cô giao qua máy chủ, laChu: đây là máy đang mở máy chủ
const WEB = !!globalThis.DAU_TRI_WEB, deDung = () => O.nguon === 'thay' ? WEB ? DL : DL || DE : null, quaMang = !WEB && location.protocol.startsWith('http'); // WEB: bản đặt trên trang lớp, chỉ đua với bot, không có máy chủ game
const giaoDe = () => { if (laChu) fetch('de-lop', { method: 'POST', body: JSON.stringify(deDung()) }).catch(() => { }); };
/* Trên trang lớp: đề thầy cô đăng ở Góc giáo viên, học sinh chọn trong danh sách. Đường dẫn có ?de=mã thì mở sẵn đề đó */
let DS = [], loiDe = ''; const nguonLuu = O.nguon, deMuon = WEB ? new URLSearchParams(location.search).get('de') : null;
let choDe = WEB && !!(deMuon || nguonLuu === 'thay'); // đang đợi đề của thầy cô thì chưa cho vào đua, kẻo chơi nhầm đề có sẵn
const docDS = j => (Array.isArray(j?.ds) ? j.ds : []).map(x => ({ id: String(x?.id ?? ''), luc: String(x?.luc ?? ''), lop: so_(x?.lop, 3, 9, 5) | 0, de: chuanDe(x?.de) })).filter(x => x.id && x.de);
const deMay = () => DE ? [{ id: 'may', lop: DT.lop || O.g[0], de: DE }] : [], cacDe = () => [...DS, ...deMay()]; // 'may': đề tải lên từ máy này, chỉ máy này chơi
const veDeWeb = () => { $('dsde').innerHTML = cacDe().map(x => `<option value="${esc(x.id)}">${x.id === 'may' ? 'Trên máy này' : 'Lớp ' + x.lop}: ${esc(x.de.ten)} (${x.de.cau.length} câu)</option>`).join(''); };
function chonDeWeb(id) { const L = cacDe(), x = L.find(y => y.id === id) || L[0]; if (!x) return; DL = x.de; O.deWeb = x.id; O.g[0] = x.lop; $('dsde').value = x.id; }
async function taiDeWeb() {
  const muon = deMuon; let hut_ = false; try { const r = await fetch('/api/de', { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw 0; const j = await r.json(); DS = docDS(j); } catch { hut_ = true; }
  choDe = false; const co = id => cacDe().some(x => x.id === id); if (muon && !co(muon)) loiDe = hut_ ? 'Chưa mở được đề của thầy cô. Tải lại trang để thử lại, hoặc chơi câu có sẵn.' : 'Đề này không còn nữa hoặc thầy cô chưa mở cho chơi. Hỏi lại thầy cô, hoặc chơi câu có sẵn.';
  veDeWeb(); $('dsde').onchange = () => { chonDeWeb($('dsde').value); form(); };
  if (muon && co(muon)) { O.nguon = 'thay'; O.deWeb = muon; } else if (!muon && nguonLuu === 'thay' && co(O.deWeb)) O.nguon = 'thay'; if (O.nguon === 'thay') chonDeWeb(O.deWeb); form();
}
let hut = 0; async function hoiDe() { // máy học sinh tự nhận đề khi đang ở màn chính
  if (!quaMang || $('home').hidden) return; let r; try { const x = await fetch('de-lop'); if (!x.ok) return; r = await x.json(); hut = 0; } catch { if (++hut === 2) $('mc').textContent = 'Mất kết nối với máy chủ game. Mở lại choi-2-may.bat trên máy thầy cô.'; return; }
  const dau = !laChu && r.chu; laChu = r.chu; if (laChu) { layBai(); $('mc').textContent = 'Máy này đang mở máy chủ: đề bạn chọn được giao cho mọi máy chung wifi.'; if (dau && O.nguon === 'thay') giaoDe(); else if (O.nguon === 'thay' && !r.de) giaoDe(); return; }
  $('mc').textContent = ''; const d = chuanDe(r.de), k = d ? maDe(d) : ''; if (k === dlK) return; dlK = k; DL = d; if (d) O.nguon = 'thay'; form();
}
setInterval(hoiDe, 4000);
const bao_ = (x, loi) => { $('sdb').textContent = x; $('sdb').className = loi ? 'loi' : ''; $('sdb2').textContent = loi ? x : ''; }; // lỗi hiện thêm một dòng cạnh nút bấm, khỏi phải kéo lên
let dangDang = false; // đang gửi đề lên trang lớp
let KHO_DE = []; try { KHO_DE = JSON.parse(localStorage.getItem('dautri-ds') || '[]').filter(x => x && typeof x.txt === 'string'); } catch { }
const luuKho = () => { try { localStorage.setItem('dautri-ds', JSON.stringify(KHO_DE)); return true; } catch { return false; } };
const veKho = ten => { $('sdk').innerHTML = '<option value="">Đề đã lưu trên máy này (' + KHO_DE.length + ')</option>' + KHO_DE.map((x, i) => `<option value="${i}" ${x.ten === ten ? 'selected' : ''}>${esc(x.ten)}</option>`).join(''); $('sdxoa').disabled = $('sdk').value === ''; };
function xemDe() { // xem thử ngay khi gõ
  const R = docDe($('sdt').value); $('sdn').innerHTML = !$('sdt').value.trim() ? '' : `<b>${R.cau.length} câu dùng được${R.loi.length ? `, ${R.loi.length} chỗ cần sửa` : ''}.</b> ${R.cau.length && R.cau.length < 20 ? 'Một trận thường dùng khoảng 15 đến 25 câu, hết đề thì game quay lại từ đầu.' : ''}`;
  $('sdl').innerHTML = R.loi.map(x => `<li class="sai">${esc(x)}</li>`).join('') + R.nhac.map(x => `<li class="sai nhac">${esc(x)}</li>`).join('') + R.cau.map(c => `<li>${toan(c.q)}<br>${c.type === 'fill' ? `Tự điền: <b>${esc(c.a)} ${esc(c.unit)}</b>` : c.opts.map((o, k) => o === c.a ? `<b>✓ ${'ABCD'[k]}. ${toan(o)}</b>` : `${'ABCD'[k]}. ${toan(o)}`).join(' &nbsp; ')}${c.sol ? `<br><small>${toan(c.sol)}</small>` : ''}</li>`).join(''); $('sdluu').disabled = $('sdang').disabled = !R.cau.length || dangDang; return R;
}
const moSoan = () => { $('sdt').value = DT.txt; $('sdlop').value = DT.txt && DT.lop || ''; $('sdlop').className = ''; $('dn').hidden = true; $('sdct').open = !WEB && !!DT.txt; $('sdg').value = DT.giay; $('sdtr').checked = !!DT.tron; bao_(''); veKho(docDe(DT.txt).ten); xemDe(); $('soan').hidden = false; };
$('sdk').onchange = () => { const x = KHO_DE[$('sdk').value]; $('sdxoa').disabled = !x; if (!x) return; $('sdt').value = x.txt; $('sdlop').value = x.lop || ''; $('sdg').value = x.giay; $('sdtr').checked = !!x.tron; bao_(`Đã mở đề "${x.ten}".`); xemDe(); };
$('sdxoa').onclick = () => { const x = KHO_DE[$('sdk').value]; if (!x || !confirm(`Xóa đề "${x.ten}" khỏi danh sách đã lưu?`)) return; KHO_DE = KHO_DE.filter(y => y !== x); luuKho(); veKho(); bao_(`Đã xóa đề "${x.ten}" khỏi danh sách.`); };
$('sdmoi').onclick = () => { $('sdt').value = 'Tên: \n\nCâu 1: '; veKho(); xemDe(); $('sdt').focus(); };
$('sdt').oninput = xemDe; $('sdmau').onclick = () => { $('sdt').value = ($('sdt').value.trim() ? $('sdt').value.trimEnd() + '\n\n' : '') + DE_MAU; xemDe(); }; $('sdx').onclick = () => $('soan').hidden = true; $('moso').onclick = moSoan;
async function docTep(f) { // tệp Word hoặc .txt -> chữ trong ô soạn, rồi xem trước ngay
  if (!f) return; if (f.size > 1e7) return bao_('File quá lớn (trên 10 MB). Bỏ bớt hình trong file rồi thử lại.', 1); let t; const b = new Uint8Array(await f.arrayBuffer());
  try {
    if (/\.docx$/i.test(f.name)) t = await DOCX.docxToText(b.buffer); else if (/\.doc$/i.test(f.name)) throw Error('File .doc là kiểu Word cũ. Mở bằng Word, chọn Lưu thành .docx rồi tải lại.');
    else if (!/\.(txt|text)$/i.test(f.name) && !f.type.startsWith('text/')) throw Error('Chỉ đọc được file Word (.docx) hoặc .txt. Đề ở file PDF thì chép chữ rồi dán vào phần gõ tay bên dưới.');
    else t = new TextDecoder(b[0] === 255 && b[1] === 254 ? 'utf-16le' : b[0] === 254 && b[1] === 255 ? 'utf-16be' : 'utf-8').decode(b);
  } catch (e) { return bao_(e instanceof Error && /[À-ỹ]/.test(e.message) ? e.message : 'Không đọc được file này. Mở bằng Word, lưu lại thành .docx rồi thử lại.', 1); }
  if (t.includes('\ufffd')) return bao_('File bị lỗi chữ. Mở bằng Notepad rồi lưu lại, chọn bảng mã UTF-8.', 1);
  $('sdt').value = /^\s*tên(?: đề| bộ đề)?\s*:/i.test(t.normalize('NFC')) ? t : `Tên: ${f.name.replace(/\.[^.]+$/, '')}\n\n${t}`; veKho(); const R = xemDe(); if (R.loi.length || !R.cau.length) $('sdct').open = true;
  bao_(R.cau.length ? `Đã đọc ${f.name}: ${R.cau.length} câu dùng được${R.loi.length ? `, ${R.loi.length} chỗ cần sửa` : ''}. Hình vẽ trong file không lấy được, xem lại bên dưới nhé.` : `Đọc được ${f.name} nhưng chưa thấy câu nào dùng được. Xem chỗ cần sửa bên dưới.`, !R.cau.length);
}
$('sdf').onchange = async () => { const f = $('sdf').files[0]; await docTep(f); $('sdf').value = ''; };
for (const k of ['dragover', 'dragleave', 'drop']) $('soan').addEventListener(k, e => { e.preventDefault(); $('tha').classList.toggle('vao', k === 'dragover'); if (k === 'drop') docTep(e.dataTransfer.files[0]); });
/* Đăng đề cho cả lớp: chỉ trên trang lớp, máy chủ bắt buộc đăng nhập giáo viên */
if (WEB) { $('sdang').hidden = $('lopde').hidden = false; $('sdlop').insertAdjacentHTML('beforeend', [3, 4, 5, 6, 7, 8, 9].map(g => `<option value="${g}">Lớp ${g}</option>`).join('')); $('sdlop').onchange = () => $('sdlop').className = ''; }
let nhoMay = false; // giáo viên đăng nhập nhờ trên máy học sinh: đăng đề xong thì tự đăng xuất phần giáo viên
async function dangDe() {
  const lop = +$('sdlop').value, R = xemDe(); if (!R.cau.length || dangDang) return; if (!lop) { $('sdlop').className = 'thieu'; $('sdlop').focus(); return bao_('Hãy chọn đề này dành cho lớp mấy rồi bấm Đăng lại.', 1); }
  if (R.loi.length && !confirm(`Còn ${R.loi.length} chỗ lỗi, các câu đó sẽ bị bỏ. Vẫn đăng ${R.cau.length} câu còn lại?`)) return;
  const ten = R.ten || 'Bộ đề của thầy cô', cu = DS.find(x => x.lop === lop && x.de.ten === ten), thay = cu && confirm(`Lớp ${lop} đã có đề "${ten}". Bấm OK để thay đề cũ, bấm Hủy để đăng thành đề thứ hai.`);
  dangDang = true; xemDe(); bao_('Đang đăng đề...'); try {
    const r = await fetch('/api/de', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lam: 'luu', ...(thay ? { id: cu.id, goc: cu.luc } : {}), lop, giay: +$('sdg').value || 30, tron: $('sdtr').checked, txt: $('sdt').value }) }), j = await r.json().catch(() => null);
    if (r.status === 401) { $('dn').hidden = false; bao_('Đăng nhập giáo viên ở bên dưới để đăng đề.'); $('dn').scrollIntoView({ block: 'center' }); $('dn').elements.username.focus(); return; }
    if (!r.ok) { if (r.status === 409 || r.status === 404) fetch('/api/de').then(x => x.json()).then(x => { DS = docDS(x); veDeWeb(); form(); }).catch(() => { }); throw Error(j?.error || 'Máy chủ chưa trả lời được. Hãy thử lại.'); }
    DS = docDS(j); $('dn').hidden = true; loiDe = ''; O.nguon = 'thay'; veDeWeb(); chonDeWeb(j.id); form();
    const u = `${location.origin}/dau-tri?de=${j.id}`; bao_(''); $('sdb').innerHTML = `Đã đăng ${R.cau.length} câu cho lớp ${lop}. Học sinh bấm Đề của thầy cô là thấy. Gửi thẳng đề này cho học sinh: <a href="${esc(u)}">${esc(u)}</a><br>Đề đăng ở đây để luyện tập, có kèm đáp án. Muốn kiểm tra lấy điểm thì đăng trong <a href="/giao-vien#/giao-vien/de">Góc giáo viên</a>.`; $('sdb').scrollIntoView({ block: 'center' });
  } catch (e) { bao_(e instanceof TypeError ? 'Mất kết nối mạng. Đề vẫn còn trong khung này, thử lại sau nhé.' : e.message, 1); $('sdb').scrollIntoView({ block: 'center' }); } finally { dangDang = false; xemDe(); if (nhoMay) { nhoMay = false; fetch('/api/teacher?action=logout', { method: 'POST', redirect: 'manual' }).catch(() => { }); } }
}
$('sdang').onclick = dangDe;
// Trên trang lớp: đăng xuất hoặc bị khóa ở tab khác thì tab này cũng phải đăng nhập lại
const conVao = async quayLai => { if (WEB) try { const r = await fetch('/api/hoc-sinh?action=toi', { cache: 'no-store' }); if (!r.ok) return; const x = await r.json(); if (x.vao === false) location.reload(); else if (globalThis.VUON) nhanEm(x, quayLai === true); } catch { } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) conVao(true); }); addEventListener('online', () => conVao());
$('dn').onsubmit = async e => {
  e.preventDefault(); const F = $('dn'), n = F.querySelector('button'); if (n.disabled) return; n.disabled = true; bao_('Đang đăng nhập...'); let ok = false;
  try { const r = await fetch('/api/teacher', { method: 'POST', body: new URLSearchParams(new FormData(F)), redirect: 'manual' }); ok = r.type === 'opaqueredirect' && (await fetch('/api/teacher?action=session', { cache: 'no-store' })).ok; if (!ok) bao_(r.status === 429 ? 'Thử sai quá nhiều lần. Đợi 15 phút rồi đăng nhập lại.' : r.status === 401 ? 'Tài khoản hoặc mật khẩu chưa đúng.' : 'Chưa đăng nhập được. Hãy thử lại.', 1); } catch { bao_('Mất kết nối mạng. Hãy thử lại.', 1); }
  F.elements.password.value = ''; n.disabled = false; if (ok) { F.hidden = true; nhoMay = true; dangDe(); }
};
function taiFile(ten, txt) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt.replace(/\r?\n/g, '\r\n')], { type: 'text/plain' })); a.download = ten.replace(/[\\/:*?"<>|]/g, '-'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$('sdtai').onclick = () => taiFile((docDe($('sdt').value).ten || 'bo-de') + '.txt', $('sdt').value);
$('sdluu').onclick = () => { DT = { txt: $('sdt').value, tron: $('sdtr').checked ? 1 : 0, giay: +$('sdg').value || 30, lop: +$('sdlop').value || 0 }; docDT(); if (DE) DT.giay = DE.giay; let ok = true; try { localStorage.setItem('dautri-de', JSON.stringify(DT)); } catch { ok = false; } O.nguon = 'thay'; if (DE) { const x = { ten: DE.ten, ...DT }, i = KHO_DE.findIndex(y => y.ten === x.ten); i < 0 ? KHO_DE.push(x) : KHO_DE[i] = x; ok = luuKho() && ok; } if (WEB && DE) { loiDe = ''; veDeWeb(); chonDeWeb('may'); } form(); giaoDe(); if (ok) $('soan').hidden = true; else bao_('Đã nạp để chơi, nhưng trình duyệt không cho lưu lại. Hãy bấm Lưu ra file để giữ bộ đề.'); };
$$('#nguon button').forEach(b => b.onclick = () => { const v = b.dataset.v; if (v === 'thay' && (WEB ? !cacDe().length : !DL && !DE)) { moSoan(); return; } O.nguon = v === 'thay' ? v : 'kho'; if (v !== 'thay') O.hk = v === 'kho' ? 0 : +v[2]; else if (WEB) chonDeWeb(O.deWeb); form(); giaoDe(); });

/* ---------- Màn hình chính ---------- */
if (O.mode !== 'net') O.mode = 'bot'; O.ch = O.ch.map(c => NV[c] ? c : 0); if (!THE[O.the]) O.the = -1;
$('the').innerHTML = `<button data-v="-1">Ngẫu nhiên</button>` + THE.map((t, k) => `<button data-v="${k}" style="--nen:url(${k ? `/dau-tri/anh/nho_${t.id}.webp` : '/dau-tri/anh/nho_rung.webp'});--k:${t.mau}">${t.ten}</button>`).join(''); $$('#the button').forEach(b => b.onclick = () => { O.the = +b.dataset.v; form(); });
const LOP = [3, 4, 5, 6, 7, 8, 9].map(g => `<button data-v="${g}" aria-label="Lớp ${g}">${g}</button>`).join(''); $('pg').innerHTML = LOP; $$('#pg button').forEach(b => b.onclick = () => { if (NET.ghe) return; O.g[0] = +b.dataset.v; form(); NET.gui(); NET.vePhong(); });
{ const i = 0; $('g' + i).innerHTML = LOP; $$('button', $('g' + i)).forEach(b => b.onclick = () => { O.g[i] = +b.dataset.v; form(); }); $('n' + i).value = O.n[i]; $('n' + i).oninput = () => { O.n[i] = $('n' + i).value; luu(); }; }
$('nv').innerHTML = NV.map((n, k) => `<button data-k="${k}" style="--k:${n.mau}">${heroThe(k)}<b>${n.ten}</b><em>${n.he}</em><u class="t0"></u></button>`).join('');
$$('#nv button').forEach(b => b.onclick = () => { O.ch[0] = +b.dataset.k; form(); });
$$('#mode button').forEach(b => b.onclick = () => { O.mode = b.dataset.v; form(); }); $$('#bot button').forEach(b => b.onclick = () => { O.bot = +b.dataset.v; form(); });
function form() {
  $('play').disabled = choDe; $('play').textContent = choDe ? 'Đang mở đề...' : 'Vào đua';
  if (WEB) O.mode = 'bot'; if (![0, 1, 2].includes(O.hk)) O.hk = 0;
  const dd = WEB ? DL : DL || DE; if (O.nguon !== 'thay' || !dd) O.nguon = 'kho'; const thay = O.nguon === 'thay'; $$('#nguon button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (thay ? 'thay' : O.hk ? 'hk' + O.hk : 'kho'))); $('g0').hidden = $('noidung').hidden = thay; $('den').textContent = WEB ? (thay ? `${dd.cau.length} câu, ${dd.tron ? 'trộn thứ tự' : 'theo thứ tự thầy cô soạn'}` : loiDe) : dd ? `${DL ? 'Thầy cô giao: ' : ''}${dd.ten}, ${dd.cau.length} câu` : 'Chưa nạp bộ đề nào'; $('moso').hidden = WEB ? !thay : !!DL; $('dsde').hidden = !(WEB && thay); if (WEB) { const b = $('nguon').firstElementChild; b.innerHTML = 'Đề của thầy cô' + (cacDe().length ? '' : '<small>Bấm để tải file đề lên</small>'); } $('moso').textContent = WEB ? 'Tải file đề lên' : DE ? 'Sửa hoặc đổi đề' : 'Soạn hoặc nạp đề';
  $('chude0').textContent = O.hk ? `Ôn thi ${TEN_HK[O.hk]} lớp ${O.g[0]}: ${CHUONG[O.g[0]][O.hk - 1].join(' · ')}` : `Lớp ${O.g[0]}, cả năm: ${CHUONG[O.g[0]].flat().join(' · ')}`;
  for (const [id, v] of [['mode', O.mode], ['bot', O.bot], ['the', O.the], ['g0', O.g[0]]]) $$('button', $(id)).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); $('fb').hidden = O.mode !== 'bot'; $('fn').hidden = O.mode !== 'net'; $('play').hidden = O.mode === 'net';
  $$('#nv button').forEach((b, k) => { b.setAttribute('aria-pressed', O.ch[0] === k); b.querySelector('.t0').textContent = O.ch[0] === k ? 'Bạn' : ''; });
  const n = NV[O.ch[0]]; { const h = hang(O.cup), k = HANG.indexOf(h), t = HANG[k + 1]; if (O.cup < AO[O.ao].can) O.ao = 0; $('hg').innerHTML = `<b style="background:${h[2]}">Hạng ${h[0]}</b><span>${O.cup} cúp${t ? `, còn ${t[1] - O.cup} lên ${t[0]}` : ''}</span><i><u style="width:${t ? (O.cup - h[1]) / (t[1] - h[1]) * 100 : 100}%"></u></i>`; $$('#ao button').forEach((b, a) => { const kh = O.cup < AO[a].can; b.disabled = kh; b.setAttribute('aria-pressed', O.ao === a); b.innerHTML = `${heroSvg(O.ch[0], 'idle', a)}<span>${AO[a].ten}${kh ? `<small>Cần ${AO[a].can} cúp</small>` : ''}</span>`; }); }
  $('ct').style.setProperty('--k', n.mau); $('ct').innerHTML = `<p><b>${n.ten}.</b> ${n.tinh}.</p>` + n.sk.map(s => `<div>${icon(s, n.mau)}<span><b>${SKILL[s].ten}</b>${SKILL[s].mo}</span><i>${SKILL[s].gia}</i></div>`).join(''); luu();
}
$('pnv').innerHTML = NV.map((n, k) => `<button style="--k:${n.mau}" aria-label="${n.ten}">${heroMat(k)}</button>`).join(''); $$('#pnv button').forEach((b, k) => b.onclick = () => { O.ch[0] = k; form(); NET.vePhong(); });
$('tao').onclick = () => NET.vao(String(1000 + Math.floor(Math.random() * 9000)), 0); $('vaop').onclick = () => { const m = $('ip').value.trim(); if (/^\d{4}$/.test(m)) NET.vao(m, 1); else $('nn').textContent = 'Mã phòng gồm 4 chữ số.'; }; $('ip').onkeydown = e => { if (e.key === 'Enter') $('vaop').click(); }; $('ss').onclick = () => { mo(); NET.loi = ''; NET.sanSang(!NET.rd); }; $('roip').onclick = veNha;
$('tao').disabled = $('vaop').disabled = true; const khongMang = () => { if (!NET.ns) $('nn').textContent = 'Muốn chơi 2 máy: bấm đúp file choi-2-may.bat rồi chơi ở trang nó mở ra. Hai máy phải chung wifi.'; };
{ $('nn').textContent = 'Đang kiểm tra kết nối...'; (window.claude?.use ? claude.use('room') : MANG.tim()).then(r => { NET.ns = r; if (!r) return khongMang(); $('tao').disabled = $('vaop').disabled = false; $('nn').textContent = ''; r.onPeers(() => { }, () => { NET.ns = null; $('tao').disabled = $('vaop').disabled = true; if (NET.room) veNha(); khongMang(); }); }).catch(khongMang); }
$('ao').innerHTML = AO.map(() => '<button></button>').join(''); $$('#ao button').forEach((b, a) => b.onclick = () => { O.ao = a; form(); });
form(); $('kh').textContent = touch ? '' : 'Bàn phím: trả lời bằng 1 2 3 4, skill Q W E, đổi mục tiêu R. Câu tự điền thì gõ số rồi Enter.';
const mo = () => { try { ac ??= new AudioContext(); ac.resume(); } catch { } };
$('play').onclick = () => { mo(); moi(); conVao(); }; $('again').onclick = () => { mo(); if (NET.room) NET.sanSang(!NET.rd); else { moi(); conVao(); } }; $('home2').onclick = () => { if (NET.room) { NET.rd = 0; NET.phong(); } else veNha(); }; $('quit').onclick = veNha; $('rule').onclick = $('rule2').onclick = () => $('help').hidden = false; $('hx').onclick = () => $('help').hidden = true; $('pause').onclick = () => ngung(true); $('res').onclick = () => ngung(false);
const st = () => $('snd').textContent = O.snd ? 'Tiếng: bật' : 'Tiếng: tắt'; $('snd').onclick = () => { O.snd = !O.snd; mo(); st(); luu(); }; st();
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.kieu !== 'net') ngung(true); });
addEventListener('keydown', e => {
  if (!G || e.repeat || e.ctrlKey || e.metaKey || G.het) return; if (e.key === 'Escape') { ngung($('dung').hidden); return; } if (G.ngung || !$('dung').hidden) return; const k = e.key.toLowerCase();
  const fill = G.p[0].q?.type === 'fill' && !G.p[0].kq;
  if (fill) { const x = /^\d$/.test(k) ? k : { '-': '−', ',': ',', '.': ',', backspace: '<', enter: 'ok' }[k]; if (x) { e.preventDefault(); go(0, x); return; } }
  const s = 'qwe'.indexOf(k), j = '1234'.indexOf(k); if (s >= 0) dungSkill(0, s); if (k === 'r') doiNham(0); if (j >= 0) half(0).querySelectorAll('.op button,.ng button')[j]?.click();
});
// trang cập nhật giữa trận thì vẫn còn trận đang chơi, ở trạng thái tạm dừng
const hot = window.claude?.hot; hot?.snapshot?.(() => G && !G.het && G.kieu !== 'net' ? { v: BAN, G, canhG } : {}); const boot = d => { if (d && d.v === BAN && d.G && !G) { G = d.G; canhG = d.canhG || 0; moTheGioi(G.the || 0); napNguoi(G.ch[0], G.ao[0]); napNguoi(G.ch[1], G.ao[1]); vao(); ngung(true); } }; hot?.ready ? hot.ready(boot) : boot(hot?.data);
addEventListener('resize', do_cao); new ResizeObserver(do_cao).observe($('halves'));
window.__dt = { get EM() { return EM; }, hienBoss,  cauMoi, anhTran, san, get DL() { return DL; }, get DE() { return DE; }, get choDe() { return choDe; }, get BO() { return BO; }, get W() { return W; }, vaoDau, ketDau, mucDau, moTheGioi, get IMG() { return IMG; }, set cam(v) { cam = v; }, get G() { return G; }, O, buoc, traLoi, dungSkill, chonDuong, hien, duoc, trung, moi, BOT, NET, moRuong, noi, matMau, set canh(v) { canhG = v; } };
nhanBai([]); hoiDe(); if (WEB) { taiDeWeb(); conVao(); } requestAnimationFrame(khung);
}
