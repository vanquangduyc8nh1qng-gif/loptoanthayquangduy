import { randomUUID } from 'node:crypto';
import { isTeacherSession } from './auth.js';
import { hocSinhCon } from './hs-phien.js';
import { docNhanh, docThan, taoSua } from './kho.js';
import { boDe } from './nop-bai.js';
import { congBo, congKhai, deChoEm, khoRong, luuDe, xoaDe } from '../.teacher-build/de-domain.mjs';

const GIOI_HAN = 900000;
/**
 * Đề của thầy. Giáo viên đã đăng nhập mới ghi được, và chỉ ?view=teacher mới có đủ đáp án.
 * Không có view: trò Đấu Trí, chỉ gồm đề đã công bố đáp án. ?view=hoc-sinh: trang Kiểm tra, đề chưa công bố thì không kèm đáp án.
 */
export function taoDe(khoDe, khoNop, khoHs, maMoi = () => randomUUID().slice(0, 8)) {
  const sua = taoSua(khoDe, khoRong), suaNop = taoSua(khoNop, () => ({ schema: 1, ds: [] }));
  return async function xuLy(req, res) {
    res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('X-Content-Type-Options', 'nosniff');
    const gui = (status, v) => { res.statusCode = status; res.end(JSON.stringify(v)); };
    try {
      const view = new URL(req.url, `https://${req.headers.host}`).searchParams.get('view'), xem = view === 'teacher' ? (k) => k : view === 'hoc-sinh' ? deChoEm : congKhai, gv = await isTeacherSession(req);
      if (req.method === 'GET') {
        if (view === 'teacher' && !gv) return gui(401, { error: 'Vui lòng đăng nhập giáo viên.' });
        if (!gv && !await hocSinhCon(req, res, khoHs)) return gui(401, { error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' });
        return gui(200, xem((gv ? await khoDe.doc() : await docNhanh(khoDe)).du ?? khoRong())); // thầy vừa đăng xong mở xem thử thì phải thấy ngay
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return gui(405, { error: 'Phương thức không hợp lệ.' }); }
      if (!gv) return gui(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
      if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return gui(403, { error: 'Yêu cầu không hợp lệ.' });
      if (!req.headers['content-type']?.startsWith('application/json')) return gui(415, { error: 'Cần dữ liệu JSON.' });
      let x = await docThan(req, GIOI_HAN); if (x === null) return gui(413, { error: 'Bộ đề quá lớn.' }); if (typeof x === 'string') x = JSON.parse(x);
      const ma = maMoi(), luc = new Date().toISOString();
      const kq = await sua((kho) => {
        const r = x?.lam === 'xoa' ? xoaDe(kho, x.id) : x?.lam === 'cong-bo' ? congBo(kho, x.id, x.goc) : x?.lam === 'luu' ? luuDe(kho, x, luc, ma) : { status: 400, error: 'Không rõ yêu cầu.' };
        return r.status === 200 ? { du: r.kho, id: r.id } : { status: r.status, loi: r.error };
      });
      if (kq.loi) return gui(kq.status, { error: kq.loi });
      if (x.lam === 'xoa') await suaNop((b) => b.ds.some((y) => y.de === x.id) ? { du: boDe(b, x.id) } : { thoi: true }).catch(() => { /* đề đã xóa thì điểm của đề đó không còn hiện nữa */ });
      return gui(200, { ...xem(kq.du), id: kq.id });
    } catch (e) {
      if (e instanceof SyntaxError) return gui(400, { error: 'Dữ liệu JSON không hợp lệ.' });
      console.error('Exam request failed', e?.name); return gui(503, { error: 'Chưa kết nối được kho đề. Đề đang soạn vẫn còn trên máy này.' });
    }
  };
}
