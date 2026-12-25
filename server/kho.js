import { randomInt } from 'node:crypto';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

const tran = (e) => e.replace(/^W\//, ''), ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const HAN_GHI = 20000;
/** Một tệp JSON trong Vercel Blob (private). ghi() trả về false nếu máy khác vừa ghi trước. Gói miễn phí giới hạn số lượt đọc, ghi mỗi tháng nên ở đây tiết kiệm từng lượt. */
export function taoKho(path) {
  let dang = null, sau = null; // lượt đọc đang chạy và lượt đọc kế tiếp, cho docMoi
  let gan = null; // { luc, viec }: bản vừa đọc hoặc vừa ghi, dùng lại trong 30 giây; cả lớp cùng vào một lúc thì chung một lượt đọc
  return {
    async doc() { const b = await get(path, { access: 'private', useCache: false }); return b ? { du: await new Response(b.stream).json(), etag: b.blob.etag } : { du: null, etag: null }; },
    async docGan() { const luc = Math.floor(Date.now() / 1000); if (!gan || luc - gan.luc > 30) { const g = gan = { luc, viec: this.doc() }; g.viec.catch(() => { if (gan === g) gan = null; }); } const g = gan; return { luc: g.luc, ...await g.viec }; },
    /** Bản chắc chắn đọc sau lúc gọi. Nhiều em gọi cùng lúc thì chung một lượt đọc, em tới giữa chừng thì chờ lượt kế tiếp. */
    docMoi() {
      const doc = () => { const d = dang = this.doc().finally(() => { if (dang === d) dang = null; }); return d; };
      return !dang && !sau ? doc() : sau ??= (dang ?? Promise.resolve()).catch(() => { }).then(() => { sau = null; return doc(); });
    },
    async ghi(du, etag) { // so mã phiên bản trước khi ghi để hai máy không đè lên nhau
      gan = null;
      try {
        const { etag: moi } = await put(path, JSON.stringify(du), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(etag ? { ifMatch: tran(etag) } : { allowOverwrite: false }) });
        gan = { luc: Math.floor(Date.now() / 1000), viec: Promise.resolve({ du, etag: moi }) }; return true;
      } catch (e) { gan = null; if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) return false; throw e; }
    },
  };
}
/** Đọc bản gần đây nếu kho có, dùng cho những chỗ chậm vài chục giây cũng không sao. */
export const docNhanh = (kho) => (kho.docGan ?? kho.doc).call(kho);
/** Bản chắc chắn mới, dùng khi số cũ vài chục giây là sai. */
export const docMoi = (kho) => (kho.docMoi ?? kho.doc).call(kho);
/**
 * Đọc, sửa, ghi. lam(du) trả về { loi, status } hoặc { thoi } để dừng, hoặc { du }; không được sửa thẳng vào du.
 * Cả lớp gửi cùng lúc thì các lần sửa tới trong lúc đang ghi được gộp vào một lượt ghi sau đó; máy chủ khác vừa ghi thì làm lại trên bản mới.
 */
export function taoSua(kho, rong) {
  let cho = [], chay = false;
  const motDot = async (dot) => {
    // Vercel có thể chạy nhiều máy chủ một lúc, mỗi lần chỉ một máy ghi được: cứ thử lại tới 20 giây rồi mới chịu thua
    for (let lan = 0, dau = Date.now(); !lan || Date.now() - dau < HAN_GHI; lan++) {
      if (lan) await ngu(40 + randomInt(Math.min(1200, 120 * lan)));
      const x = await kho.doc(); let du = x.du ?? rong(), doi = false;
      const kq = dot.map(({ lam }) => { try { const k = lam(du); if (!k.loi && !k.thoi) { du = k.du; doi = true; } return { ...k, du }; } catch (hong) { return { hong }; } });
      if (!doi || await kho.ghi(du, x.etag)) return dot.forEach((v, i) => (kq[i].hong ? v.hong(kq[i].hong) : v.xong(kq[i])));
    }
    dot.forEach((v) => v.xong({ status: 409, loi: 'Đang có nhiều người lưu cùng lúc. Hãy thử lại.' }));
  };
  const chayHet = async () => { chay = true; while (cho.length) { const dot = cho; cho = []; try { await motDot(dot); } catch (e) { dot.forEach((v) => v.hong(e)); } } chay = false; };
  return (lam) => new Promise((xong, hong) => { cho.push({ lam, xong, hong }); if (!chay) void chayHet(); });
}
/** Đọc thân yêu cầu, quá max byte thì trả null. Vercel có thể đã đọc sẵn vào req.body. */
export async function docThan(req, max) {
  if (req.body) return Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) <= max ? req.body : null;
  const c = []; let n = 0; for await (const p of req) { n += Buffer.byteLength(p); if (n > max) return null; c.push(Buffer.from(p)); } return Buffer.concat(c).toString('utf8');
}
export const khoHs = taoKho('hoc-sinh/v2/lop.json'), khoDe = taoKho('dau-tri/v1/de.json'), khoNop = taoKho('bai-nop/v1/lop.json'), khoVuon = taoKho('vuon-dau/v1/lop.json');
