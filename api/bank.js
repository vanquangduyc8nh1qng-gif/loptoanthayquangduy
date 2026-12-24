import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';
import { isTeacherSession } from '../server/auth.js';
import { hocSinhCon } from '../server/hs-phien.js';
import { khoHs } from '../server/kho-hs.js';
import { seedDocument, applyPatch, publicDocument } from '../.teacher-build/bank-domain.mjs';

const path = 'question-bank/v1/content.json';
async function readDocument(ifNoneMatch) {
  const blob = await get(path, { access: 'private', useCache: false, ...(ifNoneMatch ? { ifNoneMatch } : {}) });
  if (blob?.statusCode === 304) return { document: null, etag: blob.blob.etag, unchanged: true };
  if (!blob) return { document: seedDocument(), etag: null, unchanged: ifNoneMatch === '"bank-seed-v1"' };
  return { document: await new Response(blob.stream).json(), etag: blob.blob.etag };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, value) => { res.statusCode = status; res.end(JSON.stringify(value)); };
  try {
    if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return send(503, { error: 'Kho ngân hàng dùng chung chưa được cấu hình.' });
    const url = new URL(req.url, `https://${req.headers.host}`);
    const teacher = await isTeacherSession(req);
    if (url.searchParams.get('view') === 'teacher' && !teacher) return send(401, { error: 'Vui lòng đăng nhập giáo viên.' });
    if (req.method === 'GET') {
      if (!teacher && !await hocSinhCon(req, res, khoHs)) return send(401, { error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' });
      const { document, etag, unchanged } = await readDocument(req.headers['if-none-match']);
      res.setHeader('ETag', etag || '"bank-seed-v1"');
      if (unchanged) { res.statusCode = 304; return res.end(); }
      return send(200, url.searchParams.get('view') === 'teacher' ? document : publicDocument(document));
    }
    if (req.method !== 'PUT') { res.setHeader('Allow', 'GET, PUT'); return send(405, { error: 'Phương thức không hợp lệ.' }); }
    if (!teacher) return send(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });
    if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Yêu cầu không hợp lệ.' });
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Cần dữ liệu JSON.' });
    let patch = req.body;
    if (!patch) {
      const chunks = []; let bytes = 0;
      for await (const chunk of req) { bytes += Buffer.byteLength(chunk); if (bytes > 3500000) return send(413, { error: 'Lần đồng bộ quá lớn; hãy nhập ít câu hơn mỗi lần.' }); chunks.push(Buffer.from(chunk)); }
      patch = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    }
    if (typeof patch === 'string') patch = JSON.parse(patch);
    if (Buffer.byteLength(JSON.stringify(patch)) > 3500000) return send(413, { error: 'Lần đồng bộ quá lớn.' });
    for (let attempt = 0; attempt < 3; attempt++) {
      const { document, etag } = await readDocument();
      const result = applyPatch(document, patch);
      if (result.status !== 200) return send(result.status, result);
      try {
        // GET may carry a weak HTTP ETag. HEAD supplies the store's strong write
        // validator. Compare both before using it, so an intervening write is
        // re-read instead of accidentally overwriting a newer document.
        const writeEtag = etag ? (await head(path)).etag : null;
        if (etag && etag.replace(/^W\//, '') !== writeEtag.replace(/^W\//, '')) continue;
        const saved = await put(path, JSON.stringify(result.document), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(writeEtag ? { ifMatch: writeEtag } : { allowOverwrite: false }) });
        res.setHeader('ETag', saved.etag);
        return send(200, result.document);
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError || /already exists/i.test(error.message)) continue;
        throw error;
      }
    }
    return send(409, { error: 'Có máy khác đang lưu cùng lúc. Hãy thử đồng bộ lại.' });
  } catch (error) {
    if (error instanceof SyntaxError) return send(400, { error: 'Dữ liệu JSON không hợp lệ.' });
    console.error('Shared bank request failed', error?.name);
    return send(503, { error: 'Chưa kết nối được ngân hàng dùng chung. Bản nháp trên máy vẫn được giữ.' });
  }
}
