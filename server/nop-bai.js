import { isTeacherSession } from './auth.js';
import { hocSinhCon } from './hs-phien.js';
import { docThan, taoSua } from './kho.js';
import { banDe, cham } from '../.teacher-build/de-domain.mjs';

export const NOP_TOI_DA = 5000, THAN_TOI_DA = 400000; // đề 200 câu, mỗi câu chép lại một lựa chọn dài
/** ds: mỗi em một bài cho mỗi bản đề. bo: các lượt làm mà giáo viên đã bỏ để em làm lại, gửi lại lượt đó thì không nhận. */
const rong = () => ({ schema: 1, ds: [], bo: [] }), khoaBo = (de, hs, bat) => `${de}|${hs}|${bat}`;
/** Học sinh nộp bài làm đề của thầy cô. Máy chủ tự chấm, mỗi em chỉ tính lần nộp đầu; giáo viên xóa bài thì em được làm lại. */
export function taoNopBai(khoNop, khoDe, khoHs) {
  const sua = taoSua(khoNop, rong);
  return async function xuLy(req, res) {
    res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('X-Content-Type-Options', 'nosniff');
    const gui = (status, v) => { res.statusCode = status; res.end(JSON.stringify(v)); };
    try {
      const thay = new URL(req.url, `https://${req.headers.host}`).searchParams.get('view') === 'teacher', gv = thay && await isTeacherSession(req), hs = thay ? null : await hocSinhCon(req, res, khoHs);
      if (thay && !gv) return gui(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
      if (req.method === 'GET') { // giáo viên mở trang học sinh để xem thử thì không có bài nào
        if (!thay && !hs) return await isTeacherSession(req) ? gui(200, { ds: [], xem: true }) : gui(401, { error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' });
        const ds = ((await khoNop.doc()).du ?? rong()).ds; return gui(200, { ds: thay ? ds : ds.filter((b) => b.hs === hs.id) });
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return gui(405, { error: 'Phương thức không hợp lệ.' }); }
      if (!thay && !hs) return gui(401, { error: 'Hãy đăng nhập bằng tài khoản học sinh rồi nộp lại.' });
      if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return gui(403, { error: 'Yêu cầu không hợp lệ.' });
      if (!req.headers['content-type']?.startsWith('application/json')) return gui(415, { error: 'Cần dữ liệu JSON.' });
      let x = await docThan(req, THAN_TOI_DA); if (x === null) return gui(413, { error: 'Bài làm quá dài.' }); if (typeof x === 'string') x = JSON.parse(x);
      if (thay) {
        const kq = await sua((du) => { // so cả giờ nộp: bảng điểm mở từ trước không được xóa nhầm bài em vừa nộp lại
          const cua = du.ds.filter((y) => y.de === x?.de && y.hs === x?.hs), b = cua.find((y) => y.luc === x.luc); return !cua.length ? { status: 404, loi: 'Không còn bài này. Tải lại trang để xem bảng điểm mới.' } : !b ? { status: 409, loi: 'Em này vừa nộp bài mới. Tải lại trang để xem.' } : { du: { ...du, ds: du.ds.filter((y) => y !== b), bo: [...(du.bo ?? []), khoaBo(b.de, b.hs, b.bat)].slice(-NOP_TOI_DA) } };
        });
        return kq.loi ? gui(kq.status, { error: kq.loi }) : gui(200, { ds: kq.du.ds });
      }
      if (x?.hs !== hs.id) return gui(409, { error: 'Máy này đang đăng nhập tài khoản khác. Hãy đăng nhập đúng tài khoản đã làm bài rồi nộp lại.' });
      const timDe = async () => ((await khoDe.doc()).du?.ds ?? []).find((d) => d.id === x.de), de = await timDe(); if (!de) return gui(404, { error: 'Thầy cô đã xóa đề này.' });
      const ban = banDe(de.de.cau); if (x.ban !== ban) return gui(410, { error: 'Thầy cô vừa sửa đề này nên bài làm theo đề cũ không nộp được. Vào mục Kiểm tra để làm bản mới.' });
      if (!Number.isSafeInteger(x.bat) || !Array.isArray(x.tl) || x.tl.length !== de.de.cau.length || x.tl.some((v) => v !== null && (typeof v !== 'string' || v.length > 300))) return gui(400, { error: 'Bài làm không hợp lệ.' });
      const bai = { de: de.id, hs: hs.id, ten: hs.ten, lop: hs.lop, ...cham(de.de.cau, x.tl), ban, bat: x.bat, luc: new Date().toISOString() }, cu = (b) => b.de === bai.de && b.hs === bai.hs && b.ban === ban;
      const kq = await sua((du) => du.bo?.includes(khoaBo(bai.de, bai.hs, bai.bat)) ? { status: 410, loi: 'Thầy cô đã cho em làm lại đề này. Vào mục Kiểm tra để làm bài mới.' } : du.ds.some(cu) ? { thoi: true } : { du: { ...du, ds: [...du.ds, bai].slice(-NOP_TOI_DA) } });
      const con = kq.loi || await timDe().catch(() => true); if (!con) { await sua((du) => ({ du: { ...du, ds: du.ds.filter((b) => b.de !== bai.de) } })); return gui(404, { error: 'Thầy cô vừa xóa đề này.' }); } // thầy xóa đề đúng lúc em nộp
      if (kq.loi) return gui(kq.status, { error: kq.loi }); const nhan = kq.du.ds.find(cu); return gui(200, { bai: nhan, moi: nhan.bat === bai.bat }); // gửi lại đúng lượt đã nhận thì vẫn là nộp thành công
    } catch (e) {
      if (e instanceof SyntaxError) return gui(400, { error: 'Dữ liệu JSON không hợp lệ.' });
      console.error('Submission request failed', e?.name); return gui(503, { error: 'Chưa nộp được bài. Bài làm vẫn còn trên máy, hãy thử lại.' });
    }
  };
}
