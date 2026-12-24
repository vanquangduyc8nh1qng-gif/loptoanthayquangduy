import { randomUUID } from 'node:crypto';
import { isTeacherSession } from '../server/auth.js';
import { hocSinhCon } from '../server/hs-phien.js';
import { docThan, khoDe, khoHs, khoNop, taoSua } from '../server/kho.js';
import { boDe } from '../server/nop-bai.js';
import { khoRong, congKhai, luuDe, xoaDe } from '../.teacher-build/de-domain.mjs';

// Đề của thầy cô: học sinh làm trên trang hoặc chơi trong Đấu Trí. Giáo viên đã đăng nhập mới ghi được.
const GIOI_HAN = 900000, sua = taoSua(khoDe, khoRong), suaNop = taoSua(khoNop, () => ({ schema: 1, ds: [] }));
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, value) => { res.statusCode = status; res.end(JSON.stringify(value)); };
  try {
    if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return send(503, { error: 'Kho đề dùng chung chưa được cấu hình.' });
    const cuaThay = new URL(req.url, `https://${req.headers.host}`).searchParams.get('view') === 'teacher';
    if (req.method === 'GET') {
      if (cuaThay && !await isTeacherSession(req)) return send(401, { error: 'Vui lòng đăng nhập giáo viên.' });
      if (!cuaThay && !await hocSinhCon(req, res, khoHs) && !await isTeacherSession(req)) return send(401, { error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' });
      const kho = (await khoDe.doc()).du ?? khoRong();
      return send(200, cuaThay ? kho : congKhai(kho));
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return send(405, { error: 'Phương thức không hợp lệ.' }); }
    if (!await isTeacherSession(req)) return send(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
    if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Yêu cầu không hợp lệ.' });
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Cần dữ liệu JSON.' });
    let x = await docThan(req, GIOI_HAN); if (typeof x === 'string') x = JSON.parse(x);
    if (x === null || Buffer.byteLength(JSON.stringify(x)) > GIOI_HAN) return send(413, { error: 'Bộ đề quá lớn.' });
    const idMoi = randomUUID().slice(0, 8), luc = new Date().toISOString();
    const kq = await sua((kho) => {
      const r = x?.lam === 'xoa' ? xoaDe(kho, x.id) : x?.lam === 'luu' ? luuDe(kho, x, luc, idMoi) : { status: 400, error: 'Không rõ yêu cầu.' };
      return r.status === 200 ? { du: r.kho, id: r.id } : { status: r.status, loi: r.error };
    });
    if (kq.loi) return send(kq.status, { error: kq.loi });
    if (x.lam === 'xoa') await suaNop((b) => b.ds.some((y) => y.de === x.id) ? { du: boDe(b, x.id) } : { thoi: true }).catch(() => { /* đề đã xóa thì điểm của đề đó không còn hiện nữa */ });
    return send(200, { ...kq.du, id: kq.id });
  } catch (error) {
    if (error instanceof SyntaxError) return send(400, { error: 'Dữ liệu JSON không hợp lệ.' });
    console.error('Exam request failed', error?.name);
    return send(503, { error: 'Chưa kết nối được kho đề. Đề đang soạn vẫn còn trên máy này.' });
  }
}
