import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SignJWT } from 'jose';
import middleware, { config } from '../middleware.js';
import { taoHocSinh } from '../server/hoc-sinh.js';
import { isTeacherSession } from '../server/auth.js';
import { bayGio, docPhien, hocSinhCon, taoPhien, trangTiep } from '../server/hs-phien.js';
import { locMoi, tachTen, taoTk } from '../.teacher-build/hs-domain.mjs';

const SECRET = randomBytes(48).toString('base64url'), G = 'https://lop.test';
process.env.TEACHER_USERNAME = 'thay-thu'; process.env.TEACHER_SESSION_SECRET = SECRET;
const jwt = (x, iss, aud, key = SECRET) => new SignJWT(x).setProtectedHeader({ alg: 'HS256' }).setSubject(x.sub ?? 'thay-thu').setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(key));
const THAY = `__Host-teacher_session=${await jwt({ role: 'teacher' }, 'quangduy-teacher', 'teacher')}`;
const khop = new RegExp(`^${config.matcher[0]}$`);
/** Đi qua cổng như trên Vercel. Trả về 'qua', 'dang-nhap', 'lam-moi' hoặc mã lỗi. */
const cong = async (p, cookie = '', h = {}, method = 'GET') => {
  if (!khop.test(p.split('?')[0])) return 'ngoai-cong';
  const r = await middleware(new Request(G + p, { method, headers: { cookie, ...h } })); if (r.headers.get('x-middleware-next')) return 'qua';
  const l = r.headers.get('location'); return !l ? r.status : l.startsWith('/dang-nhap?') ? 'dang-nhap' : l.startsWith('/api/hoc-sinh?action=lam-moi') ? 'lam-moi' : l;
};
const HTML = { accept: 'text/html' };
function may() {
  let du = null, ma = 0; const m = { hong: false, truocGhi: null, get du() { return du; } };
  const xl = taoHocSinh({ async doc() { if (m.hong) throw Error('hỏng'); return { du: structuredClone(du), etag: ma || null }; }, async ghi(x, e) { if (m.truocGhi) { const f = m.truocGhi; m.truocGhi = null; await f(); } if ((e ?? 0) !== ma) return false; du = structuredClone(x); ma++; return true; } }, () => readFileSync('.teacher-build/dang-nhap.html', 'utf8'));
  m.goi = async (method, url, { cookie = '', body, ...h } = {}) => { const res = { statusCode: 200, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(t = '') { this.body = t; } }; await xl({ method, url, body, headers: { host: 'lop.test', origin: G, cookie, 'x-forwarded-for': '192.0.2.1', ...h } }, res); return res; };
  m.thay = async (body, h = {}) => { const r = await m.goi('POST', '/api/hoc-sinh', { cookie: THAY, 'content-type': 'application/json', body, ...h }); return { s: r.statusCode, ...JSON.parse(r.body) }; };
  m.vao = (tk, mk, h = {}, tiep = '/') => m.goi('POST', '/api/hoc-sinh', { body: new URLSearchParams({ tk, mk, tiep }).toString(), 'content-type': 'application/x-www-form-urlencoded', ...h });
  return m;
}
const ck = (r) => r.headers['set-cookie'].split(';')[0];

test('cổng: chưa đăng nhập thì không tải được gì, kể cả gõ thẳng đường dẫn', async () => {
  for (const p of ['/', '/index.html', '/dau-tri', '/dau-tri?de=abc', '/dau-tri/index.html', '/bo-cau/toan4.json', '/%64au-tri', '/dau-tri/anh/../index.html', '/dau-tri/anh/..%2findex.html', '/dang-nhap/', '/giao-vienx', '/api/hoc-sinh/x']) assert.equal(await cong(p, '', HTML), p.startsWith('/api/') ? 401 : 'dang-nhap', p);
  for (const p of ['/dau-tri/dau.js', '/dau-tri/cauhoi.js', '/dau-tri/kho-hk.js', '/bo-cau/toan4.json', '/mau/de-mau.docx', '/api/bank', '/api/bank?view=teacher', '/api/de']) assert.equal(await cong(p), 401, p);
  assert.equal(await cong('/', '', HTML, 'POST'), 401);
  for (const p of ['/dang-nhap', '/giao-vien', '/api/teacher', '/api/hoc-sinh', '/favicon.svg', '/dau-tri/anh/nen_rung.webp']) assert.equal(await cong(p), 'ngoai-cong', p);
});

