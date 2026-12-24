import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { SignJWT } from 'jose';
import { isTeacherSession } from '../server/auth.js';

const deriveKey = promisify(scrypt);
const COOKIE = '__Host-teacher_session';
const SESSION_SECONDS = 8 * 60 * 60;
const failures = new Map();
const digest = (text) => createHash('sha256').update(text).digest();
const html = (name) => readFileSync(join(process.cwd(), '.teacher-build', name), 'utf8');
const cookie = (value, age) => `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  // no-referrer turns Origin into "null" for browser HTML form POSTs.
  // Preserve same-origin form metadata while hiding it from other websites.
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const nonce = randomBytes(18).toString('base64');
  res.setHeader('Content-Security-Policy', `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'`);
  const sendHtml = (status, content) => { res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(content); };
  const login = (status = 200, error = '') => sendHtml(status, html('login.html').replace('{{ERROR}}', error));
  const redirect = (location) => { res.statusCode = 303; res.setHeader('Location', location); res.end(); };
  const username = process.env.TEACHER_USERNAME;
  const passwordHash = process.env.TEACHER_PASSWORD_HASH;
  const secret = process.env.TEACHER_SESSION_SECRET;
  if (!username || !passwordHash || !secret || secret.length < 32) {
    res.statusCode = 503; return res.end('Khu giáo viên chưa được cấu hình. Vui lòng liên hệ chủ website.');
  }
  const key = new TextEncoder().encode(secret);
  const host = req.headers.host;
  const url = new URL(req.url, `https://${host}`);
  const action = url.searchParams.get('action');
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') {
    res.statusCode = 405; res.setHeader('Allow', 'GET, HEAD, POST'); return res.end();
  }
  if (req.method === 'POST') {
    if (req.headers.origin !== `https://${host}` || req.headers['sec-fetch-site'] === 'cross-site') {
      return login(403, 'Trang đăng nhập đã cũ hoặc yêu cầu không xuất phát từ website này. Hãy nhập lại tài khoản và mật khẩu trong biểu mẫu bên dưới.');
    }
    if (action === 'logout') {
      res.setHeader('Set-Cookie', cookie('', 0)); return redirect('/giao-vien');
    }
    const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const now = Date.now();
    for (const [id, entry] of failures) if (entry.until <= now) failures.delete(id);
    if (failures.size > 10000) failures.delete(failures.keys().next().value);
    const failure = failures.get(ip);
    if (failure && failure.count >= 10) {
      res.setHeader('Retry-After', String(Math.ceil((failure.until - now) / 1000)));
      return login(429, 'Bạn đã thử quá nhiều lần. Vui lòng chờ 15 phút rồi đăng nhập lại.');
    }
    // Vercel parses HTML forms; also accept streams for local verification.
    let body = req.body;
    if (!body) {
      const chunks = []; let size = 0;
      for await (const chunk of req) {
        size += Buffer.byteLength(chunk);
        if (size > 4096) { res.statusCode = 413; return res.end(); }
        chunks.push(Buffer.from(chunk));
      }
      body = Buffer.concat(chunks).toString('utf8');
    }
    if (typeof body === 'string') body = Object.fromEntries(new URLSearchParams(body));
    const inputUser = typeof body?.username === 'string' ? body.username : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (inputUser.length > 100 || password.length > 256) return login(400, 'Tài khoản hoặc mật khẩu không hợp lệ.');
    const [salt, expectedHex] = passwordHash.split(':');
    if (!salt || !/^[0-9a-f]{128}$/.test(expectedHex || '')) { res.statusCode = 503; return res.end('Cấu hình đăng nhập không hợp lệ.'); }
    const actual = await deriveKey(password, salt, 64);
    const validPassword = timingSafeEqual(actual, Buffer.from(expectedHex, 'hex'));
    const validUser = timingSafeEqual(digest(inputUser), digest(username));
    if (!validPassword || !validUser) {
      failures.set(ip, { count: (failure?.count || 0) + 1, until: failure?.until || now + 15 * 60 * 1000 });
      return login(401, 'Tài khoản hoặc mật khẩu chưa đúng. Vui lòng thử lại.');
    }
    failures.delete(ip);
    const token = await new SignJWT({ role: 'teacher' }).setProtectedHeader({ alg: 'HS256' }).setSubject(username)
      .setIssuer('quangduy-teacher').setAudience('teacher').setIssuedAt().setExpirationTime(`${SESSION_SECONDS}s`).setJti(randomBytes(16).toString('hex')).sign(key);
    res.setHeader('Set-Cookie', cookie(token, SESSION_SECONDS));
    return redirect('/giao-vien#/giao-vien');
  }
  const ok = await isTeacherSession(req);
  if (action === 'session') {
    res.statusCode = ok ? 200 : 401;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ authenticated: ok }));
  }
  if (!ok) return login();
  return sendHtml(200, html('index.html').replace('<script>', `<script nonce="${nonce}">`));
}
