import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { isTeacherSession } from './auth.js';
import { COOKIE_RA, chuanMa, cookieHs, docPhien, hocSinhCon, hoiKho, phienCua, taoPhien, trangTiep } from './hs-phien.js';

const bam = promisify(scrypt), gon = (s) => createHash('sha256').update(s).digest(), CHU = 'abcdefghkmnpqrstuvwxyz23456789'; // bỏ các chữ dễ nhìn nhầm: i, j, l, o, 0, 1
const matKhauMoi = () => Array.from({ length: 8 }, () => CHU[randomInt(CHU.length)]).join('');
const chuanMk = (s) => s.normalize('NFC').trim(), bamMoi = async (mk) => { const muoi = randomBytes(16).toString('hex'); return { muoi, bam: (await bam(mk, muoi, 64)).toString('hex') }; };
const thoat = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const chuanTen = (s) => s.normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, ' ').replace(/\s+/g, ' ').trim();
const ngu = (ms) => new Promise((r) => setTimeout(r, ms)), NGAY_MS = 86400000;
export const HS_TOI_DA = 600;
const rong = () => ({ schema: 2, ma: null, ds: [] });
/** Mã vào lớp có trùng mật khẩu giáo viên không: nếu trùng thì học sinh nào cũng vào được Góc giáo viên. */
async function trungMatKhau(ma) {
  const [muoi, hex] = String(process.env.TEACHER_PASSWORD_HASH || '').split(':'); if (!muoi || !/^[0-9a-f]{128}$/.test(hex || '')) return false;
  return timingSafeEqual(await bam(ma, muoi, 64), Buffer.from(hex, 'hex'));
}
const dauMk = () => gon(String(process.env.TEACHER_PASSWORD_HASH)).toString('hex').slice(0, 16); // nhận ra mật khẩu giáo viên đã đổi hay chưa

// ----- Bốn trang của học sinh -----
const o = (ten, nhan, gia = '', them = '') => `<label class="field" for="${ten}">${nhan}<input id="${ten}" name="${ten}" value="${thoat(gia)}" required ${them}></label>`;
const TK = 'autocomplete="username" maxlength="40" autocapitalize="none" autocorrect="off" spellcheck="false"', MK = (moi) => `type="password" maxlength="60" autocomplete="${moi ? 'new' : 'current'}-password"`;
const TRANG = {
  'dang-nhap': { de: 'Đăng nhập', phu: 'Đăng nhập tài khoản học sinh của em', nut: 'Đăng nhập',
    o: (g) => o('tk', 'Tài khoản', g.tk, TK) + o('mk', 'Mật khẩu', '', MK()), cuoi: (l) => `<p class="meta"><a href="${l('quen-mat-khau')}">Quên mật khẩu?</a></p><p class="meta">Chưa có tài khoản?</p><a class="nut-phu" href="${l('dang-ky')}">Đăng ký tài khoản</a>` },
  'dang-ky': { de: 'Đăng ký tài khoản', phu: 'Dành cho học sinh lớp 3 đến lớp 9', nut: 'Đăng ký',
    o: (g) => o('ten', 'Họ và tên', g.ten, 'autocomplete="name" maxlength="40"') + `<label class="field" for="lop">Lớp<select id="lop" name="lop" required><option value="">Chọn lớp</option>${[3, 4, 5, 6, 7, 8, 9].map((n) => `<option${String(n) === g.lop ? ' selected' : ''} value="${n}">Lớp ${n}</option>`).join('')}</select></label>`
      + o('tk', 'Tên tài khoản (viết liền, không dấu, ví dụ: vanan2015)', g.tk, TK) + o('mk', 'Mật khẩu (ít nhất 6 ký tự)', '', MK(1)) + o('mk2', 'Nhập lại mật khẩu', '', MK(1)),
    cuoi: (l) => `<p class="meta">Đã có tài khoản? <a href="${l('dang-nhap')}"><b>Đăng nhập</b></a></p>` },
  'quen-mat-khau': { de: 'Quên mật khẩu', phu: 'Nhập tên tài khoản, thầy cô sẽ cấp mật khẩu mới cho em', nut: 'Báo thầy cô',
    o: (g) => o('tk', 'Tài khoản', g.tk, TK), cuoi: (l) => `<p class="meta">Quên cả tên tài khoản thì nhắn thầy cô xem giúp.</p><p class="meta"><a href="${l('dang-nhap')}"><b>Về trang đăng nhập</b></a></p>` },
  'nhap-ma': { de: 'Nhập mã để vào học', phu: 'Mã do thầy cô cấp cho học sinh trong lớp', nut: 'Vào học',
    o: () => o('ma', 'Mã vào lớp', '', 'autocomplete="off" maxlength="60" autocapitalize="none" autocorrect="off" spellcheck="false" autofocus'),
    cuoi: () => '<p class="meta">Chưa có mã thì hỏi thầy cô.</p><form method="post" action="/api/hoc-sinh?action=ra"><button class="small" type="submit">Dùng tài khoản khác</button></form>' },
};

