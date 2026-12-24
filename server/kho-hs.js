import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';

// Kho tài khoản học sinh trong Vercel Blob (private).
const path = 'hoc-sinh/v1/tai-khoan.json', tran = (e) => e.replace(/^W\//, '');
export const khoHs = {
  async doc() { const b = await get(path, { access: 'private', useCache: false }); return b ? { du: await new Response(b.stream).json(), etag: b.blob.etag } : { du: null, etag: null }; },
  async ghi(du, etag) { // so mã phiên bản trước khi ghi, giống api/bank.js
    try {
      const ma = etag ? (await head(path)).etag : null; if (etag && tran(etag) !== tran(ma)) return false;
      await put(path, JSON.stringify(du), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(ma ? { ifMatch: ma } : { allowOverwrite: false }) }); return true;
    } catch (e) { if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) return false; throw e; }
  },
};
