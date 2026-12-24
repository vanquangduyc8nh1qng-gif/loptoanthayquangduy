import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { taoNopBai } from '../server/nop-bai.js';
import { taoSua } from '../server/kho.js';
import { taoPhien } from '../server/hs-phien.js';
import { banDe, khoRong, luuDe, xoaDe } from '../.teacher-build/de-domain.mjs';

process.env.TEACHER_USERNAME = 'thay-thu'; process.env.TEACHER_SESSION_SECRET = randomBytes(48).toString('base64url');
const THAY = `__Host-teacher_session=${await new SignJWT({ role: 'teacher' }).setProtectedHeader({ alg: 'HS256' }).setSubject('thay-thu').setIssuer('quangduy-teacher').setAudience('teacher').setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(process.env.TEACHER_SESSION_SECRET))}`;
const kho = (du = null) => { let n = du ? 1 : 0; const k = { hong: false, xen: null, get du() { return du; }, async doc() { if (k.hong) throw Error('hỏng'); return { du: structuredClone(du), etag: n || null }; }, async ghi(x, e) { if (k.xen) { const f = k.xen; k.xen = null; f(); } if ((e ?? 0) !== n) return false; du = structuredClone(x); n++; return true; }, dat(x) { du = x; n++; } }; return k; };
const em = async (id, ten = 'An', ma = 'm1') => `__Host-hoc_sinh=${await taoPhien({ id, v: 1, ten, lop: 5, ma })}`;
const DE = luuDe(khoRong(), { lop: 5, tron: 0, giay: 30, txt: 'Tên: Thử\nCâu 1: 1+1\nA. 1\n*B. 2\nC. 3\nD. 4\n\nCâu 2: 5 × 5\nĐáp án: 25' }, 'L1', 'de1').kho;
let luot = 0; const BAN = banDe(DE.ds[0].de.cau), ID = (c) => { try { return JSON.parse(Buffer.from(c.split('=')[1].split('.')[1], 'base64url')).sub; } catch { return ''; } };
function may() {
  const nop = kho(), de = kho(DE), xl = taoNopBai(nop, de, kho({ schema: 2, ma: { v: 'm1' }, ds: [] }));
  const goi = async (method, cookie, body, h = {}, url = '/api/nop') => { const r = { statusCode: 200, h: {}, setHeader(k, v) { this.h[k] = v; }, end(t = '') { this.t = t; } }; await xl({ method, url, body, headers: { host: 'lop.test', origin: 'https://lop.test', 'content-type': 'application/json', cookie, ...h } }, r); return { s: r.statusCode, ...JSON.parse(r.t) }; };
  return { nop, de, goi, gui: (c, tl, x = {}, h) => goi('POST', c, { hs: ID(c), de: 'de1', ban: BAN, bat: ++luot, lan: 0, tl, ...x }, h), thay: (method, body, h) => goi(method, THAY, body, h, '/api/nop?view=teacher') };
}

test('nộp bài: máy chủ tự chấm, chỉ tính lần đầu, em nào chỉ thấy bài em đó', async () => {
  const m = may(), an = await em('an'), binh = await em('binh', 'Bình'); let r = await m.gui(an, ['2', '24'], { diem: 10, dung: 2, ten: 'Giả' });
  assert.equal(r.s, 200); assert.equal(r.moi, true); assert.deepEqual([r.bai.hs, r.bai.ten, r.bai.dung, r.bai.tong, r.bai.diem, r.bai.sai], ['an', 'An', 1, 2, 5, [2]], 'không tin điểm hay tên trình duyệt gửi lên');
  r = await m.gui(an, ['2', '25']); assert.deepEqual([r.moi, r.bai.diem], [false, 5]); await m.gui(binh, ['2', ' 25 ']); assert.equal(m.nop.du.ds.length, 2);
  assert.deepEqual((await m.goi('GET', an)).ds.map((b) => b.hs), ['an']); assert.deepEqual((await m.thay('GET')).ds.map((b) => [b.ten, b.diem]), [['An', 5], ['Bình', 10]]);
  const luc = m.nop.du.ds.find((b) => b.hs === 'an').luc; assert.equal((await m.thay('POST', { de: 'de1', hs: 'an', luc })).ds.length, 1); assert.equal((await m.thay('POST', { de: 'de1', hs: 'an', luc })).s, 404); await new Promise((r) => setTimeout(r, 3)); assert.deepEqual((await m.goi('GET', an)).lan, { de1: 1 }); assert.equal((await m.gui(an, ['2', '25'])).s, 410, 'bài kẹt ở máy khác từ trước không chiếm lượt làm lại'); assert.equal((await m.gui(an, ['2', '25'], { lan: 1 })).bai.diem, 10, 'thầy cho làm lại thì nộp được bài mới'); assert.equal((await m.thay('POST', { de: 'de1', hs: 'an', luc })).s, 409, 'bảng điểm mở từ trước không xóa nhầm bài mới'); assert.equal(m.nop.du.ds.length, 2);
  assert.equal((await m.gui(an, ['2', '25'], { hs: 'binh' })).s, 409, 'tab cũ của bạn khác không nộp nhầm vào tài khoản này');
});

