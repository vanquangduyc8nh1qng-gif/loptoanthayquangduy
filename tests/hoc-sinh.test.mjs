import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SignJWT } from 'jose';
import middleware, { config } from '../middleware.js';
import { HS_TOI_DA, taoHocSinh } from '../server/hoc-sinh.js';
import { isTeacherSession } from '../server/auth.js';
import { bayGio, docPhien, hocSinhCon, taoPhien, trangTiep } from '../server/hs-phien.js';

const SECRET = randomBytes(48).toString('base64url'), G = 'https://lop.test';
process.env.TEACHER_USERNAME = 'thay-thu'; process.env.TEACHER_SESSION_SECRET = SECRET; process.env.TEACHER_PASSWORD_HASH = 'muoi:' + scryptSync('matkhauthay', 'muoi', 64).toString('hex');
const jwt = (x, iss, aud, key = SECRET) => new SignJWT(x).setProtectedHeader({ alg: 'HS256' }).setSubject(x.sub ?? 'thay-thu').setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(key));
const THAY = `__Host-teacher_session=${await jwt({ role: 'teacher' }, 'quangduy-teacher', 'teacher')}`;
const khop = new RegExp(`^${config.matcher[0]}$`);
/** Đi qua cổng như trên Vercel. Trả về 'qua', 'dang-nhap', 'lam-moi' hoặc mã lỗi. */
const cong = async (p, cookie = '', h = {}, method = 'GET') => {
  if (!khop.test(p.split('?')[0])) return 'ngoai-cong';
  const r = await middleware(new Request(G + p, { method, headers: { cookie, ...h } })); if (r.headers.get('x-middleware-next')) return 'qua';
  const l = r.headers.get('location'); return !l ? r.status : l.startsWith('/dang-nhap?') ? 'dang-nhap' : l.startsWith('/nhap-ma?') ? 'nhap-ma' : l.startsWith('/api/hoc-sinh?action=lam-moi') ? 'lam-moi' : l;
};
const HTML = { accept: 'text/html' };
function may() {
  let du = null, ma = 0; const m = { hong: false, truocGhi: null, get du() { return du; }, set du(x) { du = x; ma++; } };
  const xl = taoHocSinh({ async doc() { if (m.hong) throw Error('hỏng'); return { du: structuredClone(du), etag: ma || null }; }, async ghi(x, e) { if (m.truocGhi) { const f = m.truocGhi; m.truocGhi = null; await f(); } if ((e ?? 0) !== ma) return false; du = structuredClone(x); ma++; return true; } }, () => readFileSync('.teacher-build/dang-nhap.html', 'utf8'));
  m.goi = async (method, url, { cookie = '', body, ...h } = {}) => { const res = { statusCode: 200, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(t = '') { this.body = t; } }; await xl({ method, url, body, headers: { host: 'lop.test', origin: G, cookie, 'x-forwarded-for': '192.0.2.1', ...h } }, res); return res; };
  m.thay = async (body, h = {}) => { const r = await m.goi('POST', '/api/hoc-sinh?view=teacher', { cookie: THAY, 'content-type': 'application/json', body, ...h }); return { s: r.statusCode, ...JSON.parse(r.body) }; };
  m.gui = (trang, x, h = {}) => m.goi('POST', `/api/hoc-sinh?trang=${trang}`, { body: new URLSearchParams({ tiep: '/', ...x }).toString(), 'content-type': 'application/x-www-form-urlencoded', ...h });
  m.dk = (tk, x = {}, h) => m.gui('dang-ky', { ten: 'Nguyễn Văn An', lop: '5', tk, mk: 'Bimat-123', mk2: 'Bimat-123', ...x }, h);
  m.vao = (tk, mk = 'Bimat-123', x = {}, h) => m.gui('dang-nhap', { tk, mk, ...x }, h);
  m.ma = (c, x, h = {}) => m.gui('nhap-ma', { ma: x }, { cookie: c, ...h });
  m.dat = (x, goc = du?.ma?.luc ?? '') => m.thay({ lam: 'ma', ma: x, goc });
  return m;
}
const ck = (r) => r.headers['set-cookie'].split(';')[0];

