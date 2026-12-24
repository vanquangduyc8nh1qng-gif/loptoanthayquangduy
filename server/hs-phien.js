import { SignJWT, jwtVerify } from 'jose';

// Phiên đăng nhập của học sinh. Dùng chung cho middleware.js và các API nên không gọi thư viện riêng của Node.
export const COOKIE_HS = '__Host-hoc_sinh', COOKIE_RA = '__Host-hoc_sinh_ra', NGAY = 24 * 60 * 60, HAN = 30 * NGAY;
/** Sau ngần này giây thì hỏi lại kho: thầy cô có thể đã khóa tài khoản hoặc đổi mã vào lớp. */
export const KIEM_LAI = 30 * 60;
const khoaKy = () => { const s = process.env.TEACHER_SESSION_SECRET; return s && s.length >= 32 ? new TextEncoder().encode(s) : null; };
export const bayGio = () => Math.floor(Date.now() / 1000);
/** Bỏ dấu, chữ hoa và khoảng trắng: "Lớp Toán 5" và "loptoan5" là một. Dùng cho mã vào lớp và tên tài khoản. */
export const chuanMa = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, '');

/**
 * Trả về phiên nếu còn hạn và đúng chữ ký, không thì null.
 * dn: lúc đăng nhập (mili giây), giữ nguyên khi gia hạn; ma: lần đặt mã mà em đã nhập đúng ('' là chưa nhập); kt: lần cuối đã thử hỏi kho; xm: lần cuối kho xác nhận thật.
 */
export async function docPhien(cookie) {
  const doc = (ten) => String(cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${ten}=`))?.slice(ten.length + 1), key = khoaKy(), token = doc(COOKIE_HS);
  if (!key || !token || token.length > 2048) return null;
  try {
    const { payload: p } = await jwtVerify(token, key, { algorithms: ['HS256'], issuer: 'quangduy-hoc-sinh', audience: 'hoc-sinh-v2' });
    if (!(p.dn > Number(doc(COOKIE_RA) || 0))) return null; // phiên từ trước lần bấm Thoát, do một tab khác gia hạn trễ mà sống lại
    return typeof p.sub === 'string' && Number.isInteger(p.kt) && Number.isInteger(p.xm) ? { id: p.sub, v: p.v, ten: String(p.ten ?? ''), lop: Number(p.lop), ma: String(p.ma ?? ''), dn: p.dn, kt: p.kt, xm: p.xm } : null;
  } catch { return null; }
}
export const taoPhien = ({ id, v, ten, lop, ma, dn = Date.now() }, kt = bayGio(), xm = kt) => new SignJWT({ v, ten, lop, ma, dn, kt, xm }).setProtectedHeader({ alg: 'HS256' })
  .setSubject(id).setIssuer('quangduy-hoc-sinh').setAudience('hoc-sinh-v2').setIssuedAt().setExpirationTime(`${HAN}s`).sign(khoaKy());
// Lax chứ không phải Strict: học sinh bấm đường dẫn thầy cô gửi qua Zalo thì vẫn còn đăng nhập.
export const cookieHs = (token, tuoi = HAN) => `${COOKIE_HS}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${tuoi}`;
/** Phần của tài khoản đưa vào phiên. Mã đã nhập mà thầy cô đổi rồi thì coi như chưa nhập. */
export const phienCua = (h, du, dn = Date.now()) => ({ dn, id: h.id, v: h.v, ten: h.ten, lop: h.lop, ma: du.ma && h.vao === du.ma.v ? h.vao : '' });
/** Hỏi lại kho. Trả về { cookie, phien } mới, hoặc { loi } để đăng xuất. Kho hỏng thì cho học tiếp tối đa một ngày kể từ lần xác nhận thật. */
export async function hoiKho(kho, phien) {
  let du, luc; try { ({ du, luc = bayGio() } = await (kho.docGan ?? kho.doc).call(kho)); } catch (e) { if (bayGio() - phien.xm > NGAY) throw e; return { phien, cookie: cookieHs(await taoPhien(phien, bayGio(), phien.xm)) }; }
  const h = du?.ds.find((y) => y.id === phien.id);
  if (!h || h.khoa || h.v !== phien.v) return { loi: h?.khoa ? 'Tài khoản này đang bị khóa. Hãy hỏi thầy cô.' : 'Tài khoản hoặc mật khẩu đã đổi. Hãy đăng nhập lại.' };
  const p = phienCua(h, du, phien.dn); return { phien: p, cookie: cookieHs(await taoPhien(p, luc)) }; // tính hạn từ lúc đọc kho thật, không phải từ lúc dùng bản đọc tạm
}
/** Dùng trong các API: trả về phiên nếu em này đã đăng nhập, đã nhập mã và còn được vào; không thì null. */
export async function hocSinhCon(req, res, kho) {
  let phien = await docPhien(req.headers.cookie); if (!phien) return null;
  if (bayGio() - phien.kt > KIEM_LAI) { const k = await hoiKho(kho, phien); res.setHeader('Set-Cookie', k.cookie ?? cookieHs('', 0)); phien = k.phien; }
  return phien?.ma ? phien : null;
}
/** Chỉ cho quay về một trang trong website này. */
export const trangTiep = (x) => typeof x === 'string' && x.length < 300 && /^\/(?![/\\])[\w\-./?=&%]*$/.test(x) && !/^\/(api|dang-nhap|dang-ky|quen-mat-khau|nhap-ma)/.test(x) ? x : '/';