test('cổng: phiên thật thì vào, phiên giả hoặc sai loại thì không', async () => {
  const h = { id: 'a1', v: 1, ten: 'An', lop: 5 }, C = (t) => `__Host-hoc_sinh=${t}`, that = C(await taoPhien(h));
  assert.equal(await cong('/', that, HTML), 'qua'); assert.equal(await cong('/api/bank', that), 'qua'); assert.equal(await cong('/', THAY, HTML), 'qua');
  assert.equal(await cong('/dau-tri', C(await taoPhien(h, bayGio() - 1000)), HTML), 'lam-moi', 'quá 15 phút thì hỏi lại kho'); assert.equal(await cong('/api/bank', C(await taoPhien(h, bayGio() - 1000))), 'qua'); assert.equal(await cong('/dau-tri/dau.js', C(await taoPhien(h, bayGio() - 1900))), 401);
  const x = { sub: 'a1', v: 1, kt: bayGio(), xm: bayGio() }, gia = [await jwt(x, 'quangduy-hoc-sinh', 'hoc-sinh', 'k'.repeat(64)), await jwt(x, 'quangduy-teacher', 'teacher'), that.slice(16, -3) + 'abc', `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from(JSON.stringify({ ...x, iss: 'quangduy-hoc-sinh', aud: 'hoc-sinh' })).toString('base64url')}.`, 'rác'];
  for (const t of gia) assert.equal(await cong('/', C(t), HTML), 'dang-nhap');
  assert.equal(await isTeacherSession({ headers: { cookie: `__Host-teacher_session=${that.slice(16)}` } }), false, 'phiên học sinh không dùng làm phiên giáo viên được');
  for (const [a, b] of [['/dau-tri?de=ab12', '/dau-tri?de=ab12'], ['//xau.test', '/'], ['/\\xau.test', '/'], ['https://xau.test', '/'], ['/api/teacher?action=logout', '/'], [null, '/'], ['/"><script>', '/']]) assert.equal(trangTiep(a), b);
});

