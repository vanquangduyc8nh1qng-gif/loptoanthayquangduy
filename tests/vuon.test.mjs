import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { LUOT_DOI, LUOT_NGAY, taoVuon } from '../server/vuon.js';
import { taoPhien } from '../server/hs-phien.js';
import { BAC, HAN_CHOI, HAN_NGAY, MON, QUAI, bacCay, chuanVuon, daHa, doiDo, docVuon, dongBo, haQuai, lamBai, macDo, suaVuon, thangTran, tongHat, viHat } from '../src/chung/vuon.js';

process.env.TEACHER_USERNAME = 'thay-thu'; process.env.TEACHER_SESSION_SECRET = randomBytes(48).toString('base64url');
const THAY = `__Host-teacher_session=${await new SignJWT({ role: 'teacher' }).setProtectedHeader({ alg: 'HS256' }).setSubject('thay-thu').setIssuer('quangduy-teacher').setAudience('teacher').setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(process.env.TEACHER_SESSION_SECRET))}`;
const kho = (du = null) => { let n = du ? 1 : 0; const k = { hong: false, doc_: 0, get du() { return du; }, async doc() { k.doc_++; if (k.hong) throw Error('hỏng'); return { du: structuredClone(du), etag: n || null }; }, async ghi(x, e) { if ((e ?? 0) !== n) return false; du = structuredClone(x); n++; return true; }, dat(x) { du = x; n++; } }; return k; };
const em = async (id, ma = 'm1') => `__Host-hoc_sinh=${await taoPhien({ id, v: 1, ten: 'An', lop: 5, ma })}`;
function may() {
  const vuon = kho(), hs = kho({ schema: 2, ma: { v: 'm1' }, ds: ['an', 'binh'].map((id) => ({ id, v: 1, ten: 'An', lop: 5, vao: 'm1' })) }), xl = taoVuon(vuon, hs);
  const goi = async (method, cookie, body, h = {}, url = '/api/vuon') => { h = { 'x-hs': /hoc_sinh=/.test(cookie) ? JSON.parse(Buffer.from(cookie.split('hoc_sinh=')[1].split('.')[1], 'base64url')).sub ?? JSON.parse(Buffer.from(cookie.split('hoc_sinh=')[1].split('.')[1], 'base64url')).id : '', ...h }; const r = { statusCode: 200, setHeader() { }, end(t = '') { this.t = t; } }; await xl({ method, url, body, headers: { host: 'lop.test', origin: 'https://lop.test', 'content-type': 'application/json', cookie, ...h } }, r); return { s: r.statusCode, ...JSON.parse(r.t) }; };
  return { vuon, hs, goi, gui: (c, id, may, hat, x = {}) => goi('POST', c, { hs: id, may, hat, quai: {}, do: [], mac: {}, ...x }), thay: () => goi('GET', THAY, undefined, {}, '/api/vuon?view=teacher') };
}
const LUC = Date.parse('2026-12-25T03:00:00Z'), NGAY = 86400000;