/** kho: { doc() -> { du, etag }, ghi(du, etag) -> true, hoặc false nếu máy khác vừa ghi }. khung(): HTML chung của các trang trên. */
export function taoHocSinh(kho, khung) {
  const sai = new Map(); // bộ đếm trong bộ nhớ, mỗi khóa tính trong 15 phút
  const dem = (k) => { const x = sai.get(k); return x && x.den > Date.now() ? x.n : 0; };
  const them = (k) => { const x = sai.get(k), now = Date.now(); sai.set(k, x && x.den > now ? { n: x.n + 1, den: x.den } : { n: 1, den: now + 15 * 60000 }); };
  const docKho = async () => { const { du, etag } = await kho.doc(); return { du: du ?? rong(), etag }; };
  let hang = Promise.resolve();
  /** Đọc, sửa, ghi. Cả lớp đăng ký cùng lúc thì xếp hàng; máy chủ khác vừa ghi thì làm lại trên bản mới. lam trả về { loi, ma } để dừng, hoặc { du }. */
  const sua = (lam) => {
    const viec = hang.then(async () => {
      for (let lan = 0; lan < 10; lan++) { if (lan) await ngu(50 + randomInt(100 * lan)); const { du, etag } = await docKho(), kq = lam(du); if (kq.loi || kq.thoi || await kho.ghi(kq.du, etag)) return { ...kq, du: kq.du ?? du }; }
      return { status: 409, loi: 'Đang có nhiều người lưu cùng lúc. Hãy thử lại.' };
    });
    hang = viec.catch(() => { }); return viec;
  };
  const doiHs = (id, doi) => (du) => { const h = du.ds.find((y) => y.id === id); if (!h) return { status: 404, loi: 'Không còn tài khoản này, có thể đã xóa ở máy khác.' }; const m = doi(h, du); return m?.loi ? m : { du: { ...du, ds: du.ds.flatMap((y) => y.id !== id ? [y] : m ? [m] : []) }, h: m }; };
  async function than(req, max) {
    if (req.body) return req.body;
    const c = []; let n = 0; for await (const p of req) { n += Buffer.byteLength(p); if (n > max) return null; c.push(Buffer.from(p)); } return Buffer.concat(c).toString('utf8');
  }
  const xem = async (du) => ({ ma: du.ma?.chu ?? '', luc: du.ma?.luc ?? '', trung: !!du.ma && (du.ma.trung === dauMk() || await trungMatKhau(du.ma.chu)), ds: du.ds.map(({ id, v, tk, ten, lop, khoa, tao, quen, vao }) => ({ id, v, tk, ten, lop, khoa, tao, quen, vao: !!du.ma && vao === du.ma.v })) }); // không gửi mật khẩu, kể cả bản băm

  /** Giáo viên: đặt mã, cấp mật khẩu mới, khóa, xóa. */
  async function thayLam(x) {
    let cap = null, kq;
    if (x?.lam === 'ma') {
      const chu = chuanMa(x.ma); if (!/^[a-z0-9._-]{4,40}$/.test(chu)) return { status: 400, loi: 'Mã cần từ 4 đến 40 ký tự, chỉ gồm chữ và số.' };
      const moi = { chu, v: randomBytes(9).toString('base64url'), luc: new Date().toISOString(), ...(await trungMatKhau(String(x.ma).trim()) ? { trung: dauMk() } : {}) }; // so cả chuỗi gõ vào vì mật khẩu có thể có chữ hoa
      kq = await sua((du) => (du.ma?.luc ?? '') !== (x.goc ?? '') ? { status: 409, loi: 'Máy khác vừa đổi mã. Tải lại trang để xem mã đang dùng.' } : du.ma?.chu === chu ? { status: 400, loi: 'Mã này giống mã đang dùng (không phân biệt hoa thường, dấu, khoảng trắng). Hãy đặt mã khác.' } : { du: { ...du, ma: moi } });
    } else if (x?.lam === 'mat-khau') {
      const mk = matKhauMoi(), b = await bamMoi(mk);
      kq = await sua(doiHs(x.id, (h) => { if (h.v !== x.v) return { status: 409, loi: 'Máy khác vừa cấp mật khẩu mới cho em này. Tải lại trang rồi cấp lại nếu vẫn cần.' }; cap = { ten: h.ten, lop: h.lop, tk: h.tk, mk }; return { ...h, ...b, v: h.v + 1, quen: '' }; }));
    } else if (x?.lam === 'bo-qua') kq = await sua(doiHs(x.id, (h) => h.quen === x.quen ? { ...h, quen: '' } : { status: 409, loi: 'Em này vừa báo lại. Tải lại trang để xem.' }));
    else if (x?.lam === 'khoa') kq = await sua(doiHs(x.id, (h) => ({ ...h, khoa: !!x.khoa })));
    else if (x?.lam === 'xoa') kq = await sua(doiHs(x.id, () => null));
    else return { status: 400, loi: 'Không rõ yêu cầu.' };
    return kq.loi ? kq : { ...await xem(kq.du), cap };
  }

  return async function xuLy(req, res) {
    const host = req.headers.host, url = new URL(req.url, `https://${host}`), q = url.searchParams, action = q.get('action'), thay = q.get('view') === 'teacher';
    const ten = [url.pathname.slice(1), q.get('trang')].find((t) => Object.hasOwn(TRANG, t)) ?? 'dang-nhap'; let ve = trangTiep(q.get('tiep'));
    res.setHeader('Cache-Control', 'private, no-store, max-age=0'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie');
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const json = (status, v) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(v)); };
    const di = (noi) => { res.statusCode = 303; res.setHeader('Location', noi); res.end(); }, toi = (t) => `/${t}${ve === '/' ? '' : `?tiep=${encodeURIComponent(ve)}`}`;
    const trang = (t, status = 200, loi = '', gia = {}, tot = false) => {
      const T = TRANG[t]; if (status === 429) res.setHeader('Retry-After', '900'); res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
      const than = `<h1>${T.de}</h1><p class="login-subtitle">${T.phu}</p><section class="panel"><p class="note ${tot ? 'good' : 'bad'}" role="alert">${thoat(loi)}</p>${tot ? '' : `<form method="post" action="/api/hoc-sinh?trang=${t}"><input type="hidden" name="tiep" value="${thoat(ve)}">${T.o(gia)}<button class="button" type="submit">${T.nut}</button></form>`}${T.cuoi((x) => thoat(toi(x)))}</section>`;
      res.end(khung().replace('{{TIEUDE}}', () => T.de).replace('{{THAN}}', () => than));
    };
    try {
      if (!process.env.TEACHER_SESSION_SECRET || process.env.TEACHER_SESSION_SECRET.length < 32) return json(503, { error: 'Đăng nhập chưa được cấu hình.' });
      if (thay && !await isTeacherSession(req)) return json(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
      const phien = thay ? null : await docPhien(req.headers.cookie);
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (thay) return json(200, await xem((await docKho()).du));
        if (action === 'toi') { const p = await hocSinhCon(req, res, kho); return json(200, { ten: p?.ten ?? '', lop: p?.lop ?? 0, vao: !!p || await isTeacherSession(req) }); }
        if (action === 'lam-moi' && phien) {
          const k = await hoiKho(kho, phien); res.setHeader('Set-Cookie', k.cookie ?? cookieHs('', 0)); if (k.loi) return trang('dang-nhap', 403, k.loi);
          return k.phien.ma ? di(ve) : phien.ma ? trang('nhap-ma', 403, 'Mã vào lớp đã đổi. Hãy nhập mã mới thầy cô cấp.') : di(toi('nhap-ma'));
        }
        if (ten === 'nhap-ma') return !phien ? di(toi('dang-nhap')) : phien.ma ? di(ve) : trang(ten);
        return phien && ten !== 'quen-mat-khau' ? di(phien.ma ? ve : toi('nhap-ma')) : trang(ten);
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, HEAD, POST'); return json(405, { error: 'Phương thức không hợp lệ.' }); }
      if (req.headers.origin !== `https://${host}` || req.headers['sec-fetch-site'] === 'cross-site') return thay ? json(403, { error: 'Yêu cầu không hợp lệ.' }) : trang(ten, 403, 'Trang đã cũ. Hãy nhập lại.');
      if (!thay && action === 'ra') { res.setHeader('Set-Cookie', [cookieHs('', 0), `${COOKIE_RA}=${Date.now()}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`, '__Host-teacher_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0']); return di('/dang-nhap'); } // xóa cả phiên giáo viên nếu thầy cô từng đăng nhập nhờ trên máy này
      let x = await than(req, 4096); if (x === null) return thay ? json(413, { error: 'Dữ liệu quá dài.' }) : trang(ten, 413, 'Dữ liệu gửi lên quá dài.');
      if (thay) {
        if (!req.headers['content-type']?.startsWith('application/json')) return json(415, { error: 'Cần dữ liệu JSON.' });
        const kq = await thayLam(typeof x === 'string' ? JSON.parse(x) : x); return kq.loi ? json(kq.status, { error: kq.loi }) : json(200, kq);
      }

      if (typeof x === 'string') x = Object.fromEntries(new URLSearchParams(x));
      const chu = (k, n = 200) => typeof x?.[k] === 'string' ? x[k].slice(0, n) : ''; ve = trangTiep(x?.tiep);
      const tk = chuanMa(chu('tk')), mk = chuanMk(chu('mk')), gia = { tk: tk.slice(0, 40), ten: chuanTen(chu('ten')).slice(0, 40), lop: chu('lop', 2) }, ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim(), bao = (status, loi) => trang(ten, status, loi, gia);
      const vaoTk = async (h, du, dn) => { const p = phienCua(h, du, dn); res.setHeader('Set-Cookie', cookieHs(await taoPhien(p))); di(p.ma ? ve : toi('nhap-ma')); };
      for (const [i, y] of sai) if (y.den <= Date.now()) sai.delete(i);
      // Cả lớp thường chung một mạng nên các mức chặn theo mạng (ip) để khá cao.

      if (ten === 'dang-ky') {
        if (!gia.ten || !/\p{L}/u.test(gia.ten)) return bao(400, 'Hãy nhập họ và tên.'); const lop = Number(gia.lop); if (!Number.isInteger(lop) || lop < 3 || lop > 9) return bao(400, 'Hãy chọn lớp từ 3 đến 9.');
        if (!/^[a-z0-9._-]{4,24}$/.test(tk)) return bao(400, 'Tên tài khoản cần 4 đến 24 ký tự, chỉ gồm chữ không dấu và số.');
        if (mk.length < 6 || mk.length > 60) return bao(400, 'Mật khẩu cần ít nhất 6 ký tự.'); if (mk.toLowerCase() === tk) return bao(400, 'Mật khẩu không được giống tên tài khoản.'); if (mk !== chuanMk(chu('mk2'))) return bao(400, 'Hai lần nhập mật khẩu chưa giống nhau.');
        if (dem(`dk|${ip}`) >= 80) return bao(429, 'Mạng này vừa đăng ký quá nhiều tài khoản. Đợi 15 phút rồi thử lại.');
        const h = { id: randomUUID(), tk, ten: gia.ten, lop, ...await bamMoi(mk), khoa: false, v: 1, tao: new Date().toISOString(), vao: '', quen: '' };
        const kq = await sua((du) => {
          if (tk === chuanMa(process.env.TEACHER_USERNAME) || du.ds.some((y) => y.tk === tk)) return { status: 409, loi: 'Tên tài khoản này đã có người dùng. Hãy chọn tên khác, ví dụ thêm năm sinh.' };
          let ds = du.ds; if (ds.length >= HS_TOI_DA) ds = ds.filter((y) => y.vao || Date.now() - Date.parse(y.tao) < NGAY_MS); // đầy thì bỏ các tài khoản chưa từng nhập đúng mã
          return ds.length >= HS_TOI_DA ? { status: 503, loi: 'Lớp đã đủ tài khoản. Hãy báo thầy cô.' } : { du: { ...du, ds: [...ds, h] } };
        });
        if (kq.loi) return bao(kq.status, kq.loi); them(`dk|${ip}`); return await vaoTk(h, kq.du);
      }

      if (ten === 'quen-mat-khau') {
        if (!tk) return bao(400, 'Hãy nhập tên tài khoản.'); if (dem(`q|${ip}`) >= 40) return bao(429, 'Mạng này gửi quá nhiều lần. Đợi 15 phút rồi thử lại.'); them(`q|${ip}`);
        const kq = await sua((du) => { const h = du.ds.find((y) => y.tk === tk); return !h ? { status: 404, loi: 'Không thấy tài khoản này. Hãy xem lại tên tài khoản.' } : h.quen ? { thoi: true } : { du: { ...du, ds: du.ds.map((y) => y === h ? { ...h, quen: new Date().toISOString() } : y) } }; });
        return kq.loi ? bao(kq.status, kq.loi) : trang(ten, 200, `Đã báo thầy cô cho tài khoản ${tk}. Em nhắn thầy cô để nhận mật khẩu mới, rồi đăng nhập bằng mật khẩu đó.`, gia, true);
      }

      const { du } = await docKho();
      if (ten === 'nhap-ma') {
        const h = phien && du.ds.find((y) => y.id === phien.id); if (!h || h.khoa || h.v !== phien.v) { res.setHeader('Set-Cookie', cookieHs('', 0)); return trang('dang-nhap', 403, h?.khoa ? 'Tài khoản này đang bị khóa. Hãy hỏi thầy cô.' : 'Hãy đăng nhập lại rồi nhập mã.'); }
        if (!du.ma) return bao(403, 'Thầy cô chưa đặt mã vào lớp. Hãy quay lại sau.'); if (h.vao === du.ma.v) return await vaoTk(h, du, phien.dn);
        const ma = chuanMa(chu('ma')), rieng = `ma|${h.id}|${du.ma.v}`, mang = `ma|${ip}|${du.ma.v}`; if (!ma) return bao(400, 'Hãy nhập mã vào lớp.'); // đổi mã thì đếm lại từ đầu
        if (dem(rieng) >= 15 || dem(mang) >= 150) return bao(429, 'Nhập sai mã quá nhiều lần. Đợi 15 phút rồi thử lại.');
        if (!timingSafeEqual(gon(ma), gon(du.ma.chu))) { them(rieng); them(mang); return bao(401, 'Mã chưa đúng. Hãy xem lại mã thầy cô cấp.'); }
        const kq = await sua(doiHs(h.id, (y, d) => d.ma?.v !== du.ma.v || y.v !== h.v || y.khoa ? { status: 409, loi: 'Thầy cô vừa đổi mã hoặc tài khoản. Hãy thử lại.' } : { ...y, vao: d.ma.v }));
        return kq.loi ? bao(kq.status, kq.loi) : await vaoTk(kq.h, kq.du, phien.dn);
      }

      if (!tk || !mk || tk.length > 40 || mk.length > 60) return bao(400, 'Hãy nhập đủ tài khoản và mật khẩu.');
      const h = du.ds.find((y) => y.tk === tk), rieng = `${ip}|${tk}|${h?.v}`; // có số lần đổi mật khẩu: cấp mật khẩu mới là đếm lại từ đầu
      if (dem(rieng) >= 8 || dem(ip) >= 300) return bao(429, 'Nhập sai quá nhiều lần. Đợi 15 phút rồi thử lại, hoặc bấm Quên mật khẩu.');
      const thu = await bam(mk, h?.muoi ?? 'khong-co', 64); if (!h || !timingSafeEqual(thu, Buffer.from(h.bam, 'hex'))) { them(rieng); them(ip); return bao(401, 'Tài khoản hoặc mật khẩu chưa đúng. Hãy thử lại.'); }
      if (h.khoa) return bao(403, 'Tài khoản này đang bị khóa. Hãy hỏi thầy cô.');
      sai.delete(rieng); return await vaoTk(h, du);
    } catch (e) {
      if (e instanceof SyntaxError) return json(400, { error: 'Dữ liệu không hợp lệ.' });
      console.error('Student account request failed', e?.name); const m = 'Chưa kết nối được máy chủ. Hãy thử lại sau ít phút.'; return thay || action === 'toi' ? json(503, { error: m }) : trang(ten, 503, m);
    }
  };
}
