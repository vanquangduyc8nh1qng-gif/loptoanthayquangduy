import { isTeacherSession } from './auth.js';
import { hocSinhCon } from './hs-phien.js';
import { docMoi, docNhanh, docThan, taoSua } from './kho.js';
import { HAN_NGAY, chuanDo, chuanMac, chuanQuai, homNay } from '../src/chung/vuon.js';

const rong = () => ({ schema: 1, ngay: '', luot: 0, em: {} }), MAY_TOI_DA = 12, GOP = 'gop';
/** Số lần nhận mỗi ngày. Kho miễn phí cho 2.000 lượt ghi một tháng, phải chừa chỗ cho đăng kí, giao đề và nộp bài. */
export const LUOT_NGAY = 40;
/** Gửi ngay lúc đổi đồ chỉ được dùng nửa đầu số lượt, chừa phần còn lại cho các em gửi hạt. */
export const LUOT_DOI = 20;
/** Hạt do máy của em tự đếm nên chỉ để khích lệ; tổng không vượt quá mức tối đa mỗi ngày nhân số ngày, dư cho một tuần chơi trước khi gửi lần đầu. */
const tran = (e) => HAN_NGAY * ((Date.parse(homNay()) - Date.parse(e.dau)) / 86400000 + 7), cong = (e, bo) => { const m = Object.entries(e.may).filter(([k]) => k !== bo).map(([k, x]) => (k === GOP && x.da[bo] ? { ...x, hat: x.hat - x.da[bo] } : x)), quai = {}; for (const x of m) for (const [k, n] of Object.entries(x.quai)) quai[k] = (quai[k] ?? 0) + n; return { hat: Math.min(tran(e), m.reduce((n, x) => n + x.hat, 0)), quai }; };

