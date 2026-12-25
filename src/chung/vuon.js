// Hạt đậu: điểm thưởng chung cho Đấu Trí và bài học. Trang lớp, trò chơi và máy chủ cùng dùng tệp này.
// Mỗi em một vườn, lưu trên máy ở lop-toan:vuon:<mã em>; dongBo() gửi lên máy chủ chừng mỗi ngày một lần.

/** Quái trong Sổ săn quái: mã, tên, hệ. Phải khớp với BOSS trong dau-tri (kiem-tra/ban-web.cjs có so lại). */
export const QUAI = [
  ['nam', 'Mossborer', 'Đất'], ['ech', 'Rimecoil', 'Băng'], ['cua', 'Arcglider', 'Sét'], ['da', 'Kilnback', 'Lửa'], ['oc', 'Kilnback Lửa Xanh', 'Lửa'], ['cu', 'Arcglider Bão Tím', 'Sét'], ['rong', 'Chúa Kilnback', 'Lửa'], ['rong2', 'Chúa Rimecoil', 'Băng'],
  ['bocap', 'Bọ Cạp Gốm', 'Đất'], ['ran', 'Hổ Mang Cát', 'Đất'], ['nhansu', 'Chúa Nhân Sư', 'Đất'], ['gau', 'Gấu Gai Băng', 'Băng'], ['cutuyet', 'Cú Tuyết', 'Băng'], ['mamut', 'Chúa Ma Mút', 'Băng'],
  ['kydalua', 'Kì Đà Dung Nham', 'Lửa'], ['doi', 'Dơi Than Hồng', 'Lửa'], ['ronglua', 'Chúa Rồng Núi', 'Lửa'], ['cuaan', 'Cua Vỏ San Hô', 'Nước'], ['sua', 'Nữ Hoàng Sứa', 'Nước'], ['bachtuoc', 'Chúa Bạch Tuộc', 'Nước'],
];
/** Đồ cho bạn Đậu: mã, tên, giá, chỗ mặc. Mỗi chỗ mặc được một món. Hình ở hat-dau.js. */
export const MON = [
  ['no', 'Nơ hồng', 25, 'dau'], ['nonla', 'Nón lá', 40, 'dau'], ['kinhden', 'Kính râm', 50, 'mat'], ['bongbay', 'Bóng bay', 60, 'tay'], ['mulen', 'Mũ len', 70, 'dau'], ['khanlen', 'Khăn len', 80, 'vai'],
  ['kinhsao', 'Kính ngôi sao', 90, 'mat'], ['taitho', 'Tai thỏ', 110, 'dau'], ['gayphep', 'Đũa phép', 130, 'tay'], ['phuthuy', 'Mũ phù thủy', 160, 'dau'], ['aochoang', 'Áo choàng', 220, 'vai'], ['vuongmien', 'Vương miện', 300, 'dau'],
];
/** Cây lớn theo tổng số hạt đã kiếm, đổi quà không làm cây nhỏ lại. */
export const BAC = [[0, 'Hạt vừa gieo'], [20, 'Nảy mầm'], [60, 'Cây con'], [150, 'Leo giàn'], [300, 'Ra hoa'], [600, 'Kết quả'], [1000, 'Cây đậu thần']];
/** Mỗi ngày: Đấu Trí tối đa 100 hạt, tính cả làm bài tối đa 200, nên muốn đầy ngày phải có học. */
export const HAN_CHOI = 100, HAN_NGAY = 200;
const HA = [2, 3, 4, 5, 8], THANG = 5, MOI = 5, GIO = 3600000;

const vat = (x) => !!x && typeof x === 'object' && !Array.isArray(x), so = (x, max = 1e6) => (Number.isFinite(x) && x > 0 ? Math.min(max, Math.floor(x)) : 0);
/** Chỉ giữ các mã có thật, dùng cho cả dữ liệu trong máy lẫn dữ liệu gửi lên máy chủ. */
export const chuanQuai = (x) => Object.fromEntries(QUAI.map(([k]) => [k, vat(x) ? so(x[k], 1e5) : 0]).filter(([, n]) => n));
export const chuanDo = (x) => MON.map(([k]) => k).filter((k) => Array.isArray(x) && x.includes(k));
/** Đồ đang mặc: chỗ mặc -> mã món, phải là món đã có. */
export const chuanMac = (x, co) => Object.fromEntries(MON.filter(([k, , , cho]) => vat(x) && x[cho] === k && co.includes(k)).map(([k, , , cho]) => [cho, k]));
export const homNay = (luc = Date.now()) => new Date(luc + 7 * GIO).toISOString().slice(0, 10); // ngày theo giờ Việt Nam

