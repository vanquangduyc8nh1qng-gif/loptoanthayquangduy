import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { taoNopBai } from '../server/nop-bai.js';
import { taoDe } from '../server/de.js';
import { taoKho, taoSua } from '../server/kho.js';
import { taoPhien } from '../server/hs-phien.js';
import { khoRong, luuDe, xoaDe } from '../.teacher-build/de-domain.mjs';

process.env.TEACHER_USERNAME = 'thay-thu'; process.env.TEACHER_SESSION_SECRET = randomBytes(48).toString('base64url');
const THAY = `__Host-teacher_session=${await new SignJWT({ role: 'teacher' }).setProtectedHeader({ alg: 'HS256' }).setSubject('thay-thu').setIssuer('quangduy-teacher').setAudience('teacher').setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(process.env.TEACHER_SESSION_SECRET))}`;
const kho = (du = null) => { let n = du ? 1 : 0; const k = { hong: false, xen: null, get du() { return du; }, async doc() { if (k.hong) throw Error('hỏng'); return { du: structuredClone(du), etag: n || null }; }, async ghi(x, e) { if (k.xen) { const f = k.xen; k.xen = null; f(); } if ((e ?? 0) !== n) return false; du = structuredClone(x); n++; return true; }, dat(x) { du = x; n++; } }; return k; };
const em = async (id, ten = 'An', ma = 'm1') => `__Host-hoc_sinh=${await taoPhien({ id, v: 1, ten, lop: 5, ma })}`;
const DE = luuDe(khoRong(), { lop: 5, tron: 0, giay: 30, txt: 'Tên: Thử\nCâu 1: 1+1\nA. 1\n*B. 2\nC. 3\nD. 4\n\nCâu 2: 5 × 5\nĐáp án: 25', mo: false }, 'L1', 'de1').kho;
let luot = 0; const BAN = 'de1', ID = (c) => { try { return JSON.parse(Buffer.from(c.split('=')[1].split('.')[1], 'base64url')).sub; } catch { return ''; } };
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
  const m = may(), an = await em('an'); await m.gui(an, ['2', '24']); const sua = (txt, luc) => luuDe(m.de.du, { id: 'de1', goc: m.de.du.ds[0].luc, lop: 5, tron: 0, giay: 30, txt }, luc, luc).kho;
  m.de.dat(sua(m.de.du.ds[0].txt.replace('Thử', 'Tên mới') + '\nGiải: 25', 'L2')); assert.equal((await m.gui(an, ['2', '25'])).moi, false, 'chỉ sửa tên và lời giải thì điểm cũ vẫn tính');
  m.de.dat(sua('Tên: Thử\nCâu 1: 1+1\nĐáp án: 2', 'L3')); assert.equal((await m.gui(an, ['2', '25'])).s, 410); const r = await m.gui(an, ['2'], { ban: m.de.du.ds[0].ban }); assert.deepEqual([r.moi, r.bai.diem, r.bai.tong, m.nop.du.ds.length], [true, 10, 1, 2], 'đề mới thì nộp được bài mới');
  m.de.dat(xoaDe(m.de.du, 'de1').kho); assert.equal((await m.gui(an, ['2', '25'])).s, 404);
});

test('hai máy nộp lẫn bản đề, gửi lại bài đã được bỏ, lỗi lúc đọc lại đề, đề rất dài', async () => {
  const m = may(), an = await em('an'), B2 = 'Tên: Thử\nCâu 1: 1+1\nĐáp án: 2'; m.nop.xen = () => { m.de.dat(luuDe(m.de.du, { id: 'de1', goc: 'L1', lop: 5, tron: 0, giay: 30, txt: B2 }, 'L2', 'L2').kho); m.nop.dat({ schema: 1, ds: [{ de: 'de1', hs: 'an', ban: m.de.du.ds[0].ban, diem: 10, bat: 99 }] }); };
  await m.gui(an, ['1', '1']); assert.equal(m.nop.du.ds.find((b) => b.ban === m.de.du.ds[0].ban).diem, 10, 'bài bản cũ ghi trễ không đè bài bản mới');
  const n = may(); let r = await n.gui(an, [null, null], { bat: 7 }); assert.deepEqual([r.s, r.moi], [200, true], 'đã ghi rồi thì báo nộp được'); r = await n.gui(an, [null, null], { bat: 7 }); assert.deepEqual([r.moi, n.nop.du.ds.length], [true, 1], 'gửi lại cùng lượt không thành hai bài'); assert.equal((await n.gui(an, ['2', '25'], { bat: 7 })).moi, false, 'tab kia sửa đáp án rồi nộp cùng lượt thì không khớp với bài đã chấm');
  await n.thay('POST', { de: 'de1', hs: 'an', luc: n.nop.du.ds[0].luc }); assert.equal((await n.gui(an, [null, null], { bat: 7 })).s, 410, 'lượt thầy đã bỏ thì không nhận lại'); assert.equal((await n.gui(an, ['2', '25'], { bat: 8, lan: 1 })).bai.diem, 10); assert.equal((await n.gui(an, ['2', '25'], { bat: 'x' })).s, 400);
  const p = may(), dai = 'ằ'.repeat(119); p.de.dat(luuDe(khoRong(), { lop: 5, tron: 0, giay: 30, txt: 'Tên: Dài\n' + Array.from({ length: 200 }, (_, i) => `Câu ${i + 1}: hỏi ${i}\n*A. ${dai}1\nB. ${dai}2`).join('\n\n'), mo: false }, 'L1', 'dai').kho); const cau = p.de.du.ds[0].de.cau; assert.equal(cau.length, 200); r = await p.gui(an, cau.map((c) => c.a), { de: 'dai', ban: 'dai' }); assert.deepEqual([r.s, r.bai?.diem], [200, 10]);
});

