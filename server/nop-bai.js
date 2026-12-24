import { isTeacherSession } from './auth.js';
import { hocSinhCon } from './hs-phien.js';
import { docNhanh, docThan, taoSua } from './kho.js';
import { cham } from '../.teacher-build/de-domain.mjs';

export const THAN_TOI_DA = 400000; // đề 200 câu, mỗi câu chép lại một lựa chọn dài
/** ds: mỗi em một bài cho mỗi bản đề. lan: số lần giáo viên cho em làm lại một đề; bài làm từ trước lần đó, kể cả còn kẹt ở máy khác, thì không nhận nữa. */
const rong = () => ({ schema: 1, ds: [], lan: {} }), khoaLan = (de, hs) => `${de}|${hs}`;
/** Bỏ mọi thứ thuộc một đề đã xóa. */
export const boDe = (du, de) => ({ ...du, ds: du.ds.filter((b) => b.de !== de), lan: Object.fromEntries(Object.entries(du.lan ?? {}).filter(([k]) => !k.startsWith(`${de}|`))) });
/** Học sinh nộp bài làm đề của thầy cô. Máy chủ tự chấm, trả về điểm và số thứ tự câu sai chứ không trả đáp án; mỗi em chỉ tính lần nộp đầu; giáo viên xóa bài thì em được làm lại. */
export function taoNopBai(khoNop, khoDe, khoHs) {
  const sua = taoSua(khoNop, rong);
  return async function xuLy(req, res) {
    res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('X-Content-Type-Options', 'nosniff');
    const gui = (status, v) => { res.statusCode = status; res.end(JSON.stringify(v)); };
    try {
      const thay = new URL(req.url, `https://${req.headers.host}`).searchParams.get('view') === 'teacher', gv = await isTeacherSession(req), hs = thay || gv ? null : await hocSinhCon(req, res, khoHs); // máy có cả hai phiên thì là thầy cô đang xem thử, không ghi điểm cho em
      if (thay && !gv) return gui(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
      if (req.method === 'GET') { // giáo viên mở trang học sinh để xem thử thì không có bài nào
        if (!thay && !hs) return gv ? gui(200, { ds: [], xem: true }) : gui(401, { error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' });
        const { ds, lan = {} } = (thay ? await khoNop.doc() : await docNhanh(khoNop)).du ?? rong(); return gui(200, thay ? { ds } : { ds: ds.filter((b) => b.hs === hs.id), lan: Object.fromEntries(Object.entries(lan).filter(([k]) => k.endsWith(`|${hs.id}`)).map(([k, n]) => [k.split('|')[0], n])) });
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return gui(405, { error: 'Phương thức không hợp lệ.' }); }
      if (!thay && !hs) return gui(401, { error: 'Hãy đăng nhập bằng tài khoản học sinh rồi nộp lại.' });
      if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return gui(403, { error: 'Yêu cầu không hợp lệ.' });
      if (!req.headers['content-type']?.startsWith('application/json')) return gui(415, { error: 'Cần dữ liệu JSON.' });
      let x = await docThan(req, THAN_TOI_DA); if (x === null) return gui(413, { error: 'Bài làm quá dài.' }); if (typeof x === 'string') x = JSON.parse(x);
      const timDe = async (id) => ((await docNhanh(khoDe, 1)).du?.ds ?? []).find((d) => d.id === id); // cả lớp nộp cùng lúc thì chung một lượt đọc, nhưng không dùng bản cũ: thầy có thể vừa sửa, xóa hay công bố đáp án
      if (thay) {
        if ((await timDe(x?.de))?.mo) return gui(409, { error: 'Đề này đã công bố đáp án nên không cho làm lại lấy điểm được.' });
        const kq = await sua((du) => { // so cả giờ nộp: bảng điểm mở từ trước không được xóa nhầm bài em vừa nộp lại
          const cua = du.ds.filter((y) => y.de === x?.de && y.hs === x?.hs), b = cua.find((y) => y.luc === x.luc); return !cua.length ? { status: 404, loi: 'Không còn bài này. Tải lại trang để xem bảng điểm mới.' } : !b ? { status: 409, loi: 'Em này vừa nộp bài mới. Tải lại trang để xem.' } : { du: { ...du, ds: du.ds.filter((y) => y !== b), lan: { ...du.lan, [khoaLan(b.de, b.hs)]: (du.lan?.[khoaLan(b.de, b.hs)] ?? 0) + 1 } } };
        });
        return kq.loi ? gui(kq.status, { error: kq.loi }) : gui(200, { ds: kq.du.ds });
      }
      if (x?.hs !== hs.id) return gui(409, { error: 'Máy này đang đăng nhập tài khoản khác. Hãy đăng nhập đúng tài khoản đã làm bài rồi nộp lại.' });
      const de = await timDe(x.de);
      if (!de) return gui(404, { error: 'Thầy cô đã xóa đề này.' });
      if (x.ban !== de.ban) return gui(410, { error: 'Thầy cô vừa sửa đề này nên bài làm theo đề cũ không nộp được. Vào mục Kiểm tra để làm bản mới.' });
      if (!Number.isSafeInteger(x.bat) || !Number.isSafeInteger(x.lan) || !Array.isArray(x.tl) || x.tl.length !== de.de.cau.length || x.tl.some((v) => v !== null && (typeof v !== 'string' || v.length > 300))) return gui(400, { error: 'Bài làm không hợp lệ.' });
      const bai = { de: de.id, hs: hs.id, ten: hs.ten, lop: hs.lop, ...cham(de.de.cau, x.tl), ban: de.ban, bat: x.bat, luc: new Date().toISOString() }, cu = (b) => b.de === bai.de && b.hs === bai.hs && b.ban === bai.ban;
      const kq = await sua((du) => (du.lan?.[khoaLan(bai.de, bai.hs)] ?? 0) !== x.lan ? { status: 410, loi: 'Thầy cô đã cho em làm lại đề này. Vào mục Kiểm tra để làm bài mới.' } : du.ds.some(cu) ? { thoi: true } : de.mo ? { status: 410, loi: 'Thầy cô đã công bố đáp án đề này nên không nhận bài lấy điểm nữa. Em vẫn làm được để luyện tập.' } : { du: { ...du, ds: [...du.ds, bai] } });
      if (kq.loi) return gui(kq.status, { error: kq.loi }); const nhan = kq.du.ds.find(cu); return gui(200, { bai: nhan, moi: nhan.bat === bai.bat && String(nhan.sai) === String(bai.sai) }); // gửi lại đúng bài đã nhận thì vẫn là nộp thành công; cùng lượt mà khác đáp án là do mở hai tab
    } catch (e) {
      if (e instanceof SyntaxError) return gui(400, { error: 'Dữ liệu JSON không hợp lệ.' });
      console.error('Submission request failed', e?.name); return gui(503, { error: 'Chưa nộp được bài. Bài làm vẫn còn trên máy, hãy thử lại.' });
    }
  };
}
