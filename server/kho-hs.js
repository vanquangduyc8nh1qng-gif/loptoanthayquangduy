import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';

// Tài khoản học sinh và mã vào lớp, một tệp trong Vercel Blob (private).
const path = 'hoc-sinh/v2/lop.json', tran = (e) => e.replace(/^W\//, '');
let gan = null; // bản vừa đọc, dùng lại trong 30 giây khi cả lớp cùng vào để đỡ tốn lượt đọc kho
export const khoHs = {
  async doc() { const b = await get(path, { access: 'private', useCache: false }); return b ? { du: await new Response(b.stream).json(), etag: b.blob.etag } : { du: null, etag: null }; },
  async docGan() { const luc = Math.floor(Date.now() / 1000); if (!gan || luc - gan.luc > 30) gan = { luc, ...await this.doc() }; return gan; },
  async ghi(du, etag) { // so mã phiên bản trước khi ghi, giống api/bank.js
    gan = null;
    try {
      const ma = etag ? (await head(path)).etag : null; if (etag && tran(etag) !== tran(ma)) return false;
      await put(path, JSON.stringify(du), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(ma ? { ifMatch: ma } : { allowOverwrite: false }) }); return true;
    } catch (e) { if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) return false; throw e; } finally { gan = null; }
  },
};