test('nộp bài: chặn người lạ, em chưa nhập mã, web khác, dữ liệu sai', async () => {
  const m = may(), an = await em('an'), chua = await em('an', 'An', ''); for (const c of ['', chua]) { assert.equal((await m.gui(c, ['2', '25'])).s, 401); assert.equal((await m.goi('GET', c)).s, 401); }
  assert.equal((await m.goi('GET', an, null, {}, '/api/nop?view=teacher')).s, 401); assert.equal((await m.goi('POST', an, { de: 'de1', hs: 'an' }, {}, '/api/nop?view=teacher')).s, 401); assert.deepEqual((await m.goi('GET', THAY)).ds, []); assert.equal((await m.gui(THAY, ['2', '25'])).s, 401, 'giáo viên xem thử thì không nộp'); assert.equal((await m.gui(`${an}; ${THAY}`, ['2', '25'], { hs: 'an' })).s, 401, 'máy của em mà thầy đang đăng nhập để xem thử thì không ghi điểm cho em'); assert.equal(m.nop.du, null);
  assert.equal((await m.gui(an, ['2', '25'], {}, { origin: 'https://xau.test' })).s, 403); assert.equal((await m.gui(an, ['2', '25'], {}, { 'content-type': 'text/plain' })).s, 415); assert.equal((await m.goi('PUT', an)).s, 405); assert.equal((await m.goi('POST', an, '{hỏng')).s, 400); assert.equal((await m.goi('POST', an, 'x'.repeat(400001))).s, 413);
  for (const tl of [null, 'ab', ['2'], ['2', '25', '1'], ['2', 25], ['2', 'x'.repeat(301)]]) assert.equal((await m.gui(an, tl)).s, 400, JSON.stringify(tl)?.slice(0, 30)); assert.equal((await m.gui(an, ['2', '25'], { de: 'khong' })).s, 404); assert.equal((await m.gui(an, ['2', '25'], { ban: 'cu' })).s, 410, 'thầy vừa sửa đề'); assert.equal((await m.goi('POST', an, { hs: 'an', de: 'de1', ban: BAN, tl: ['2', '25'], bat: 1, thua: 'x'.repeat(400001) })).s, 413); assert.equal(m.nop.du, null);
  m.nop.hong = true; assert.equal((await m.gui(an, ['2', '25'])).s, 503); m.nop.hong = false; assert.equal((await m.gui(an, [null, null])).bai.diem, 0);
});

test('cả lớp nộp cùng lúc và hai máy chủ ghi xen nhau thì không mất bài', async () => {
  const m = may(), lop = await Promise.all(Array.from({ length: 40 }, (_, i) => em('e' + i))); const r = await Promise.all(lop.map((c) => m.gui(c, ['2', '25']))); assert.ok(r.every((x) => x.s === 200 && x.moi)); assert.equal(m.nop.du.ds.length, 40);
  m.nop.xen = () => m.nop.dat({ ...m.nop.du, ds: [...m.nop.du.ds, { de: 'de1', hs: 'xen' }] }); await m.gui(await em('cuoi'), ['2', '25']); assert.deepEqual(m.nop.du.ds.slice(-2).map((b) => b.hs), ['xen', 'cuoi']);
  const k = kho(), s = taoSua(k, () => ({ n: 0 })); await Promise.all([1, 2, 3].map(() => s((d) => ({ du: { n: d.n + 1 } })))); assert.equal(k.du.n, 3);
});