test('cổng: chưa đăng nhập thì không tải được gì, kể cả gõ thẳng đường dẫn', async () => {
  for (const p of ['/', '/index.html', '/dau-tri', '/dau-tri?de=abc', '/dau-tri/index.html', '/dau-tri/kho-them.js', '/%64au-tri', '/dau-tri/anh/../index.html', '/dau-tri/anh/..%2findex.html', '/dang-nhap/', '/giao-vienx', '/dang-ky/', '/nhap-max', '/api/hoc-sinh/x']) assert.equal(await cong(p, '', HTML), p.startsWith('/api/') ? 401 : 'dang-nhap', p);
  for (const p of ['/dau-tri/dau.js', '/dau-tri/cauhoi.js', '/dau-tri/kho-hk.js', '/dau-tri/kho-them.js', '/mau/de-mau.docx', '/khac.png', '/404.html', '/api/nop', '/api/nop?view=teacher', '/api/de']) assert.equal(await cong(p), 401, p);
  for (const p of ['/', '/dau-tri', '/dau-tri?de=abc']) assert.equal(await cong(p), 'dang-nhap', 'máy đọc liên kết ' + p); assert.equal(await cong('/', '', undefined, 'POST'), 401);
  assert.equal(await cong('/', '', HTML, 'POST'), 401);
  for (const p of ['/dang-nhap', '/dang-ky', '/quen-mat-khau', '/nhap-ma', '/giao-vien', '/api/teacher', '/api/hoc-sinh', '/favicon.svg', '/bieu-tuong.png', '/chia-se.png', '/dau-tri/anh/nen_rung.webp']) assert.equal(await cong(p), 'ngoai-cong', p);
});

const PH = { id: 'a', v: 1, ten: 'Nguyễn Văn An', lop: 5, ma: 'm1' }, C = (t) => `__Host-hoc_sinh=${t}`;
test('cổng: phải có cả tài khoản lẫn mã; phiên giả hoặc sai loại thì không vào được', async () => {
  const that = C(await taoPhien(PH)), chua = C(await taoPhien({ ...PH, ma: '' }));
  assert.equal(await cong('/', that, HTML), 'qua'); assert.equal(await cong('/api/nop', that), 'qua'); assert.equal(await cong('/', THAY, HTML), 'qua');
  for (const p of ['/', '/dau-tri', '/index.html']) assert.equal(await cong(p, chua, HTML), 'nhap-ma', 'có tài khoản mà chưa nhập mã'); for (const p of ['/api/nop', '/api/de', '/dau-tri/kho-them.js', '/dau-tri/dau.js']) assert.equal(await cong(p, chua), 401, p);
  assert.equal(await cong('/dau-tri', C(await taoPhien(PH, bayGio() - 2000)), HTML), 'lam-moi', 'quá 30 phút thì hỏi lại kho'); assert.equal(await cong('/api/nop', C(await taoPhien(PH, bayGio() - 2000))), 'qua'); assert.equal(await cong('/dau-tri/dau.js', C(await taoPhien(PH, bayGio() - 3700))), 401);
  const x = { sub: 'a', v: 1, ma: 'm1', kt: bayGio(), xm: bayGio() }, gia = [await jwt(x, 'quangduy-hoc-sinh', 'hoc-sinh-v2', 'k'.repeat(64)), await jwt(x, 'quangduy-hoc-sinh', 'hoc-sinh'), await jwt(x, 'quangduy-teacher', 'teacher'), that.slice(16, -3) + 'abc', `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from(JSON.stringify({ ...x, iss: 'quangduy-hoc-sinh', aud: 'hoc-sinh-v2' })).toString('base64url')}.`, 'rác'];
  for (const t of gia) assert.equal(await cong('/', C(t), HTML), 'dang-nhap');
  assert.equal(await isTeacherSession({ headers: { cookie: `__Host-teacher_session=${that.slice(16)}` } }), false, 'phiên học sinh không dùng làm phiên giáo viên được');
  for (const [a, b] of [['/dau-tri?de=ab12', '/dau-tri?de=ab12'], ['//xau.test', '/'], ['/\\xau.test', '/'], ['https://xau.test', '/'], ['/api/teacher?action=logout', '/'], ['/nhap-ma', '/'], [null, '/'], ['/"><script>', '/']]) assert.equal(trangTiep(a), b);
});