test('hạ quái, thắng trận, làm bài: đúng số hạt, đúng mức mỗi ngày', () => {
  let v = chuanVuon(null), r; const nhan = []; ['nam', 'nam', 'ech', 'cua', 'rong'].forEach((quai, thu) => { r = haQuai(v, { quai, thu }, LUC); v = r.v; nhan.push([r.hat, r.moi]); });
  assert.deepEqual(nhan, [[7, true], [3, false], [9, true], [10, true], [13, true]]); assert.equal(daHa(v, 'nam'), 2); assert.equal(v.choi, 22, 'thưởng gặp quái mới không tính vào mức ngày'); r = thangTran(v, {}, LUC); assert.equal(r.hat, 5); v = r.v; assert.equal(tongHat(v), 47);
  assert.equal(haQuai(v, { quai: 'nam', thu: 0, bot: 3 }, LUC).hat, 5); assert.equal(haQuai(v, { quai: 'nam', thu: 4, bot: 3, thap: true }, LUC).hat, 5); assert.deepEqual(haQuai(v, { quai: 'la', thu: 0 }, LUC), { v, hat: 0, het: false, moi: false });
  for (let i = 0; i < 60; i++) v = haQuai(v, { quai: 'nam', thu: 4, bot: 3 }, LUC).v; assert.equal(v.choi, HAN_CHOI); r = haQuai(v, { quai: 'nam', thu: 4 }, LUC); assert.deepEqual([r.hat, r.het], [0, true]); assert.equal(haQuai(v, { quai: 'gau', thu: 0 }, LUC).hat, 5, 'hết mức vẫn được thưởng quái mới');
  r = lamBai(v, { bat: 1, dung: 10, diem: 10 }, LUC); assert.equal(r.hat, 15); v = r.v; assert.equal(lamBai(v, { bat: 1, dung: 10, diem: 10 }, LUC).hat, 0, 'một lượt chỉ cộng một lần'); assert.equal(lamBai(v, { bat: 2, dung: 7, diem: 7 }, LUC).hat, 7); assert.equal(lamBai(v, { bat: 2, dung: 7, diem: 7, thap: true }, LUC).hat, 3); assert.equal(lamBai(v, { bat: 2, dung: 20, diem: 10, thay: true }, LUC).hat, 50); assert.equal(lamBai(v, { bat: 2, dung: 0, diem: 0 }, LUC).hat, 0);
  for (let i = 9; i < 40; i++) v = lamBai(v, { bat: i, dung: 20, diem: 10 }, LUC).v; assert.equal(v.choi + v.hoc, HAN_NGAY); assert.equal(haQuai(v, { quai: 'nam', thu: 0 }, LUC + NGAY).hat, 2, 'sang ngày mới thì tính lại');
  let w = chuanVuon(null); for (let i = 0; i < 30; i++) w = lamBai(w, { bat: i, dung: 20, diem: 10 }, LUC).v; assert.equal(w.hoc, HAN_NGAY); assert.equal(haQuai(w, { quai: 'nam', thu: 0 }, LUC).hat, 5);
});

test('đổi đồ, mặc đồ, cây lớn, dữ liệu hỏng', () => {
  let v = { ...chuanVuon(null), hat: 100 }; assert.equal(doiDo(v, 'vuongmien'), v, 'chưa đủ hạt'); v = doiDo(v, 'nonla'); assert.deepEqual([viHat(v), tongHat(v), v.mac.dau], [60, 100, 'nonla']); assert.equal(doiDo(v, 'nonla'), v); v = doiDo(v, 'no'); assert.deepEqual([viHat(v), v.mac], [35, { dau: 'no' }]); v = macDo(v, 'no'); assert.deepEqual(v.mac, {}); assert.equal(macDo(v, 'mulen'), v);
  assert.deepEqual([0, 19, 20, 999, 1000, 9999].map(bacCay), [0, 0, 1, 5, 6, 6]); assert.equal(BAC.length, 7); assert.equal(new Set(QUAI.map(([k]) => k)).size, 20); assert.equal(new Set(MON.map(([k]) => k)).size, 12);
  for (const x of [null, 5, [], { hat: 'x', quai: [], do: 'no', mac: { dau: 'no' }, khac: 3, bat: [{}], ngay: 7 }, { hat: -5, quai: { nam: -1, la: 9 }, do: ['la'] }]) { const y = chuanVuon(x); assert.deepEqual([y.hat, y.quai, y.do, y.mac, y.khac, y.bat], [0, {}, [], {}, { hat: 0, quai: {} }, []]); assert.match(y.may, /^[a-z0-9]{8}$/); }
});