test('gộp lượt ghi: cả lớp nộp một lúc thì ít lượt ghi, một bài hỏng không kéo theo bài khác', async () => {
  const k = kho(); let ghi = 0, doc = 0; const g = k.ghi, d = k.doc; k.ghi = async (...x) => { ghi++; await new Promise((r) => setTimeout(r, 5)); return g(...x); }; k.doc = async () => { doc++; return d(); }; const s = taoSua(k, () => ({ n: 0 }));
  const r = await Promise.allSettled([...Array.from({ length: 30 }, () => s((x) => ({ du: { n: x.n + 1 } }))), s(() => { throw Error('riêng nó hỏng'); }), s(() => ({ loi: 'không', status: 400 })), s(() => ({ thoi: true }))]);
  assert.equal(k.du.n, 30); assert.ok(ghi <= 2 && doc <= 2, ghi + ' ghi ' + doc + ' đọc'); assert.deepEqual(r.slice(30).map((x) => x.status === 'rejected' ? x.reason.message : x.value.loi ?? x.value.thoi), ['riêng nó hỏng', 'không', true]); k.hong = true; await assert.rejects(s((x) => ({ du: x }))); k.hong = false; await s((x) => ({ du: { n: x.n + 1 } })); assert.equal(k.du.n, 31, 'kho hỏng xong vẫn chạy tiếp');
});

test('đề kiểm tra: học sinh không lấy được đáp án bằng đường nào; công bố rồi thì xem được và không nộp nữa', async () => {
  const m = may(), an = await em('an'), hs = kho({ schema: 2, ma: { v: 'm1' }, ds: [] }), xl = taoDe(m.de, m.nop, hs, () => 'ma' + ++luot);
  const goi = async (method, cookie, view, body, h = {}) => { const r = { statusCode: 200, setHeader() { }, end(t = '') { this.t = t; } }; await xl({ method, url: '/api/de' + (view ? '?view=' + view : ''), body, headers: { host: 'lop.test', origin: 'https://lop.test', 'content-type': 'application/json', cookie, ...h } }, r); return { s: r.statusCode, t: r.t, ...JSON.parse(r.t) }; };
  assert.equal((await goi('GET', '', 'hoc-sinh')).s, 401); assert.equal((await goi('GET', an, 'teacher')).s, 401); assert.equal((await goi('POST', an, 'teacher', { lam: 'cong-bo', id: 'de1', goc: 'L1' })).s, 401); assert.equal((await goi('POST', THAY, 'teacher', { lam: 'cong-bo', id: 'de1', goc: 'L1' }, { origin: 'https://xau.test' })).s, 403);
  assert.deepEqual((await goi('GET', an)).ds, [], 'trò Đấu Trí không thấy đề đang kiểm tra'); for (const v of ['hoc-sinh', 'Teacher', 'teacher%20', 'x']) { const r = await goi('GET', an, v); assert.ok(!/"a":"[^"]|"sol":"[^"]|txt|\*B/.test(r.t), v + r.t); }
  assert.equal((await goi('GET', THAY, 'teacher')).ds[0].de.cau[1].a, '25'); assert.ok(!/"a":"25"/.test((await goi('GET', THAY, 'hoc-sinh')).t), 'thầy xem thử cũng không để lại đáp án trên máy của em');
  let r = await m.gui(an, ['1', '24']); assert.deepEqual(Object.keys(r.bai).sort(), ['ban', 'bat', 'de', 'diem', 'dung', 'hs', 'lop', 'luc', 'sai', 'ten', 'tong'], 'kết quả không kèm đáp án');
  r = await goi('POST', THAY, 'teacher', { lam: 'cong-bo', id: 'de1', goc: 'L1' }); assert.deepEqual([r.s, r.ds[0].mo], [200, true]); assert.equal((await goi('GET', an)).ds[0].de.cau[1].a, '25'); assert.equal((await goi('GET', an, 'hoc-sinh')).ds[0].de.cau[0].a, '2');
  const binh = await em('binh'); assert.equal((await m.gui(binh, ['2', '25'])).s, 410, 'công bố rồi thì không nhận bài lấy điểm'); r = await m.gui(an, ['1', '24']); assert.deepEqual([r.s, r.bai.diem], [200, 0], 'em đã nộp trước đó thì vẫn thấy điểm'); assert.equal((await m.thay('POST', { de: 'de1', hs: 'an', luc: m.nop.du.ds[0].luc })).s, 409, 'công bố rồi thì không xóa điểm để cho làm lại'); assert.equal(m.nop.du.ds.length, 1);
  r = await goi('POST', THAY, '', { lam: 'luu', lop: 5, giay: 30, txt: 'Tên: Hai\nCâu 1: 1\nĐáp án: 1' }); assert.deepEqual([r.s, r.ds.length, r.ds[0].de.ten, 'txt' in r.ds[0]], [200, 2, 'Hai', false], 'đăng trong Đấu Trí thì là đề để chơi'); r = await goi('POST', THAY, '', { lam: 'luu', mo: false, lop: 5, giay: 30, txt: 'Tên: Ba\nCâu 1: 1\nĐáp án: 1' }); assert.ok(!r.ds.some((d) => d.de.ten === 'Ba')); r = await goi('POST', THAY, 'teacher', { lam: 'xoa', id: 'de1' }); assert.equal(r.ds.length, 2); assert.equal(m.nop.du.ds.length, 0, 'xóa đề thì xóa bài');
});

