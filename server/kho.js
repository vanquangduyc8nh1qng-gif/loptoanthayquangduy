import { randomInt } from 'node:crypto';
import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';

const tran = (e) => e.replace(/^W\//, ''), ngu = (ms) => new Promise((r) => setTimeout(r, ms));
/** Một tệp JSON trong Vercel Blob (private). ghi() trả về false nếu máy khác vừa ghi trước. */
export function taoKho(path) {
  let gan = null; // bản vừa đọc, dùng lại trong 30 giây khi cả lớp cùng vào để đỡ tốn lượt đọc kho
  return {
    async doc() { const b = await get(path, { access: 'private', useCache: false }); return b ? { du: await new Response(b.stream).json(), etag: b.blob.etag } : { du: null, etag: null }; },
    async docGan() { const luc = Math.floor(Date.now() / 1000); if (!gan || luc - gan.luc > 30) gan = { luc, ...await this.doc() }; return gan; },
    async ghi(du, etag) { // so mã phiên bản trước khi ghi để hai máy không đè lên nhau
      gan = null;
      try {
        const ma = etag ? (await head(path)).etag : null; if (etag && tran(etag) !== tran(ma)) return false;
        await put(path, JSON.stringify(du), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(ma ? { ifMatch: ma } : { allowOverwrite: false }) }); return true;
      } catch (e) { if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) return false; throw e; } finally { gan = null; }
    },
  };
}
/** Đọc, sửa, ghi. Cả lớp gửi cùng lúc thì xếp hàng; máy chủ khác vừa ghi thì làm lại trên bản mới. lam(du) trả về { loi, status } hoặc { thoi } để dừng, hoặc { du }. */
export function taoSua(kho, rong) {
  let hang = Promise.resolve();
  return (lam) => {
    const viec = hang.then(async () => {
      for (let lan = 0; lan < 10; lan++) { if (lan) await ngu(50 + randomInt(100 * lan)); const x = await kho.doc(), du = x.du ?? rong(), kq = lam(du); if (kq.loi || kq.thoi || await kho.ghi(kq.du, x.etag)) return { ...kq, du: kq.du ?? du }; }
      return { status: 409, loi: 'Đang có nhiều người lưu cùng lúc. Hãy thử lại.' };
    });
    hang = viec.catch(() => { }); return viec;
  };
}
/** Đọc thân yêu cầu, quá max byte thì trả null. Vercel có thể đã đọc sẵn vào req.body. */
export async function docThan(req, max) {
  if (req.body) return Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) <= max ? req.body : null;
  const c = []; let n = 0; for await (const p of req) { n += Buffer.byteLength(p); if (n > max) return null; c.push(Buffer.from(p)); } return Buffer.concat(c).toString('utf8');
}
export const khoHs = taoKho('hoc-sinh/v2/lop.json'), khoDe = taoKho('dau-tri/v1/de.json'), khoNop = taoKho('bai-nop/v1/lop.json');