test('máy chủ: gửi lại không cộng trùng, hai máy cộng vào nhau, em nào thấy vườn em đó', async () => {
  const m = may(), an = await em('an'), binh = await em('binh'); let r = await m.gui(an, 'an', 'maymot01', 50, { quai: { nam: 2, la: 5 }, do: ['no', 'la'], mac: { dau: 'no', mat: 'kinhden' } }); assert.deepEqual([r.s, r.luu, r.khac.hat, r.do, r.mac], [200, true, 0, ['no'], { dau: 'no' }]);
  await m.gui(an, 'an', 'maymot01', 50); await m.gui(an, 'an', 'maymot01', 30); r = await m.gui(an, 'an', 'mayhai02', 20, { quai: { nam: 1, ech: 1 } }); assert.deepEqual(r.khac, { hat: 50, quai: { nam: 2 } }); assert.deepEqual(r.do, ['no'], 'máy mới không làm mất đồ'); r = await m.goi('GET', an, undefined, { 'x-may': 'maymot01' }); assert.deepEqual(r.khac, { hat: 20, quai: { nam: 1, ech: 1 } });
  r = await m.goi('GET', binh, undefined, { 'x-may': 'maymot01' }); assert.deepEqual(r.khac, { hat: 0, quai: {} }); r = await m.thay(); assert.deepEqual([Object.keys(r.em), r.em.an.hat], [['an'], 70]);
  await m.gui(binh, 'binh', 'maybinh1', 999999); assert.equal((await m.thay()).em.binh.hat, HAN_NGAY * 7, 'sửa số trong máy cũng không vượt mức');
  for (let i = 0; i < 20; i++) await m.gui(an, 'an', 'an' + String(i).padStart(6, '0'), 1); assert.equal(Object.keys(m.vuon.du.em.an.may).length, 13); assert.equal((await m.thay()).em.an.hat, 90, 'dồn máy cũ lại thì không mất hạt');
  assert.equal((await m.goi('GET', an, undefined, { 'x-hs': 'binh', 'x-may': 'maymot01' })).s, 409, 'tab đang mở của em khác thì không trả vườn');
  { const g = may(); for (let i = 0; i < 14; i++) await g.gui(an, 'an', 'gop' + String(i).padStart(5, '0'), 10, { quai: { nam: 1 } }); let y = await g.gui(an, 'an', 'gop00000', 11, { quai: { nam: 1 } }); assert.deepEqual([y.luu, y.khac.hat, (await g.thay()).em.an.hat], [true, 130, 141], 'máy đã dồn quay lại thì chỉ cộng phần kiếm thêm'); y = await g.gui(an, 'an', 'gop00000', 11, { quai: { nam: 1 } }); assert.equal((await g.thay()).em.an.hat, 141); }
  { const g = may(); for (let i = 1; i <= LUOT_DOI; i++) await g.gui(an, 'an', 'maymot01', i); assert.equal((await g.gui(an, 'an', 'maymot01', 99, { doi: true })).luu, false, 'đổi đồ không ăn hết lượt của lớp'); assert.equal((await g.gui(binh, 'binh', 'maybinh1', 5)).luu, true); }
  const n = may(), ghi = n.vuon.ghi; let lanGhi = 0; n.vuon.ghi = async (...y) => { lanGhi++; await new Promise((k) => setTimeout(k, 15)); return ghi(...y); }; const c = await Promise.all(Array.from({ length: 60 }, (_, i) => n.gui(an, 'an', 'cungluc1', i + 1))); assert.ok(c.every((x) => x.luu)); const l = n.vuon.du.luot; assert.ok(l <= 5 && l === lanGhi, `gửi cùng lúc gộp vào vài lượt ghi: ${l}, ${lanGhi}`); assert.equal(n.vuon.du.em.an.may.cungluc1.hat, 60); await n.gui(an, 'an', 'cungluc1', 60); assert.equal(n.vuon.du.luot, l, 'không có gì mới thì khỏi ghi');
});

test('máy chủ: chặn người lạ và dữ liệu sai, hết lượt trong ngày, dọn em đã xóa, kho hỏng', async () => {
  const m = may(), an = await em('an'); for (const c of ['', await em('an', ''), THAY, `${an}; ${THAY}`]) { assert.equal((await m.gui(c, 'an', 'maymot01', 1)).s, 401); assert.equal((await m.goi('GET', c)).s, 401); } assert.equal((await m.goi('GET', an, undefined, {}, '/api/vuon?view=teacher')).s, 401);
  assert.equal((await m.gui(an, 'binh', 'maymot01', 1)).s, 409); for (const [a, b] of [['MAY', 1], ['maymot01', -1], ['maymot01', 1.5], ['maymot01', '5'], ['maymot01', 1e7], ['__proto__', 1]]) assert.equal((await m.gui(an, 'an', a, b)).s, 400, a + b); const x = { hs: 'an', may: 'maymot01', hat: 1 }; assert.equal((await m.goi('POST', an, x, { origin: 'https://xau.test' })).s, 403); assert.equal((await m.goi('POST', an, x, { 'content-type': 'text/plain' })).s, 415); assert.equal((await m.goi('POST', an, '{hỏng')).s, 400); assert.equal((await m.goi('POST', an, { ...x, thua: 'x'.repeat(5000) })).s, 413); assert.equal((await m.goi('PUT', an, x)).s, 405); assert.equal(m.vuon.du, null);
  for (let i = 1; i <= LUOT_NGAY; i++) assert.equal((await m.gui(an, 'an', 'maymot01', i)).luu, true); let r = await m.gui(an, 'an', 'maymot01', 99); assert.deepEqual([r.s, r.luu], [200, false]); assert.equal(m.vuon.du.em.an.may.maymot01.hat, LUOT_NGAY);
  const du = { ...m.vuon.du, ngay: '2020-01-01', em: { ...m.vuon.du.em, daxoa: { dau: '2020-01-01', may: {}, do: [], mac: {} } } }, n = may(); n.vuon.dat(structuredClone(du)); await n.gui(an, 'an', 'maymot01', 50); assert.deepEqual(Object.keys(n.vuon.du.em), ['an']); assert.deepEqual([n.vuon.du.luot, n.vuon.du.em.an.may.maymot01.hat], [1, 50]);
  const p = may(); p.vuon.dat(structuredClone(du)); p.hs.dat(null); await p.gui(an, 'an', 'maymot01', 50); assert.equal(Object.keys(p.vuon.du.em).length, 2, 'không đọc được danh sách lớp thì không xóa vườn của ai'); p.vuon.hong = true; assert.equal((await p.gui(an, 'an', 'maymot01', 51)).s, 503);
});