/** may: mã máy; hat, quai: kiếm trên máy này; khac: kiếm ở máy khác (máy chủ báo về); bat: các lượt đã cộng, chống cộng hai lần; ban: có gì chưa gửi; gui, hoi: lúc được gửi, được hỏi máy chủ lần tới. */
export function chuanVuon(x) {
  const v = vat(x) ? x : {}, k = vat(v.khac) ? v.khac : {}, co = chuanDo(v.do);
  return {
    may: /^[a-z0-9]{8}$/.test(v.may) ? v.may : Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join(''),
    hat: so(v.hat), quai: chuanQuai(v.quai), khac: { hat: so(k.hat), quai: chuanQuai(k.quai) }, do: co, mac: chuanMac(v.mac, co),
    ngay: typeof v.ngay === 'string' ? v.ngay : '', choi: so(v.choi), hoc: so(v.hoc), bat: Array.isArray(v.bat) ? v.bat.filter((b) => typeof b === 'string').slice(-80) : [], ban: v.ban === true, gui: so(v.gui, 1e14), hoi: so(v.hoi, 1e14),
  };
}
export const tongHat = (v) => v.hat + v.khac.hat;
export const giaDo = (ds) => MON.reduce((n, [k, , gia]) => n + (ds.includes(k) ? gia : 0), 0);
export const viHat = (v) => Math.max(0, tongHat(v) - giaDo(v.do));
/** Đổi đồ trên hai máy lúc mất mạng thì có thể tiêu quá số hạt: đồ vẫn giữ, hạt kiếm thêm bù vào. */
export const noHat = (v) => Math.max(0, giaDo(v.do) - tongHat(v));
export const daHa = (v, k) => (v.quai[k] ?? 0) + (v.khac.quai[k] ?? 0);
export const bacCay = (n) => BAC.reduce((b, [can], i) => (n >= can ? i : b), 0);

const sangNgay = (v, luc) => { const n = homNay(luc); return v.ngay === n ? v : { ...v, ngay: n, choi: 0, hoc: 0 }; };
/** Cộng hạt trong mức của ngày. nguon: 'choi' hoặc 'hoc'; them: phần thưởng một lần, không tính vào mức. */
function cong(v0, nguon, n, luc, them = 0) {
  const v = sangNgay(v0, luc), con = Math.max(0, Math.min(HAN_NGAY - v.choi - v.hoc, nguon === 'choi' ? HAN_CHOI - v.choi : HAN_NGAY)), duoc = Math.min(con, n);
  return { v: { ...v, hat: v.hat + duoc + them, [nguon]: v[nguon] + duoc, ban: true }, hat: duoc + them, het: duoc < n };
}
const nua = (n, thap) => (thap ? Math.max(1, Math.floor(n / 2)) : n);
/** Hạ một quái. thu: con thứ mấy của trận (từ 0); bot: sức bot 0 đến 3; thap: chơi câu dễ hơn lớp mình thì được một nửa. */
export function haQuai(v, { quai, thu, bot = 0, thap = false }, luc = Date.now()) {
  if (!QUAI.some(([k]) => k === quai)) return { v, hat: 0, het: false, moi: false };
  const moi = !daHa(v, quai), r = cong(v, 'choi', nua(HA[Math.min(thu, HA.length - 1)] + bot, thap), luc, moi ? MOI : 0);
  return { ...r, moi, v: { ...r.v, quai: { ...r.v.quai, [quai]: (r.v.quai[quai] ?? 0) + 1 } } };
}
export const thangTran = (v, { thap = false } = {}, luc = Date.now()) => cong(v, 'choi', nua(THANG, thap), luc);
/** Làm xong một lượt bài: mỗi câu đúng một hạt, từ 8 điểm thêm 5 hạt; đề thầy giao thì gấp đôi. */
export function lamBai(v, { bat, dung, diem, thay = false, thap = false }, luc = Date.now()) {
  const k = String(bat); if (v.bat.includes(k) || !dung) return { v, hat: 0, het: false };
  const r = cong(v, 'hoc', nua((dung + (diem >= 8 ? 5 : 0)) * (thay ? 2 : 1), thap), luc); return { ...r, v: { ...r.v, bat: [...r.v.bat, k].slice(-80) } };
}
export function doiDo(v, k) { const m = MON.find((x) => x[0] === k); return !m || v.do.includes(k) || viHat(v) < m[2] ? v : macDo({ ...v, do: [...v.do, k] }, k); }
/** Mặc món này; đang mặc rồi thì cởi ra. */
export function macDo(v, k) { const m = MON.find((x) => x[0] === k); if (!m || !v.do.includes(k)) return v; const mac = { ...v.mac }; if (mac[m[3]] === k) delete mac[m[3]]; else mac[m[3]] = k; return { ...v, mac, ban: true }; }