test('thầy sửa hoặc xóa đề: điểm bản cũ không lẫn sang bản mới, không còn bài mồ côi', async () => {
  const m = may(), an = await em('an'); await m.gui(an, ['2', '24']); const sua = (txt, luc) => luuDe(m.de.du, { id: 'de1', goc: m.de.du.ds[0].luc, lop: 5, tron: 0, giay: 30, txt }, luc, '').kho;
  m.de.dat(sua(m.de.du.ds[0].txt.replace('Thử', 'Tên mới') + '\nGiải: 25', 'L2')); assert.equal((await m.gui(an, ['2', '25'])).moi, false, 'chỉ sửa tên và lời giải thì điểm cũ vẫn tính');
  m.de.dat(sua('Tên: Thử\nCâu 1: 1+1\nĐáp án: 2', 'L3')); assert.equal((await m.gui(an, ['2', '25'])).s, 410); const r = await m.gui(an, ['2'], { ban: banDe(m.de.du.ds[0].de.cau) }); assert.deepEqual([r.moi, r.bai.diem, r.bai.tong, m.nop.du.ds.length], [true, 10, 1, 2], 'đề mới thì nộp được bài mới');
  const n = may(); n.nop.xen = () => { n.de.dat(xoaDe(n.de.du, 'de1').kho); n.nop.dat({ schema: 1, ds: [{ de: 'khac', hs: 'an' }] }); }; assert.equal((await n.gui(an, ['2', '25'])).s, 404); assert.deepEqual(n.nop.du.ds.map((b) => b.de), ['khac']);
});

test('hai máy nộp lẫn bản đề, gửi lại bài đã được bỏ, lỗi lúc đọc lại đề, đề rất dài', async () => {
  const m = may(), an = await em('an'), B2 = 'Tên: Thử\nCâu 1: 1+1\nĐáp án: 2'; m.nop.xen = () => { m.de.dat(luuDe(m.de.du, { id: 'de1', goc: 'L1', lop: 5, tron: 0, giay: 30, txt: B2 }, 'L2', '').kho); m.nop.dat({ schema: 1, ds: [{ de: 'de1', hs: 'an', ban: banDe(m.de.du.ds[0].de.cau), diem: 10, bat: 99 }] }); };
  await m.gui(an, ['1', '1']); assert.equal(m.nop.du.ds.find((b) => b.ban === banDe(m.de.du.ds[0].de.cau)).diem, 10, 'bài bản cũ ghi trễ không đè bài bản mới');
  const n = may(); let lan = 0; const doc = n.de.doc; n.de.doc = async () => { if (++lan === 2) throw Error('hỏng'); return doc(); }; let r = await n.gui(an, [null, null], { bat: 7 }); assert.deepEqual([r.s, r.moi], [200, true], 'đã ghi rồi thì báo nộp được'); r = await n.gui(an, [null, null], { bat: 7 }); assert.deepEqual([r.moi, n.nop.du.ds.length], [true, 1], 'gửi lại cùng lượt không thành hai bài');
  await n.thay('POST', { de: 'de1', hs: 'an', luc: n.nop.du.ds[0].luc }); assert.equal((await n.gui(an, [null, null], { bat: 7 })).s, 410, 'lượt thầy đã bỏ thì không nhận lại'); assert.equal((await n.gui(an, ['2', '25'], { bat: 8, lan: 1 })).bai.diem, 10); assert.equal((await n.gui(an, ['2', '25'], { bat: 'x' })).s, 400);
  const p = may(), dai = 'ằ'.repeat(119); p.de.dat(luuDe(khoRong(), { lop: 5, tron: 0, giay: 30, txt: 'Tên: Dài\n' + Array.from({ length: 200 }, (_, i) => `Câu ${i + 1}: hỏi ${i}\n*A. ${dai}1\nB. ${dai}2`).join('\n\n') }, 'L1', 'de1').kho); const cau = p.de.du.ds[0].de.cau; assert.equal(cau.length, 200); r = await p.gui(an, cau.map((c) => c.a), { ban: banDe(cau) }); assert.deepEqual([r.s, r.bai?.diem], [200, 10]);
});
