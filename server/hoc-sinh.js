import { randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { isTeacherSession } from './auth.js';
import { cookieHs, docPhien, hocSinhCon, hoiKho, taoPhien, trangTiep } from './hs-phien.js';
import { khoHsRong, locMoi, suaHs, taoTk, xemHs } from '../.teacher-build/hs-domain.mjs';

const bam = promisify(scrypt), CHU = 'abcdefghkmnpqrstuvwxyz23456789'; // bỏ các chữ dễ nhìn nhầm: i, j, l, o, 0, 1
const matKhauMoi = () => Array.from({ length: 6 }, () => CHU[randomInt(CHU.length)]).join('');
const bamMoi = async (mk) => { const muoi = randomBytes(16).toString('hex'); return { muoi, bam: (await bam(mk, muoi, 64)).toString('hex') }; };
const thoat = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** kho: { doc() -> { du, etag }, ghi(du, etag) -> true, hoặc false nếu máy khác vừa ghi }. trangVao(): HTML trang đăng nhập. */
export function taoHocSinh(kho, trangVao) {
  const sai = new Map(); // đếm lần gõ sai trong bộ nhớ, theo từng máy và từng tài khoản
  const dem = (k, now) => { const x = sai.get(k); return x && x.den > now ? x.n : 0; };
  const them = (k, now) => { const x = sai.get(k); sai.set(k, x && x.den > now ? { n: x.n + 1, den: x.den } : { n: 1, den: now + 15 * 60000 }); };
  const docKho = async () => { const { du, etag } = await kho.doc(); return { k: du ?? khoHsRong(), etag }; };
  async function sua(lam) { // đọc, sửa, ghi; máy khác vừa ghi thì làm lại trên bản mới
    for (let lan = 0; lan < 4; lan++) { const { k, etag } = await docKho(), kq = await lam(k); if (kq.status !== 200) return kq; if (await kho.ghi(kq.kho, etag)) return { ...kq, ds: xemHs(kq.kho) }; }
    return { status: 409, error: 'Có máy khác đang lưu cùng lúc. Hãy thử lại.' };
  }
  async function than(req, max) {
    let x = req.body;
    if (!x) { const c = []; let n = 0; for await (const p of req) { n += Buffer.byteLength(p); if (n > max) return null; c.push(Buffer.from(p)); } x = Buffer.concat(c).toString('utf8'); }
    return x;
  }
  return async function xuLy(req, res) {
    const host = req.headers.host, url = new URL(req.url, `https://${host}`), action = url.searchParams.get('action'), tiep = trangTiep(url.searchParams.get('tiep'));
    res.setHeader('Cache-Control', 'private, no-store, max-age=0'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie');
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const json = (status, v) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(v)); };
    const di = (noi) => { res.statusCode = 303; res.setHeader('Location', noi); res.end(); };
    const vao = (status, loi = '', ve = tiep, tk = '') => {
      res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
      res.end(trangVao().replace('{{ERROR}}', () => thoat(loi)).replace('{{TIEP}}', () => thoat(ve)).replace('{{TK}}', () => thoat(tk)));
    };
    const laJson = !!req.headers['content-type']?.startsWith('application/json') || url.searchParams.get('view') === 'teacher';
    try {
      if (!process.env.TEACHER_SESSION_SECRET || process.env.TEACHER_SESSION_SECRET.length < 32) return json(503, { error: 'Đăng nhập chưa được cấu hình.' });
      const phien = await docPhien(req.headers.cookie);
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (url.searchParams.get('view') === 'teacher') return await isTeacherSession(req) ? json(200, { ds: xemHs((await docKho()).k) }) : json(401, { error: 'Vui lòng đăng nhập giáo viên.' });
        if (action === 'toi') { const p = await hocSinhCon(req, res, kho); return json(200, { ten: p?.ten ?? '', lop: p?.lop ?? 0, vao: !!p || await isTeacherSession(req) }); }
        if (action === 'lam-moi' && phien) {
          const k = await hoiKho(kho, phien); res.setHeader('Set-Cookie', k.cookie ?? cookieHs('', 0)); return k.cookie ? di(tiep) : vao(403, k.loi);
        }
        return phien && action !== 'lam-moi' ? di(tiep) : vao(200);
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, HEAD, POST'); return json(405, { error: 'Phương thức không hợp lệ.' }); }
      const ngoai = req.headers.origin !== `https://${host}` || req.headers['sec-fetch-site'] === 'cross-site';
      if (laJson) { // giáo viên quản lý tài khoản
        if (!await isTeacherSession(req)) return json(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
        if (ngoai) return json(403, { error: 'Yêu cầu không hợp lệ.' });
        let x = await than(req, 50000); if (x === null) return json(413, { error: 'Danh sách quá dài.' }); if (typeof x === 'string') x = JSON.parse(x);
        let cap = [], boQua = [], kq;
        if (x?.lam === 'them') kq = await sua(async (k) => {
          const r = locMoi(k, x); if (r.status !== 200) return r; const co = new Set(k.ds.map((h) => h.tk)); boQua = r.boQua;
          cap = r.moi.map((m) => ({ ...m, tk: taoTk(m.ten, co), mk: matKhauMoi() })); const tao = new Date().toISOString();
          const moi = await Promise.all(cap.map(async ({ ten, lop, tk, mk }) => ({ id: randomUUID().slice(0, 13), tk, ten, lop, ...await bamMoi(mk), khoa: false, v: 1, tao })));
          return { status: 200, kho: { schema: 1, ds: [...k.ds, ...moi] } };
        });
        else if (x?.lam === 'mat-khau') { const mk = matKhauMoi(), b = await bamMoi(mk); let v0; kq = await sua((k) => { const v = k.ds.find((h) => h.id === x.id)?.v; v0 ??= v; return v !== undefined && v !== v0 ? { status: 409, error: 'Máy khác vừa cấp mật khẩu mới cho em này. Dùng mật khẩu đó, hoặc bấm cấp lại lần nữa.' } : suaHs(k, x.id, (h) => { cap = [{ ten: h.ten, lop: h.lop, tk: h.tk, mk }]; return { ...h, ...b, v: h.v + 1 }; }); }); }
        else if (x?.lam === 'khoa') kq = await sua((k) => suaHs(k, x.id, (h) => ({ ...h, khoa: !!x.khoa })));
        else if (x?.lam === 'xoa') kq = await sua((k) => suaHs(k, x.id, () => null));
        else kq = { status: 400, error: 'Không rõ yêu cầu.' };
        return kq.status === 200 ? json(200, { ds: kq.ds, cap, boQua }) : json(kq.status, { error: kq.error });
      }
      if (action === 'ra') { if (ngoai) return vao(403, 'Yêu cầu không hợp lệ.'); res.setHeader('Set-Cookie', [cookieHs('', 0), '__Host-teacher_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0']); return di('/dang-nhap'); } // xóa cả phiên giáo viên nếu thầy cô từng đăng nhập nhờ trên máy này
      let f = await than(req, 4096); if (f === null) return vao(413, 'Dữ liệu gửi lên quá dài.'); if (typeof f === 'string') f = Object.fromEntries(new URLSearchParams(f));
      const chu = (v) => typeof v === 'string' ? v : '', tk = chu(f?.tk).trim().toLowerCase(), mk = chu(f?.mk).trim().toLowerCase(), ve = trangTiep(f?.tiep);
      if (ngoai) return vao(403, 'Trang đăng nhập đã cũ. Hãy nhập lại.', ve, tk.slice(0, 40)); if (!tk || !mk || tk.length > 40 || mk.length > 60) return vao(400, 'Hãy nhập đủ tài khoản và mật khẩu.', ve, tk.slice(0, 40));
      // cả lớp chung một mạng nên đếm riêng từng tài khoản, chỉ chặn cả máy khi sai rất nhiều
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim(), now = Date.now(), h = (await docKho()).k.ds.find((y) => y.tk === tk), rieng = `${ip}|${tk}|${h?.v}`; // có số lần đổi mật khẩu: cấp mật khẩu mới là đếm lại từ đầu
      for (const [i, y] of sai) if (y.den <= now) sai.delete(i);
      if (dem(rieng, now) >= 8 || dem(ip, now) >= 300) { res.setHeader('Retry-After', '900'); return vao(429, 'Nhập sai quá nhiều lần. Đợi 15 phút rồi thử lại, hoặc nhờ thầy cô cấp lại mật khẩu.', ve, tk); }
      const thu = await bam(mk, h?.muoi ?? 'khong-co', 64), dung = !!h && timingSafeEqual(thu, Buffer.from(h.bam, 'hex'));
      if (!dung) { them(rieng, now); them(ip, now); return vao(401, 'Tài khoản hoặc mật khẩu chưa đúng. Hãy thử lại.', ve, tk); }
      if (h.khoa) return vao(403, 'Tài khoản này đang bị khóa. Hãy hỏi thầy cô.', ve, tk);
      sai.delete(rieng); res.setHeader('Set-Cookie', cookieHs(await taoPhien(h))); return di(ve);
    } catch (e) {
      if (e instanceof SyntaxError) return json(400, { error: 'Dữ liệu không hợp lệ.' });
      console.error('Student account request failed', e?.name); const m = 'Chưa kết nối được danh sách tài khoản. Hãy thử lại sau ít phút.';
      return laJson ? json(503, { error: m }) : vao(503, m);
    }
  };
}