test('máy của em: gửi thưa, giữ phần kiếm thêm trong lúc gửi, mất mạng thì gửi lại sau', async () => {
  const m = may(), an = await em('an'), o = new Map(), goi = [], that = { f: globalThis.fetch, d: Date.now }; let luc = that.d(), mang = true, xen = null; Date.now = () => luc; globalThis.localStorage = { getItem: (k) => o.get(k) ?? null, setItem: (k, v) => o.set(k, v) };
  globalThis.fetch = async (u, x = {}) => { goi.push(x.method ?? 'GET'); if (!mang) throw new TypeError('mất mạng'); const r = await m.goi(x.method ?? 'GET', an, x.body, { 'x-may': x.headers['X-May'] ?? '', ...(x.headers['X-Hs'] ? { 'x-hs': x.headers['X-Hs'] } : {}) }); xen?.(); xen = null; return { ok: r.s === 200, json: async () => r }; };
  try {
    assert.equal(await dongBo(''), false); assert.equal(goi.length, 0, 'xem thử thì không gửi'); await dongBo('an'); assert.deepEqual(goi, ['GET']); await dongBo('an'); assert.equal(goi.length, 1);
    suaVuon('an', (v) => haQuai(v, { quai: 'nam', thu: 0 }, luc).v); xen = () => suaVuon('an', (v) => haQuai(v, { quai: 'ech', thu: 1 }, luc).v); await dongBo('an'); assert.deepEqual(goi, ['GET', 'POST']); assert.equal(m.vuon.du.em.an.may[docVuon('an').may].hat, 7); assert.deepEqual([docVuon('an').hat, docVuon('an').ban], [15, true], 'phần kiếm trong lúc gửi vẫn còn'); await dongBo('an'); assert.equal(goi.length, 2);
    luc += NGAY; mang = false; await dongBo('an'); assert.equal(goi.length, 3); await dongBo('an'); assert.equal(goi.length, 3, 'mất mạng thì đợi rồi mới thử lại'); luc += 3600000; mang = true; await dongBo('an'); assert.deepEqual([m.vuon.du.em.an.may[docVuon('an').may].hat, docVuon('an').ban], [15, false]);
    { const n = goi.length; suaVuon('an', (v) => ({ ...v, gui: luc + 300 * NGAY, hoi: luc + 300 * NGAY })); await dongBo('an'); assert.equal(goi.length, n + 1, 'đồng hồ từng chạy sai thì không bị khóa'); await dongBo('an'); assert.equal(goi.length, n + 1); await dongBo('an', 'doc'); assert.equal(goi.length, n + 2); suaVuon('an', (v) => ({ ...v, ban: true })); await dongBo('an', 'gui'); assert.equal(goi.at(-1), 'POST'); }
    const cu = docVuon('an'); o.clear(); await dongBo('an'); const v = docVuon('an'); assert.notEqual(v.may, cu.may); assert.deepEqual([v.hat, tongHat(v), daHa(v, 'ech')], [0, 15, 1], 'đổi máy vẫn còn hạt');
  } finally { globalThis.fetch = that.f; Date.now = that.d; delete globalThis.localStorage; }
});