// ----- Lưu trên máy -----
export const khoaVuon = (id) => `lop-toan:vuon:${id || 'khach'}`;
const nho = new Map(); // máy chặn hoặc đầy bộ nhớ thì vườn chỉ còn trong trang này
export function docVuon(id) {
  const k = khoaVuon(id); if (nho.has(k)) return nho.get(k);
  let t = null; try { t = JSON.parse(localStorage.getItem(k)); } catch { /* sổ hỏng thì mở vườn mới */ }
  const v = chuanVuon(t); return t && t.may === v.may ? v : ghi(k, v);
}
function ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); nho.delete(k); } catch { nho.set(k, v); } return v; }
/** Đọc bản mới nhất rồi mới sửa. lam(v) trả về vườn mới. */
export const suaVuon = (id, lam) => ghi(khoaVuon(id), lam(docVuon(id)));
/** Cộng thưởng rồi lưu. lam(v) trả về { v, hat, ... }. */
export function thuong(id, lam) { let r; suaVuon(id, (v) => (r = lam(v)).v); return r; }

let dangGui = null;
/**
 * Gửi phần của máy này, nhận phần của máy khác. Kho miễn phí chỉ cho 2.000 lượt ghi mỗi tháng nên mỗi máy gửi cách nhau 20 giờ; máy chủ hết lượt của ngày thì hẹn lại.
 * Tài khoản xem thử (id rỗng) không gửi gì. ngay: 'doc' hỏi máy chủ ngay (trước khi đổi đồ), 'gui' gửi ngay (vừa đổi đồ xong), bỏ trống thì theo giờ hẹn.
 */
export function dongBo(id, ngay = '') {
  if (!id) return Promise.resolve(false); if (dangGui && ngay) return dangGui.then(() => dongBo(id, ngay));
  return dangGui ??= (async () => {
    const v = docVuon(id), luc = Date.now(), cho = (m) => luc < m && m <= luc + 20 * GIO; // hẹn xa hơn 20 giờ là do đồng hồ máy từng bị sai, bỏ qua
    const gui = v.ban && ngay !== 'doc' && (ngay === 'gui' || !cho(v.gui)); if (!gui && ngay !== 'doc' && cho(v.hoi)) return false;
    try {
      const r = await fetch('/api/vuon', { cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(ngay === 'doc' ? 5000 : 15000), ...(gui ? { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hs: id, may: v.may, hat: v.hat, quai: v.quai, do: v.do, mac: v.mac, ...(ngay === 'gui' ? { doi: true } : {}) }) } : { headers: { 'X-May': v.may, 'X-Hs': encodeURIComponent(id), ...(ngay === 'doc' ? { 'X-Moi': '1' } : {}) } }) });
      if (!r.ok) throw 0; const x = await r.json(); if (!vat(x.khac)) throw 0;
      suaVuon(id, (y) => { // trong lúc gửi có thể vừa kiếm thêm hay vừa thay đồ: phần đó còn nguyên để lần sau gửi
        const doi = y.hat !== v.hat || String(y.do) !== String(v.do) || JSON.stringify(y.mac) !== JSON.stringify(v.mac), co = chuanDo([...y.do, ...(Array.isArray(x.do) ? x.do : [])]), ban = gui && x.luu ? doi : y.ban;
        return { ...y, khac: { hat: so(x.khac.hat), quai: chuanQuai(x.khac.quai) }, do: co, mac: ban || gui ? y.mac : chuanMac(x.mac, co), ban, hoi: luc + 20 * GIO, gui: gui ? luc + (x.luu ? 20 : 4) * GIO : y.gui };
      });
      return true;
    } catch { const sau = luc + GIO / 6; suaVuon(id, (y) => ({ ...y, gui: cho(y.gui) ? Math.max(y.gui, sau) : sau, hoi: cho(y.hoi) ? Math.max(y.hoi, sau) : sau })); return false; }
  })().finally(() => { dangGui = null; });
}
