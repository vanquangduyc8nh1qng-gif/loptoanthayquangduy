import { SignJWT, jwtVerify } from 'jose';

// Phiên đăng nhập của học sinh. Dùng chung cho middleware.js và các API nên không gọi thư viện riêng của Node.
export const COOKIE_HS = '__Host-hoc_sinh', NGAY = 24 * 60 * 60, HAN = 30 * NGAY;
/** Sau ngần này giây thì hỏi lại kho xem tài khoản còn được vào không (thầy cô có thể đã khóa). */
export const KIEM_LAI = 15 * 60;
const khoaKy = () => { const s = process.env.TEACHER_SESSION_SECRET; return s && s.length >= 32 ? new TextEncoder().encode(s) : null; };
export const bayGio = () => Math.floor(Date.now() / 1000);

/** Trả về { id, v, ten, lop, kt, xm } nếu phiên còn hạn và đúng chữ ký, không thì null. kt: lần cuối đã thử hỏi kho; xm: lần cuối kho xác nhận thật. */
export async function docPhien(cookie) {
  const key = khoaKy(), token = String(cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE_HS}=`))?.slice(COOKIE_HS.length + 1);
  if (!key || !token || token.length > 2048) return null;
  try {
    const { payload: p } = await jwtVerify(token, key, { algorithms: ['HS256'], issuer: 'quangduy-hoc-sinh', audience: 'hoc-sinh' });
    return typeof p.sub === 'string' && Number.isInteger(p.kt) && Number.isInteger(p.xm) ? { id: p.sub, v: p.v, ten: String(p.ten ?? ''), lop: Number(p.lop), kt: p.kt, xm: p.xm } : null;
  } catch { return null; }
}
export const taoPhien = ({ id, v, ten, lop }, kt = bayGio(), xm = kt) => new SignJWT({ v, ten, lop, kt, xm }).setProtectedHeader({ alg: 'HS256' })
  .setSubject(id).setIssuer('quangduy-hoc-sinh').setAudience('hoc-sinh').setIssuedAt().setExpirationTime(`${HAN}s`).sign(khoaKy());
// Lax chứ không phải Strict: học sinh bấm đường dẫn thầy cô gửi qua Zalo thì vẫn còn đăng nhập.
export const cookieHs = (token, tuoi = HAN) => `${COOKIE_HS}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${tuoi}`;
/** Hỏi lại kho xem tài khoản còn được vào không. Trả về { cookie } mới, hoặc { loi } để đăng xuất. Kho hỏng thì cho học tiếp tối đa một ngày kể từ lần xác nhận thật. */
export async function hoiKho(kho, phien) {
  let ds; try { ds = (await kho.doc()).du?.ds ?? []; } catch (e) { if (bayGio() - phien.xm > NGAY) throw e; return { cookie: cookieHs(await taoPhien(phien, bayGio(), phien.xm)) }; }
  const h = ds.find((y) => y.id === phien.id);
  return h && !h.khoa && h.v === phien.v ? { cookie: cookieHs(await taoPhien(h)) } : { loi: h?.khoa ? 'Tài khoản này đang bị khóa. Hãy hỏi thầy cô.' : 'Tài khoản hoặc mật khẩu đã đổi. Hãy đăng nhập lại.' };
}
/** Dùng trong các API: học sinh này còn được đọc dữ liệu không. Quá 15 phút thì hỏi lại kho và gia hạn phiên. */
export async function hocSinhCon(req, res, kho) {
  const phien = await docPhien(req.headers.cookie); if (!phien) return null; if (bayGio() - phien.kt <= KIEM_LAI) return phien;
  const k = await hoiKho(kho, phien); res.setHeader('Set-Cookie', k.cookie ?? cookieHs('', 0)); return k.cookie ? phien : null;
}
/** Chỉ cho quay về một trang trong website này. */
export const trangTiep = (x) => typeof x === 'string' && x.length < 300 && /^\/(?![/\\])[\w\-./?=&%]*$/.test(x) && !/^\/(api|dang-nhap)/.test(x) ? x : '/';
