import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { SignJWT } from 'jose';
import handler from '../api/teacher.js';
import { readFileSync } from 'node:fs';

test('teacher access requires a valid server session; forms validate origin and credentials', async () => {
  const password = randomBytes(24).toString('base64url');
  const salt = randomBytes(24).toString('hex');
  const secret = randomBytes(48).toString('base64url');
  const before = { ...process.env };
  process.env.TEACHER_USERNAME = 'teacher-test';
  process.env.TEACHER_PASSWORD_HASH = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
  process.env.TEACHER_SESSION_SECRET = secret;
  const call = async (method = 'GET', url = '/giao-vien/', body, extraHeaders = {}) => {
    const res = { statusCode: 200, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(text = '') { this.body = text; } };
    await handler({ method, url, body, headers: { host: 'example.test', origin: 'https://example.test', 'x-forwarded-for': '192.0.2.1', ...extraHeaders } }, res);
    return res;
  };
  try {
    const publicHtml = readFileSync('dist/index.html', 'utf8');
    assert.ok(publicHtml.includes('Lớp Toán Thầy Quang Duy'));
    assert.ok(!publicHtml.includes('Chỉ câu “Đã duyệt” mới xuất hiện'));
    assert.ok(!publicHtml.includes('TEACHER_PASSWORD_HASH'));
    const unauth = await call();
    assert.ok(unauth.body.includes('autocomplete="current-password"'));
    assert.ok(!unauth.body.includes('<div id="root">'));
    assert.match(unauth.headers['cache-control'], /no-store/);
    // Browser form POSTs use Origin: null with no-referrer, which would make
    // our same-origin validation reject the legitimate login form.
    assert.equal(unauth.headers['referrer-policy'], 'same-origin');
    assert.equal((await call('GET', '/api/teacher?action=session')).statusCode, 401);
    assert.equal((await call('PUT')).statusCode, 405);
    assert.equal((await call('POST', '/api/teacher', { username: 'teacher-test', password }, { origin: 'https://other.test' })).statusCode, 403);
    const staleForm = await call('POST', '/api/teacher', { username: 'teacher-test', password }, { origin: 'null', 'sec-fetch-site': 'same-origin' });
    assert.equal(staleForm.statusCode, 403);
    assert.ok(staleForm.body.includes('autocomplete="current-password"'));
    assert.equal(staleForm.headers['referrer-policy'], 'same-origin');
    assert.equal((await call('POST', '/api/teacher', { username: 'teacher-test', password }, { 'sec-fetch-site': 'cross-site' })).statusCode, 403);
    assert.equal((await call('POST', '/api/teacher', { username: 'teacher-test', password: 'wrong' })).statusCode, 401);
    assert.equal((await call('POST', '/api/teacher', { username: 'wrong', password })).statusCode, 401);
    const success = await call('POST', '/api/teacher', new URLSearchParams({ username: 'teacher-test', password }).toString());
    assert.equal(success.statusCode, 303);
    const cookie = success.headers['set-cookie'].split(';')[0];
    assert.match(success.headers['set-cookie'], /HttpOnly; Secure; SameSite=Strict; Path=\//);
    const authorized = await call('GET', '/giao-vien/', undefined, { cookie });
    assert.ok(authorized.body.includes('<div id="root">'));
    assert.ok(authorized.body.includes('Chỉ câu “Đã duyệt” mới xuất hiện'));
    assert.ok(authorized.body.includes('<script nonce="'));
    assert.equal((await call('GET', '/api/teacher?action=session', undefined, { cookie })).statusCode, 200);
    const expired = await new SignJWT({ role: 'teacher' }).setProtectedHeader({ alg: 'HS256' }).setSubject('teacher-test').setAudience('teacher').setIssuer('quangduy-teacher').setIssuedAt(Math.floor(Date.now() / 1000) - 40000).setExpirationTime(Math.floor(Date.now() / 1000) - 1).sign(new TextEncoder().encode(secret));
    assert.equal((await call('GET', '/api/teacher?action=session', undefined, { cookie: `__Host-teacher_session=${expired}` })).statusCode, 401);
    const logout = await call('POST', '/api/teacher?action=logout', {}, { cookie });
    assert.equal(logout.statusCode, 303);
    assert.match(logout.headers['set-cookie'], /Max-Age=0/);
    for (let i = 0; i < 10; i++) await call('POST', '/api/teacher', { username: 'teacher-test', password: 'wrong' }, { 'x-forwarded-for': '192.0.2.2' });
    assert.equal((await call('POST', '/api/teacher', { username: 'teacher-test', password }, { 'x-forwarded-for': '192.0.2.2' })).statusCode, 429);
    delete process.env.TEACHER_SESSION_SECRET;
    assert.equal((await call()).statusCode, 503);
  } finally {
    for (const key of ['TEACHER_USERNAME', 'TEACHER_PASSWORD_HASH', 'TEACHER_SESSION_SECRET']) {
      if (before[key] === undefined) delete process.env[key]; else process.env[key] = before[key];
    }
  }
});
