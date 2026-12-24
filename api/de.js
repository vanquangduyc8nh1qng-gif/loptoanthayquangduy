import { randomUUID } from 'node:crypto';
import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';
import { isTeacherSession } from '../server/auth.js';
import { hocSinhCon } from '../server/hs-phien.js';
import { khoHs } from '../server/kho-hs.js';
import { khoRong, congKhai, luuDe, xoaDe } from '../.teacher-build/de-domain.mjs';

// Đề của thầy cô cho trò Đấu Trí. Tệp riêng, không đụng tới ngân hàng câu hỏi.
const path = 'dau-tri/v1/de.json', GIOI_HAN = 900000;
async function docKho() {
  const blob = await get(path, { access: 'private', useCache: false });
  return blob ? { kho: await new Response(blob.stream).json(), etag: blob.blob.etag } : { kho: khoRong(), etag: null };
}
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
      const { kho } = await docKho();
      return send(200, cuaThay ? kho : congKhai(kho));
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return send(405, { error: 'Phương thức không hợp lệ.' }); }
    if (!await isTeacherSession(req)) return send(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
    if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Yêu cầu không hợp lệ.' });
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Cần dữ liệu JSON.' });
    let x = req.body;
    if (!x) {
      const chunks = []; let bytes = 0;
      for await (const chunk of req) { bytes += Buffer.byteLength(chunk); if (bytes > GIOI_HAN) return send(413, { error: 'Bộ đề quá lớn.' }); chunks.push(Buffer.from(chunk)); }
      x = Buffer.concat(chunks).toString('utf8');
    }
    if (typeof x === 'string') x = JSON.parse(x);
    if (Buffer.byteLength(JSON.stringify(x)) > GIOI_HAN) return send(413, { error: 'Bộ đề quá lớn.' });
    const idMoi = randomUUID().slice(0, 8), luc = new Date().toISOString();
    for (let lan = 0; lan < 3; lan++) {
      const { kho, etag } = await docKho();
      const kq = x?.lam === 'xoa' ? xoaDe(kho, x.id) : x?.lam === 'luu' ? luuDe(kho, x, luc, idMoi) : { status: 400, error: 'Không rõ yêu cầu.' };
      if (kq.status !== 200) return send(kq.status, { error: kq.error });
      try {
        // Giống api/bank.js: so mã phiên bản trước khi ghi để hai máy không đè lên nhau.
        const maGhi = etag ? (await head(path)).etag : null;
        if (etag && etag.replace(/^W\//, '') !== maGhi.replace(/^W\//, '')) continue;
        await put(path, JSON.stringify(kq.kho), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(maGhi ? { ifMatch: maGhi } : { allowOverwrite: false }) });
        return send(200, { ...kq.kho, id: kq.id });
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError || /already exists/i.test(error.message)) continue;
        throw error;
      }
    }
    return send(409, { error: 'Có máy khác đang lưu cùng lúc. Hãy thử lại.' });
  } catch (error) {
    if (error instanceof SyntaxError) return send(400, { error: 'Dữ liệu JSON không hợp lệ.' });
    console.error('Dau Tri exam request failed', error?.name);
    return send(503, { error: 'Chưa kết nối được kho đề. Đề đang soạn vẫn còn trên máy này.' });
  }
}