test('đăng ký → nhập mã → vào học; máy khác đăng nhập không phải nhập mã lại', async () => {
  const m = may(); await m.dat('Toán Lớp 5A'); let r = await m.dk('Vân An', {}, {}); assert.equal(r.statusCode, 303); assert.equal(r.headers.location, '/nhap-ma'); assert.match(r.headers['set-cookie'], /HttpOnly; Secure; SameSite=Lax; Path=\//);
  const c = ck(r); assert.equal(await cong('/', c, HTML), 'nhap-ma'); assert.equal(m.du.ds[0].tk, 'vanan'); assert.ok(!JSON.stringify(m.du).includes('Bimat')); r = await m.goi('GET', '/nhap-ma?tiep=%2Fdau-tri', { cookie: c }); assert.equal(r.statusCode, 200); assert.match(r.body, /value="\/dau-tri"/); assert.ok(!r.body.includes('{{'));
  for (const [x, s] of [['toanlop5', 401], ['', 400]]) { r = await m.ma(c, x); assert.equal(r.statusCode, s); assert.ok(!r.headers['set-cookie'] && !r.body.includes('toanlop5a')); }
  assert.equal((await m.ma('', 'toanlop5a')).statusCode, 403, 'chưa đăng nhập thì mã đúng cũng không vào'); r = await m.gui('nhap-ma', { ma: ' TOÁN lop5A', tiep: '/dau-tri?de=x1' }, { cookie: c }); assert.deepEqual([r.statusCode, r.headers.location], [303, '/dau-tri?de=x1']); assert.equal(await cong('/', ck(r), HTML), 'qua');
  r = await m.vao(' VanAn '); assert.equal(r.headers.location, '/'); assert.equal(await cong('/', ck(r), HTML), 'qua'); const d = ck(r); for (const [a, b] of [['vanan', 'bimat-123'], ['vanan', 'sai'], ['khongco', 'Bimat-123']]) { r = await m.vao(a, b); assert.equal(r.statusCode, 401); assert.ok(!r.headers['set-cookie']); }
  const toi = async (k) => JSON.parse((await m.goi('GET', '/api/hoc-sinh?action=toi', { cookie: k })).body); assert.deepEqual([await toi(d), await toi(c), await toi(''), await toi(THAY + '; ' + d)], [{ id: m.du.ds[0].id, ten: 'Nguyễn Văn An', lop: 5, vao: true }, { id: '', ten: '', lop: 0, vao: false }, { id: '', ten: '', lop: 0, vao: false }, { id: '', ten: '', lop: 0, vao: true }]);
  for (const [p, k, l] of [['/dang-nhap', d, '/'], ['/dang-ky', c, '/nhap-ma'], ['/nhap-ma', d, '/'], ['/nhap-ma', '', '/dang-nhap']]) assert.equal((await m.goi('GET', p, { cookie: k })).headers.location, l, p);
  const ra = await m.goi('POST', '/api/hoc-sinh?action=ra', { cookie: d }); assert.equal(ra.headers.location, '/dang-nhap'); assert.ok(ra.headers['set-cookie'].filter((x) => /=; .*Max-Age=0/.test(x)).length === 2); const ho = ra.headers['set-cookie'].find((x) => x.startsWith('__Host-hoc_sinh_ra=')).split(';')[0]; assert.equal(await cong('/', `${d}; ${ho}`, HTML), 'dang-nhap', 'phiên cũ được tab khác gia hạn trễ cũng không sống lại'); await new Promise((r) => setTimeout(r, 3)); assert.equal(await cong('/', `${ck(await m.vao('vanan'))}; ${ho}`, HTML), 'qua');
});

test('đăng ký: kiểm dữ liệu, trùng tên, chống chèn mã, yêu cầu từ web khác', async () => {
  const m = may(); for (const [tk, x] of [['abc'], ['a'.repeat(25)], ['an<b>x'], ['vanan', { ten: ' ' }], ['vanan', { ten: '123' }], ['vanan', { lop: '2' }], ['vanan', { lop: '' }], ['vanan', { mk: '12345', mk2: '12345' }], ['vanan', { mk2: 'khac-123' }], ['vanan1', { mk: 'VanAn1', mk2: 'VanAn1' }]]) assert.equal((await m.dk(tk, x)).statusCode, 400, tk + JSON.stringify(x));
  assert.equal(m.du, null); assert.equal((await m.dk('vanan', {}, { origin: 'https://xau.test' })).statusCode, 403); assert.equal((await m.dk('vanan')).statusCode, 303); assert.equal((await m.dk('Văn An')).statusCode, 409); assert.equal((await m.dk('thay-thu')).statusCode, 409, 'không cho trùng tên tài khoản giáo viên');
  const r = await m.dk('x', { ten: '"><script>x', mk: 'lo-mat-khau', tiep: '/"><b>' }); assert.ok(!r.body.includes('<script>') && !r.body.includes('<b>"') && !r.body.includes('lo-mat-khau')); assert.match(r.body, /value="x"/, 'giữ lại phần đã gõ');
  assert.equal((await m.ma(ck(await m.dk('binhan')), 'gido')).statusCode, 403, 'thầy cô chưa đặt mã'); const n = may(); await Promise.all(Array.from({ length: 40 }, (_, i) => n.dk('hocsinh' + i))).then((a) => assert.ok(a.every((x) => x.statusCode === 303))); assert.equal(n.du.ds.length, 40, 'cả lớp đăng ký cùng lúc');
  const day = may(), h = (i, vao, tao) => ({ id: 'i' + i, tk: 'hs' + i, ten: 'A', lop: 5, muoi: 'x', bam: '', khoa: false, v: 1, vao, quen: '', tao }); const cu = new Date(Date.now() - 2 * 86400000).toISOString(); day.du = { schema: 2, ma: null, ds: Array.from({ length: HS_TOI_DA }, (_, i) => h(i, 'm', cu)) }; assert.equal((await day.dk('emmoi')).statusCode, 503); day.du = { ...day.du, ds: day.du.ds.map((x, i) => i < 3 ? { ...x, vao: '' } : x) }; assert.equal((await day.dk('emmoi')).statusCode, 303); assert.equal(day.du.ds.length, HS_TOI_DA - 2, 'đầy thì chỉ bỏ tài khoản cũ chưa từng nhập mã');
});

test('quên mật khẩu: báo thầy cô, thầy cô cấp mật khẩu mới', async () => {
  const m = may(); await m.dat('toan5a'); const c0 = ck(await m.dk('vanan')), c = ck(await m.ma(c0, 'toan5a')); assert.equal((await m.gui('quen-mat-khau', { tk: 'ainhi' })).statusCode, 404); const r = await m.gui('quen-mat-khau', { tk: 'VanAn' }); assert.equal(r.statusCode, 200); assert.match(r.body, /Đã báo thầy cô/); assert.ok(!r.headers['set-cookie']); const luc = m.du.ds[0].quen; await m.gui('quen-mat-khau', { tk: 'vanan' }); assert.equal(m.du.ds[0].quen, luc);
  assert.equal((await m.vao('vanan')).statusCode, 303, 'báo quên không làm hỏng mật khẩu cũ'); const id = m.du.ds[0].id; for (let i = 0; i < 8; i++) await m.vao('vanan', 'sai-' + i); assert.equal((await m.vao('vanan')).statusCode, 429);
  const k = await m.thay({ lam: 'mat-khau', id, v: 1 }); assert.equal(k.s, 200); assert.match(k.cap.mk, /^[a-z2-9]{8}$/); assert.equal(k.ds[0].quen, ''); assert.ok(!/bam|muoi/.test(JSON.stringify(k))); assert.equal((await m.vao('vanan')).statusCode, 401); assert.equal((await m.vao('vanan', k.cap.mk)).headers.location, '/', 'mật khẩu mới vào được ngay, không phải nhập mã lại');
  assert.equal((await m.goi('GET', '/api/hoc-sinh?action=lam-moi', { cookie: c })).statusCode, 403, 'máy cũ phải đăng nhập lại'); await m.gui('quen-mat-khau', { tk: 'vanan' }); assert.equal((await m.thay({ lam: 'bo-qua', id, quen: luc })).s, 409, 'tab cũ không xóa được yêu cầu mới'); assert.equal((await m.thay({ lam: 'bo-qua', id, quen: m.du.ds[0].quen })).ds[0].quen, ''); assert.equal((await m.thay({ lam: 'mat-khau', id, v: 1 })).s, 409, 'hai tab cùng cấp thì chỉ một tab được');
});

test('giáo viên: đặt và đổi mã, khóa, xóa; người khác không gọi được', async () => {
  const m = may(); for (const h of [{ cookie: '' }, { cookie: C(await taoPhien(PH)) }]) assert.equal((await m.thay({ lam: 'ma', ma: 'abcd', goc: '' }, h)).s, 401); assert.equal((await m.goi('GET', '/api/hoc-sinh?view=teacher')).statusCode, 401); assert.equal((await m.thay({ lam: 'ma', ma: 'abcd', goc: '' }, { origin: 'https://xau.test' })).s, 403);
  for (const x of ['', 'abc', 'a'.repeat(41), '<b>abc', 'ab"cd']) assert.equal((await m.dat(x)).s, 400, x); let r = await m.dat('toan5a'); assert.deepEqual([r.s, r.ma, r.trung], [200, 'toan5a', false]); assert.equal((await m.dat('makhac', 'cu-roi')).s, 409, 'máy khác vừa đổi thì không đè'); assert.equal((await m.dat('matkhauthay')).trung, true, 'phải cảnh báo khi trùng mật khẩu giáo viên'); assert.equal((await m.dat('Mật Khẩu Thầy')).s, 400, 'viết khác đi vẫn là mã cũ'); const cu = process.env.TEACHER_PASSWORD_HASH; process.env.TEACHER_PASSWORD_HASH = 'muoi:' + scryptSync('MatKhauHoa', 'muoi', 64).toString('hex'); assert.equal((await m.dat('MatKhauHoa')).trung, true); process.env.TEACHER_PASSWORD_HASH = cu; assert.equal(JSON.parse((await m.goi('GET', '/api/hoc-sinh?view=teacher', { cookie: THAY })).body).trung, false, 'đổi mật khẩu rồi thì hết cảnh báo'); await m.dat('toan5a');
  const c = ck(await m.ma(ck(await m.dk('vanan')), 'toan5a')), id = m.du.ds[0].id, moi = () => m.goi('GET', '/api/hoc-sinh?action=lam-moi&tiep=/dau-tri', { cookie: c }); let t = await moi(); assert.deepEqual([t.statusCode, t.headers.location], [303, '/dau-tri']); assert.equal((await m.thay({})).ds, undefined);
  await m.dat('toan6b'); t = await moi(); assert.equal(t.statusCode, 403); assert.match(t.body, /đã đổi/); const c2 = ck(t); assert.equal(await cong('/', c2, HTML), 'nhap-ma', 'vẫn đăng nhập, chỉ phải nhập mã mới'); assert.equal((await m.ma(c2, 'toan5a')).statusCode, 401); assert.equal((await m.ma(c2, 'toan6b')).statusCode, 303);
  await m.thay({ lam: 'khoa', id, khoa: true }); assert.match((await moi()).body, /bị khóa/); assert.equal((await m.vao('vanan')).statusCode, 403); assert.equal((await m.ma(c2, 'toan6b')).statusCode, 403); await m.thay({ lam: 'khoa', id, khoa: false }); assert.equal((await m.vao('vanan')).statusCode, 303); r = await m.thay({ lam: 'xoa', id }); assert.deepEqual(r.ds, []); assert.equal((await m.thay({ lam: 'xoa', id })).s, 404); assert.equal((await moi()).statusCode, 403);
  const e = await m.dk('hai'.repeat(2)); assert.equal(e.statusCode, 303); m.truocGhi = async () => { m.du = { ...m.du, ds: [...m.du.ds, { ...m.du.ds[0], id: 'z', tk: 'xenngang' }] }; }; await m.dk('sau-cung'); assert.deepEqual(m.du.ds.map((h) => h.tk), ['haihai', 'xenngang', 'sau-cung'], 'máy chủ khác ghi xen thì không mất dữ liệu');
});

test('dò mã thì bị chặn; đổi mã thì đếm lại; kho hỏng', async () => {
  const m = may(); await m.dat('toan5a'); const c = ck(await m.dk('vanan')), b = ck(await m.dk('binhan')); for (let i = 0; i < 15; i++) assert.equal((await m.ma(c, 'sai' + i)).statusCode, 401); assert.equal((await m.ma(c, 'toan5a')).statusCode, 429); const v = await m.ma(b, 'toan5a'); assert.equal(v.statusCode, 303); await m.dat('toan5b'); assert.equal((await m.ma(c, 'toan5b')).statusCode, 303);
  m.hong = true; assert.equal((await m.vao('vanan')).statusCode, 503); assert.equal((await m.dk('emmoi')).statusCode, 503); assert.equal((await m.goi('GET', '/api/hoc-sinh?action=lam-moi', { cookie: ck(v) })).statusCode, 303, 'kho hỏng tạm thời thì vẫn học tiếp'); assert.equal((await m.goi('GET', '/api/hoc-sinh?action=lam-moi', { cookie: C(await taoPhien(PH, bayGio() - 90000)) })).statusCode, 503); m.hong = false; assert.equal((await m.dk('emmoi')).statusCode, 303, 'kho chạy lại thì đăng ký được');
});

test('học sinh giữ tab mở: API hỏi lại kho sau 30 phút; kho hỏng không gia hạn mãi', async () => {
  const T0 = bayGio(), ck2 = async (kt, xm, ma = 'm1') => C(await taoPhien({ ...PH, ma }, kt, xm)), res = () => ({ h: {}, setHeader(k, v) { this.h[k] = v; } }), H = { id: 'a', v: 1, ten: 'An', lop: 5, khoa: false, vao: 'm1' }, D = (h, ma = { v: 'm1' }) => ({ ma, ds: h ? [{ ...H, ...h }] : [] });
  let du = D({}), lan = 0; const kho = { async doc() { lan++; if (du === 'hong') throw Error('hỏng'); return { du }; } }, hoi = async (c, r = res()) => [!!await hocSinhCon({ headers: { cookie: c } }, r, kho), r.h['Set-Cookie']];
  assert.deepEqual(await hoi(await ck2(T0 - 60)), [true, undefined]); assert.deepEqual(await hoi(await ck2(T0 - 60, T0, '')), [false, undefined]); assert.equal(lan, 0); let [co, moi] = await hoi(await ck2(T0 - 2000)); assert.ok(co && lan === 1 && (await docPhien(moi)).kt >= T0);
  for (const x of [D(null), D({ khoa: true }), D({ v: 2 }), null]) { du = x; [co, moi] = await hoi(await ck2(T0 - 2000)); assert.equal(co, false); assert.match(moi, /Max-Age=0/); } du = D({}, { v: 'm2' }); [co, moi] = await hoi(await ck2(T0 - 2000)); assert.equal(co, false); assert.equal((await docPhien(moi)).ma, '');
  du = D({}); kho.docGan = async () => ({ du, luc: T0 - 25 }); [, moi] = await hoi(await ck2(T0 - 2000)); assert.equal((await docPhien(moi)).kt, T0 - 25, 'bản đọc tạm không được cộng thêm hạn'); delete kho.docGan;
  du = 'hong'; [co, moi] = await hoi(await ck2(T0 - 2000, T0 - 80000)); assert.equal(co, true); assert.equal((await docPhien(moi)).xm, T0 - 80000, 'lần xác nhận thật phải giữ nguyên'); await assert.rejects(hoi(await ck2(T0 - 2000, T0 - 90000)));
});