test('giáo viên cấp tài khoản, học sinh vào, khóa, đổi mật khẩu, xóa', async () => {
  const m = may(); assert.equal((await m.goi('GET', '/api/hoc-sinh?view=teacher')).statusCode, 401); assert.equal((await m.goi('POST', '/api/hoc-sinh', { 'content-type': 'application/json', body: { lam: 'them', lop: 5, ten: ['A'] } })).statusCode, 401);
  assert.equal((await m.thay({ lam: 'them', lop: 5, ten: ['A'] }, { origin: 'https://xau.test' })).s, 403); assert.equal((await m.thay({ lam: 'them', lop: 2, ten: ['A'] })).s, 400); assert.equal((await m.thay({ lam: 'la' })).s, 400);
  const r = await m.thay({ lam: 'them', lop: 5, ten: ['Nguyễn Văn An', 'Trần Văn An', 'Đỗ Bình'] }); assert.equal(r.s, 200); assert.deepEqual(r.cap.map((c) => c.tk), ['vanan', 'vanan2', 'dobinh']); for (const c of r.cap) assert.match(c.mk, /^[a-hkmnp-z2-9]{6}$/);
  assert.ok(!JSON.stringify(m.du).includes(r.cap[0].mk), 'kho không giữ mật khẩu thô'); assert.ok(!/muoi|bam|"v"/.test(JSON.stringify(r.ds)));
  const l2 = await m.thay({ lam: 'them', lop: 5, ten: ['nguyễn văn an', 'Lê Hoa'] }); assert.deepEqual([l2.boQua, l2.cap.length, l2.ds.length], [['nguyễn văn an'], 1, 4]);
  const [an, an2] = r.cap, idAn = r.ds[0].id;
  let v = await m.vao(an.tk, an.mk, {}, '/dau-tri?de=x1'); assert.equal(v.statusCode, 303); assert.equal(v.headers.location, '/dau-tri?de=x1'); assert.match(v.headers['set-cookie'], /HttpOnly; Secure; SameSite=Lax; Path=\//); const cAn = ck(v); assert.equal(await cong('/', cAn, HTML), 'qua');
  assert.deepEqual(JSON.parse((await m.goi('GET', '/api/hoc-sinh?action=toi', { cookie: cAn })).body), { ten: 'Nguyễn Văn An', lop: 5, vao: true }); assert.equal(JSON.parse((await m.goi('GET', '/api/hoc-sinh?action=toi')).body).vao, false); assert.equal((await m.vao(' VanAn ', an.mk.toUpperCase())).statusCode, 303, 'viết hoa hay thừa dấu cách vẫn vào được');
  assert.equal((await m.vao(an.tk, an2.mk)).statusCode, 401); assert.equal((await m.vao('khongco', 'abcdef')).statusCode, 401); assert.equal((await m.vao(an.tk, an.mk, { origin: 'https://xau.test' })).statusCode, 403); assert.equal((await m.vao('', '')).statusCode, 400);
  const xss = await m.vao('"><script>x', 'y', {}, '/"><b>'); assert.ok(!xss.body.includes('<script>x') && !xss.body.includes('<b>')); assert.ok(!xss.body.includes('{{'));
  const moi = () => m.goi('GET', '/api/hoc-sinh?action=lam-moi&tiep=/dau-tri', { cookie: cAn }); let t = await moi(); assert.deepEqual([t.statusCode, t.headers.location], [303, '/dau-tri']);
  await m.thay({ lam: 'khoa', id: idAn, khoa: true }); t = await moi(); assert.equal(t.statusCode, 403); assert.match(t.headers['set-cookie'], /Max-Age=0/); assert.match(t.body, /đang bị khóa/); assert.equal((await m.vao(an.tk, an.mk)).statusCode, 403);
  await m.thay({ lam: 'khoa', id: idAn, khoa: false }); assert.equal((await moi()).statusCode, 303);
  const d = await m.thay({ lam: 'mat-khau', id: idAn }); assert.equal((await moi()).statusCode, 403, 'đổi mật khẩu thì máy cũ bị đăng xuất'); assert.equal((await m.vao(an.tk, an.mk)).statusCode, 401); assert.equal((await m.vao(an.tk, d.cap[0].mk)).statusCode, 303);
  await m.thay({ lam: 'xoa', id: idAn }); assert.equal((await moi()).statusCode, 403); assert.equal((await m.vao(an.tk, d.cap[0].mk)).statusCode, 401); assert.equal((await m.thay({ lam: 'xoa', id: idAn })).s, 404);
  const ra = await m.goi('POST', '/api/hoc-sinh?action=ra', { cookie: cAn }); assert.equal(ra.headers.location, '/dang-nhap'); assert.ok(ra.headers['set-cookie'].length === 2 && ra.headers['set-cookie'].every((x) => /=; .*Max-Age=0/.test(x)), 'đăng xuất xóa cả phiên giáo viên trên máy');
  const hai = r.ds[1].id; m.truocGhi = () => m.thay({ lam: 'mat-khau', id: hai }); assert.equal((await m.thay({ lam: 'mat-khau', id: hai })).s, 409, 'hai máy cùng cấp mật khẩu: máy sau phải biết');
  m.truocGhi = () => m.thay({ lam: 'them', lop: 7, ten: ['Máy Khác'] }); await m.thay({ lam: 'them', lop: 7, ten: ['Máy Này'] }); assert.deepEqual(m.du.ds.filter((h) => h.lop === 7).map((h) => h.ten).sort(), ['Máy Khác', 'Máy Này'], 'hai máy cùng thêm không mất ai');
});

test('gõ sai nhiều lần: khóa đúng tài khoản đó, bạn khác chung mạng vẫn vào; kho hỏng', async () => {
  const m = may(), r = await m.thay({ lam: 'them', lop: 6, ten: ['Bạn Một', 'Bạn Hai'] }), [a, b] = r.cap; for (let i = 0; i < 8; i++) assert.equal((await m.vao(a.tk, 'saisai')).statusCode, 401);
  assert.equal((await m.vao(a.tk, a.mk)).statusCode, 429); const c2 = await m.thay({ lam: 'mat-khau', id: r.ds[0].id }); assert.equal((await m.vao(a.tk, c2.cap[0].mk)).statusCode, 303, 'cấp mật khẩu mới thì vào được ngay'); const v = await m.vao(b.tk, b.mk); assert.equal(v.statusCode, 303); m.hong = true;
  assert.equal((await m.vao(b.tk, b.mk)).statusCode, 503); assert.equal((await m.goi('GET', '/api/hoc-sinh?action=lam-moi', { cookie: ck(v) })).statusCode, 303, 'kho hỏng tạm thời thì bạn mới vào vẫn học tiếp'); assert.equal((await m.thay({ lam: 'them', lop: 6, ten: ['X Y'] })).s, 503);
  const cu = `__Host-hoc_sinh=${await taoPhien({ id: 'x', v: 1, ten: 'x', lop: 6 }, bayGio() - 90000)}`; assert.equal((await m.goi('GET', '/api/hoc-sinh?action=lam-moi', { cookie: cu })).statusCode, 503);
});

test('học sinh giữ tab mở: API hỏi lại kho sau 15 phút; kho hỏng không gia hạn mãi', async () => {
  const h = { id: 'a1', v: 1, ten: 'An', lop: 5, khoa: false }, T0 = bayGio(), ck2 = async (kt, xm) => `__Host-hoc_sinh=${await taoPhien(h, kt, xm)}`, res = () => ({ h: {}, setHeader(k, v) { this.h[k] = v; } });
  let ds = [h], lan = 0; const kho = { async doc() { lan++; if (!ds) throw Error('hỏng'); return { du: { ds } }; } }, hoi = async (c, r = res()) => [!!await hocSinhCon({ headers: { cookie: c } }, r, kho), r.h['Set-Cookie']];
  assert.deepEqual(await hoi(await ck2(T0 - 60)), [true, undefined]); assert.equal(lan, 0); let [co, moi] = await hoi(await ck2(T0 - 1000)); assert.ok(co && lan === 1 && (await docPhien(moi)).kt >= T0);
  for (const x of [[{ ...h, khoa: true }], [{ ...h, v: 2 }], []]) { ds = x; [co, moi] = await hoi(await ck2(T0 - 1000)); assert.equal(co, false); assert.match(moi, /Max-Age=0/); }
  ds = null; [co, moi] = await hoi(await ck2(T0 - 1000, T0 - 80000)); assert.equal(co, true); assert.equal((await docPhien(moi)).xm, T0 - 80000, 'lần xác nhận thật phải giữ nguyên'); await assert.rejects(hoi(await ck2(T0 - 1000, T0 - 90000)));
});

test('danh sách tên và tên đăng nhập', () => {
  assert.deepEqual(tachTen('1. Nguyễn Văn An\r\n2\tTrần  Bình \n\n - \nLê Hoa'), ['Nguyễn Văn An', 'Trần Bình', '-', 'Lê Hoa']); const s = new Set(); assert.deepEqual(['Đặng Thị Ánh', 'Ánh', 'Võ Thị Ánh'].map((t) => taoTk(t, s)), ['thianh', 'anh', 'thianh2']);
  const k = { schema: 1, ds: [] }; assert.equal(locMoi(k, { lop: 5, ten: ['-'] }).status, 400); assert.equal(locMoi(k, { lop: 5, ten: Array(61).fill('A') }).status, 400); assert.equal(locMoi(k, { lop: 5, ten: 'A' }).status, 400);
});