/** Vườn đậu của từng em. Mỗi máy gửi con số cộng dồn của riêng máy đó nên gửi lại bao nhiêu lần cũng không bị cộng trùng. */
export function taoVuon(khoVuon, khoHs) {
  const sua = taoSua(khoVuon, rong), trongDot = new WeakSet(); let het = ''; // ngày đã hết lượt: máy chủ này khỏi hỏi kho nữa
  const cua = (du, id, may) => { const e = du?.em[id]; return e ? { khac: cong(e, may), do: e.do, mac: e.mac } : { khac: { hat: 0, quai: {} }, do: [], mac: {} }; };
  return async function xuLy(req, res) {
    res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('Vercel-CDN-Cache-Control', 'no-store'); res.setHeader('Vary', 'Cookie'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('X-Content-Type-Options', 'nosniff');
    const gui = (status, v) => { res.statusCode = status; res.end(JSON.stringify(v)); };
    try {
      const gv = await isTeacherSession(req);
      if (new URL(req.url, `https://${req.headers.host}`).searchParams.get('view') === 'teacher') {
        if (!gv) return gui(401, { error: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' }); if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return gui(405, { error: 'Phương thức không hợp lệ.' }); }
        const { du } = await docNhanh(khoVuon); return gui(200, { em: Object.fromEntries(Object.entries(du?.em ?? {}).map(([id, e]) => [id, { hat: cong(e).hat, luc: e.luc }])) });
      }
      const hs = gv ? null : await hocSinhCon(req, res, khoHs); if (!hs) return gui(401, { error: 'Hãy đăng nhập bằng tài khoản học sinh.' });
      if (req.method === 'GET' && String(req.headers['x-hs'] ?? '') !== encodeURIComponent(hs.id)) return gui(409, { error: 'Máy này đang đăng nhập tài khoản khác.' });
      if (req.method === 'GET') return gui(200, cua((await (req.headers['x-moi'] ? docMoi(khoVuon) : docNhanh(khoVuon))).du, hs.id, String(req.headers['x-may'] ?? '')));
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return gui(405, { error: 'Phương thức không hợp lệ.' }); }
      if (req.headers.origin !== `https://${req.headers.host}` || req.headers['sec-fetch-site'] === 'cross-site') return gui(403, { error: 'Yêu cầu không hợp lệ.' });
      if (!req.headers['content-type']?.startsWith('application/json')) return gui(415, { error: 'Cần dữ liệu JSON.' });
      let x = await docThan(req, 4096); if (x === null) return gui(413, { error: 'Dữ liệu quá dài.' }); if (typeof x === 'string') x = JSON.parse(x);
      if (x?.hs !== hs.id) return gui(409, { error: 'Máy này đang đăng nhập tài khoản khác.' });
      if (!/^[a-z0-9]{8}$/.test(x.may) || !Number.isSafeInteger(x.hat) || x.hat < 0 || x.hat > 1e6) return gui(400, { error: 'Dữ liệu không hợp lệ.' });
      const nay = homNay(); if (het === nay) return gui(200, { luu: false, ...cua((await docNhanh(khoVuon)).du, hs.id, x.may) });
      let con = null; { const { du } = await docNhanh(khoVuon); if (du && du.ngay !== nay) { const lop = (await docNhanh(khoHs)).du; if (lop) con = new Set(lop.ds.map((h) => h.id)); } } // lượt đầu mỗi ngày: bỏ vườn của các em đã xóa tài khoản
      const kq = await sua((du) => {
        const moi = du.ngay !== nay, chung = trongDot.has(du), luot = moi ? 0 : du.luot; if (!chung && luot >= LUOT_NGAY) { het = nay; return { thoi: true }; } if (!chung && x.doi === true && luot >= LUOT_DOI) return { thoi: true };
        const cu = du.em[hs.id] ?? { dau: nay, may: {}, do: [], mac: {} }, m = cu.may[x.may] ?? { hat: 0, quai: {} }, q = chuanQuai(x.quai), co = chuanDo([...cu.do, ...(Array.isArray(x.do) ? x.do : [])]);
        const may = { ...cu.may }, gop = may[GOP], da = gop?.da[x.may];
        if (da !== undefined) { const hon = Math.max(0, x.hat - da), q0 = { ...gop.quai }; for (const [k, n] of Object.entries(q)) q0[k] = Math.max(q0[k] ?? 0, n); may[GOP] = { hat: gop.hat + hon, quai: q0, da: { ...gop.da, [x.may]: da + hon } }; } // máy đã dồn mà quay lại: chỉ cộng phần kiếm thêm
        else may[x.may] = { hat: Math.max(m.hat, x.hat), quai: Object.fromEntries([...new Set([...Object.keys(m.quai), ...Object.keys(q)])].map((k) => [k, Math.max(m.quai[k] ?? 0, q[k] ?? 0)])) };
        const mac = chuanMac(x.mac, co); if (!moi && du.em[hs.id] && JSON.stringify([may, co, mac]) === JSON.stringify([cu.may, cu.do, cu.mac])) return { luu: true, thoi: true }; // gửi lại y như cũ thì khỏi tốn lượt ghi
        // mở cửa sổ ẩn danh là thành máy mới: quá nhiều máy thì dồn hạt của máy vào sớm nhất vào một chỗ
        while (Object.keys(may).filter((k) => k !== GOP).length > MAY_TOI_DA) { const k = Object.keys(may).find((y) => y !== GOP && y !== x.may), g = may[GOP] ?? { hat: 0, quai: {}, da: {} }, q0 = { ...g.quai }; for (const [y, n] of Object.entries(may[k].quai)) q0[y] = (q0[y] ?? 0) + n; may[GOP] = { hat: g.hat + may[k].hat, quai: q0, da: Object.fromEntries([...Object.entries(g.da), [k, may[k].hat]].slice(-150)) }; delete may[k]; }
        const em = moi && con ? Object.fromEntries(Object.entries(du.em).filter(([id]) => con.has(id))) : du.em;
        const ra = { ...du, ngay: nay, luot: luot + (chung ? 0 : 1), em: { ...em, [hs.id]: { ...cu, may, do: co, mac, luc: new Date().toISOString() } } }; trongDot.add(ra); return { luu: true, du: ra }; // nhiều em gộp vào một lần ghi thì tính một lượt
      });
      if (kq.loi) return gui(kq.status, { error: kq.loi }); return gui(200, { luu: !!kq.luu, ...cua(kq.du, hs.id, x.may) });
    } catch (e) {
      if (e instanceof SyntaxError) return gui(400, { error: 'Dữ liệu JSON không hợp lệ.' });
      console.error('Garden request failed', e?.name); return gui(503, { error: 'Chưa lưu được vườn đậu. Hạt vẫn còn trên máy.' });
    }
  };
}