test('kho dùng chung bản đọc: nộp bài không theo bản đề đã cũ; nhiều máy chủ tranh nhau ghi vẫn đủ', async () => {
  const goc = kho(DE); let doc = 0; const gan = { ...goc, async doc() { doc++; return goc.doc(); }, g: null, async docGan() { return this.g ??= await this.doc(); } }, nop = kho(), an = await em('an'), xl = taoNopBai(nop, gan, kho({ schema: 2, ma: { v: 'm1' }, ds: [] })); const gui = async (c, bat) => { const r = { setHeader() { }, end(t) { this.t = t; } }; await xl({ method: 'POST', url: '/api/nop', body: { hs: ID(c), de: 'de1', ban: BAN, bat, lan: 0, tl: ['2', '25'] }, headers: { host: 'lop.test', origin: 'https://lop.test', 'content-type': 'application/json', cookie: c } }, r); return r.statusCode; };
  await gan.docGan(); goc.dat({ schema: 1, ds: [{ ...DE.ds[0], mo: true }] }); assert.equal(await gui(an, 1), 410, 'thầy vừa công bố ở máy chủ khác'); goc.dat({ schema: 1, ds: [] }); assert.equal(await gui(an, 1), 404);
  const chung = kho(), g = chung.ghi; chung.ghi = async (...x) => { await new Promise((r) => setTimeout(r, 4)); return g(...x); }; const may4 = Array.from({ length: 6 }, () => taoSua(chung, () => ({ n: 0 }))); const kq = await Promise.all(Array.from({ length: 60 }, (_, i) => new Promise((r) => setTimeout(r, i)).then(() => may4[i % 6]((x) => ({ du: { n: x.n + 1 } }))))); assert.ok(kq.every((x) => !x.loi)); assert.equal(chung.du.n, 60);
});

test('docMoi: không trả bản đọc từ trước lúc gọi, gọi dồn dập thì chung lượt đọc', async () => {
  const k = taoKho('thu/khong-ton-tai.json'); let that = 1, luot = 0, hong = false; k.doc = async () => { luot++; if (hong) throw Error('hỏng'); const v = that; await new Promise((r) => setTimeout(r, 15)); return v; };
  const a = k.docMoi(); await new Promise((r) => setTimeout(r, 5)); that = 2; const b = Array.from({ length: 20 }, () => k.docMoi()); assert.equal(await a, 1); assert.deepEqual([...new Set(await Promise.all(b))], [2]); assert.equal(luot, 2);
  hong = true; await assert.rejects(k.docMoi()); hong = false; assert.equal(await k.docMoi(), 2);
});
