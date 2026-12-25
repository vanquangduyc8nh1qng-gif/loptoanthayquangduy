// ĐẤU TRÍ - kho câu hỏi Toán lớp 3 đến 9. Máy tự đổi số nên mỗi lần ra một câu mới.
// Kí hiệu trong đề: {a/b} là phân số, ^{n} là số mũ, √[n] là căn bậc hai.
'use strict';
let nguon = Math.random; const rnd = () => nguon(); // nguồn ngẫu nhiên, đổi được để 2 máy ra cùng đề
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[ri(0, a.length - 1)];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const r4 = v => Math.round(v * 1e4) / 1e4;
// số kiểu Việt Nam: 12 500 và 3,5
const vn = v => { const s = String(r4(Math.abs(v))).split('.'); s[0] = s[0].length > 4 ? s[0].replace(/\B(?=(\d{3})+$)/g, ' ') : s[0]; return (v < 0 ? '−' : '') + s.join(','); };
const br = v => v < 0 ? `(${vn(v)})` : vn(v);           // số âm thì có ngoặc
const fr = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = gcd(a, b) || 1; a /= g; b /= g; return b === 1 ? vn(a) : (a < 0 ? '−' : '') + `{${Math.abs(a)}/${b}}`; };
const raw = (a, b) => `{${a}/${b}}`;
const co = (a, x) => a === 1 ? x : a === -1 ? '−' + x : vn(a) + x;   // hệ số
const pm = v => v < 0 ? ` − ${vn(-v)}` : ` + ${vn(v)}`;
const lin = (a, b, x = 'x') => co(a, x) + (b ? pm(b) : '');

// Câu có đáp số là một số. wr: các lỗi sai hay gặp, dùng làm đáp án nhiễu.
const num = (q, a, sol, wr = [], unit = '') => ({ q, a: r4(a), sol, wr, unit });
// Câu chỉ chọn đáp án. val (nếu có): giá trị để loại đáp án nhiễu trùng nghĩa.
const cho = (q, a, wr, sol) => ({ q, a, sol, opts: wr });
const frq = (q, n, d, sol, wr) => cho(q, fr(n, d), wr.filter(([x, y]) => y && Math.abs(x / y - n / d) > 1e-9).map(([x, y]) => fr(x, y)), sol);

function buocSai(a, b, c, d) { // ax + b = cx + d, có thể cố tình sai một bước
  const x = ri(2, 9); a = ri(4, 9); c = ri(2, a - 1); if (a - c === 1) c = Math.max(1, c - 1); b = ri(1, 9); d = (a - c) * x + b;
  const k = a - c, R = d - b, e = ri(0, 3); let s1 = `${a}x − ${co(c, 'x')} = ${d} − ${b}`, s2 = `${k}x = ${R}`, s3 = `x = ${x}`;
  if (e === 0) { s1 = `${a}x − ${co(c, 'x')} = ${d} + ${b}`; s2 = `${k}x = ${d + b}`; s3 = `x = ${fr(d + b, k)}`; }
  if (e === 1) { s2 = `${a + c}x = ${R}`; s3 = `x = ${fr(R, a + c)}`; }
  if (e === 2) s3 = `x = ${R - k === x ? x + 1 : R - k}`;
  const N = ['Bước 1', 'Bước 2', 'Bước 3', 'Không sai bước nào'], why = [`Chuyển vế phải đổi dấu: ${a}x − ${co(c, 'x')} = ${d} − ${b}`, `${a}x − ${co(c, 'x')} = ${k}x`, `Phải chia cho ${k}: x = ${R} : ${k} = ${x}`, `Bài giải đúng, x = ${x}`];
  return { q: `Giải ${a}x + ${b} = ${co(c, 'x')} + ${d}.\nBước 1: ${s1}\nBước 2: ${s2}\nBước 3: ${s3}\nSai từ bước nào?`, a: N[e], opts: N.filter((_, i) => i !== e), sol: why[e], keep: N, long: 1 };
}
const TEN = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Minh', 'Nam'];
const PYT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]];

const KHO = {
  3: {
    'Nhân chia': [
      () => { const a = ri(3, 9), b = ri(3, 9); return rnd() < 0.5 ? num(`${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}`, [a * b + a, a * b - b, a * b + 1]) : num(`${a * b} : ${a} = ?`, b, `Vì ${a} × ${b} = ${a * b}`, [b + 1, b - 1, a]); },
      () => { const a = ri(12, 32), b = ri(3, 6); if (rnd() < 0.5) return num(`${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}`, [a * b + 10, a * b - 10, a * b + b]); const c = ri(4, 9), d = ri(4, 9); return num(`Số nào điền vào chỗ trống?\n… × ${c} = ${c * d}`, d, `${c * d} : ${c} = ${d}`, [d + 1, d - 1, c * d - c]); },
      () => { const b = ri(3, 8); if (rnd() < 0.5) { const a = ri(41, 120); return num(`${a * b} : ${b} = ?`, a, `${a} × ${b} = ${a * b}`, [a + 10, a - 10, a + 1]); } const q = ri(6, 12), r = ri(1, b - 1); return num(`${b * q + r} chia cho ${b} dư mấy?`, r, `${b * q + r} = ${b} × ${q} + ${r}, dư ${r}`, [r + 1, r - 1, q]); }],
    'Cộng trừ': [
      () => { const a = ri(120, 480), b = ri(15, 99); return rnd() < 0.5 ? num(`${a} + ${b} = ?`, a + b, `${a} + ${b} = ${a + b}`, [a + b + 10, a + b - 10, a + b + 1]) : num(`${a} − ${b} = ?`, a - b, `${a} − ${b} = ${a - b}`, [a - b + 10, a - b - 10, a - b - 1]); },
      () => { const a = ri(356, 598), b = ri(167, 340); return rnd() < 0.5 ? num(`${a} + ${b} = ?`, a + b, `${a} + ${b} = ${a + b}`, [a + b - 10, a + b - 100, a + b + 10]) : num(`${a} − ${b} = ?`, a - b, `${a} − ${b} = ${a - b}`, [a - b + 10, a - b + 100, a - b - 10]); },
      () => { const a = ri(1200, 4800), x = ri(350, 2900); return num(`Tìm số còn thiếu:\n${vn(a)} + … = ${vn(a + x)}`, x, `${vn(a + x)} − ${vn(a)} = ${vn(x)}`, [x + 100, x - 100, x + 10]); }],
    'Hình học': [
      () => { const a = ri(4, 20); return num(`Hình vuông có cạnh ${a} cm. Chu vi là bao nhiêu?`, a * 4, `${a} × 4 = ${a * 4} (cm)`, [a * 2, a * a, a * 3], 'cm'); },
      () => { const b = ri(4, 12), a = b + ri(2, 9); return num(`Hình chữ nhật dài ${a} cm, rộng ${b} cm. Chu vi là bao nhiêu?`, 2 * (a + b), `(${a} + ${b}) × 2 = ${2 * (a + b)} (cm)`, [a + b, a * b, 2 * a + b], 'cm'); },
      () => { const a = ri(4, 9); return rnd() < 0.5 ? num(`Hình vuông có chu vi ${a * 4} cm. Diện tích là bao nhiêu?`, a * a, `Cạnh: ${a * 4} : 4 = ${a} cm. Diện tích: ${a} × ${a} = ${a * a} (cm²)`, [a * 4, a, a * 2], 'cm²') : (b => num(`Hình chữ nhật có chu vi ${2 * (a + b)} cm, rộng ${a} cm. Chiều dài là bao nhiêu?`, b, `Nửa chu vi: ${a + b} cm. Chiều dài: ${a + b} − ${a} = ${b} (cm)`, [2 * (a + b) - a, a + b, b + 2], 'cm'))(a + ri(2, 8)); }],
    'Toán đố': [
      () => { const a = ri(4, 9), k = ri(3, 6), [n, m] = mix(TEN); return num(`${n} có ${a} viên bi. ${m} có gấp ${k} lần số bi của ${n}. ${m} có mấy viên?`, a * k, `${a} × ${k} = ${a * k} (viên)`, [a + k, a * k + a, a * k - a], 'viên'); },
      () => { const a = ri(5, 9), k = ri(3, 5), [n, m] = mix(TEN); return num(`${n} hái ${a} quả cam. ${m} hái gấp ${k} lần. Cả hai hái bao nhiêu quả?`, a * (k + 1), `${m}: ${a} × ${k} = ${a * k}. Cả hai: ${a} + ${a * k} = ${a * (k + 1)} (quả)`, [a * k, a + k, a * k + k], 'quả'); },
      () => { const u = ri(4, 9), a = ri(3, 6), b = a + ri(1, 4); return num(`${a} hộp như nhau có ${a * u} bút chì. ${b} hộp như thế có bao nhiêu bút?`, b * u, `Một hộp: ${a * u} : ${a} = ${u}. ${b} hộp: ${u} × ${b} = ${b * u} (bút)`, [a * u + b, b * u - u, a * u + b - a], 'bút'); }]
  },
  4: {
    'Phép tính': [
      () => { const a = ri(23, 89), b = ri(4, 9); return num(`${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}`, [a * b + 10, a * b - b, a * b - 10]); },
      () => { const a = ri(12, 35), b = pick([11, 12, 15, 20, 25]); return num(`${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}`, [a * b + a, a * b - 10, a * b + 10]); },
      () => { const a = ri(13, 48), b = ri(23, 77); return num(`Tính nhanh:\n${a} × ${b} + ${a} × ${100 - b}`, a * 100, `${a} × (${b} + ${100 - b}) = ${a} × 100 = ${a * 100}`, [a * 10, a * 100 + a, a * 100 - 100]); }],
    'Phân số': [
      () => { const d = pick([7, 9, 11, 13]), a = ri(1, 4), b = ri(1, d - a - 1); return frq(`${raw(a, d)} + ${raw(b, d)} = ?`, a + b, d, `Cùng mẫu thì cộng tử: ${raw(a + b, d)}`, [[a + b, 2 * d], [a * b, d], [a + b + 1, d], [Math.abs(a - b) || 3, d]]); },
      () => { let a, b; do { a = ri(1, 7); b = ri(a + 1, 9); } while (gcd(a, b) > 1); const k = ri(3, 8); return frq(`Rút gọn ${raw(a * k, b * k)} thành phân số tối giản`, a, b, `Chia cả tử và mẫu cho ${k}: ${raw(a, b)}`, [[a + 1, b], [a, b + 1], [a + 1, b + 2], [b - a, b]]); },
      () => { const b = ri(3, 6), k = ri(2, 3), a = ri(1, b - 1), c = ri(1, b * k - 1); return frq(`${raw(a, b)} + ${raw(c, b * k)} = ?`, a * k + c, b * k, `Quy đồng: ${raw(a * k, b * k)} + ${raw(c, b * k)} = ${raw(a * k + c, b * k)}`, [[a + c, b + b * k], [a + c, b * k], [a * k + c + 1, b * k], [a * k + c - 1 || 1, b * k]]); }],
    'Hình học': [
      () => { const b = ri(5, 12), a = b + ri(2, 9); return num(`Hình chữ nhật dài ${a} m, rộng ${b} m. Diện tích là bao nhiêu?`, a * b, `${a} × ${b} = ${a * b} (m²)`, [2 * (a + b), a + b, a * b + 10], 'm²'); },
      () => { const b = ri(5, 12), k = ri(2, 4); return num(`Mảnh vườn rộng ${b} m, dài gấp ${k} lần chiều rộng. Diện tích là bao nhiêu?`, b * b * k, `Dài: ${b * k} m. Diện tích: ${b * k} × ${b} = ${b * b * k} (m²)`, [b * k, 2 * (b + b * k), b * (b + k)], 'm²'); },
      () => { const b = ri(4, 12), k = ri(2, 6), a = b + k; return num(`Hình chữ nhật có chu vi ${2 * (a + b)} cm, dài hơn rộng ${k} cm. Diện tích là bao nhiêu?`, a * b, `Dài + rộng = ${a + b}, dài = ${a}, rộng = ${b}. Diện tích: ${a * b} (cm²)`, [(a + b) * k, a * b + k, a * a], 'cm²'); }],
    'Tổng hiệu, trung bình': [
      () => { const m = ri(20, 60), d = ri(3, 15); return num(`Trung bình cộng của ${m - d} và ${m + d} là bao nhiêu?`, m, `(${m - d} + ${m + d}) : 2 = ${m}`, [2 * m, m + 1, d]); },
      () => { const b = ri(15, 50), d = ri(4, 20), a = b + d; return num(`Hai số có tổng ${a + b}, hiệu ${d}. Số lớn là bao nhiêu?`, a, `(${a + b} + ${d}) : 2 = ${a}`, [b, a + b - d, a + d]); },
      () => { const m = ri(20, 45), a = m + ri(-9, 9), b = m + ri(-9, 9), c = 3 * m - a - b; return num(`Trung bình cộng của ba số là ${m}. Hai số đầu là ${a} và ${b}. Số thứ ba là bao nhiêu?`, c, `Tổng: ${m} × 3 = ${3 * m}. Số thứ ba: ${3 * m} − ${a} − ${b} = ${c}`, [m, c + 3, c - 3]); }]
  },
  5: {
    'Số thập phân': [
      () => { const a = ri(12, 95) / 10, b = ri(12, 95) / 10; return num(`${vn(a)} + ${vn(b)} = ?`, a + b, `${vn(a)} + ${vn(b)} = ${vn(a + b)}`, [a + b + 1, a + b - 1, a + b + 0.1]); },
      () => { const a = ri(13, 68) / 10, b = ri(3, 9); return num(`${vn(a)} × ${b} = ?`, a * b, `${vn(a * 10)} × ${b} = ${vn(a * b * 10)}, tách một chữ số thập phân: ${vn(a * b)}`, [a * b * 10, a * b + 1, a * b / 10]); },
      () => { const q = ri(6, 40), d = pick([0.5, 0.25, 0.2]); return num(`${vn(q * d)} : ${vn(d)} = ?`, q, `Chia cho ${vn(d)} là nhân với ${1 / d}: ${vn(q * d)} × ${1 / d} = ${q}`, [q * d * d, q * 10, q / 10]); }],
    'Phần trăm': [
      () => { const p = pick([10, 20, 25, 50]), n = ri(2, 15) * 20; return num(`${p}% của ${n} là bao nhiêu?`, p * n / 100, `${n} × ${p} : 100 = ${p * n / 100}`, [n - p, p * n / 10, p * n / 100 + 5]); },
      () => { const n = pick([20, 25, 40, 50]), k = ri(3, n - 3), p = k * 100 / n; return num(`Lớp có ${n} bạn, ${k} bạn thích bơi. Tỉ số phần trăm số bạn thích bơi là bao nhiêu?`, p, `${k} : ${n} × 100 = ${vn(p)}%`, [k, 100 - p, p + 10], '%'); },
      () => { const p = pick([10, 20, 25, 40]), n = ri(3, 15) * 20; return num(`Cái cặp giá ${n} nghìn đồng, giảm ${p}%. Giá sau khi giảm là bao nhiêu nghìn?`, n * (100 - p) / 100, `Giảm ${n * p / 100}. Còn ${n} − ${n * p / 100} = ${n * (100 - p) / 100} (nghìn)`, [n * p / 100, n - p, n * (100 - p) / 100 + 10], 'nghìn'); }],
    'Hình học': [
      () => { const a = ri(3, 12) * 2, h = ri(4, 15); return num(`Tam giác có đáy ${a} cm, chiều cao ${h} cm. Diện tích là bao nhiêu?`, a * h / 2, `${a} × ${h} : 2 = ${a * h / 2} (cm²)`, [a * h, a + h, a * h / 2 + h], 'cm²'); },
      () => { const h = ri(2, 6) * 2, b = ri(4, 9), a = b + ri(2, 8); return num(`Hình thang có hai đáy ${a} cm và ${b} cm, cao ${h} cm. Diện tích là bao nhiêu?`, (a + b) * h / 2, `(${a} + ${b}) × ${h} : 2 = ${(a + b) * h / 2} (cm²)`, [(a + b) * h, a * b * h / 2, a + b + h], 'cm²'); },
      () => { const b = ri(3, 6), a = b + ri(1, 4), h = ri(3, 9); return rnd() < 0.5 ? num(`Bể nước hình hộp chữ nhật có thể tích ${a * b * h} m³, đáy dài ${a} m, rộng ${b} m. Bể cao bao nhiêu?`, h, `${a * b * h} : (${a} × ${b}) = ${h} (m)`, [h + 1, a * b, h + 3], 'm') : num(`Hình tròn có đường kính ${a * 10} cm. Chu vi là bao nhiêu? (lấy π = 3,14)`, a * 31.4, `${a * 10} × 3,14 = ${vn(a * 31.4)} (cm)`, [a * 15.7, a * 62.8, a * 314], 'cm'); }],
    'Chuyển động': [
      () => { const v = ri(3, 12) * 5, t = ri(2, 5); return num(`Xe máy đi ${v} km/giờ trong ${t} giờ. Quãng đường là bao nhiêu?`, v * t, `${v} × ${t} = ${v * t} (km)`, [v + t, v * t + v, v * t - v], 'km'); },
      () => { const v = ri(6, 24) * 2, t = pick([1.5, 2.5, 0.5]); return num(`Đi ${vn(v * t)} km hết ${vn(t)} giờ. Vận tốc là bao nhiêu?`, v, `${vn(v * t)} : ${vn(t)} = ${v} (km/giờ)`, [v * t * t, v + 10, v / 2], 'km/giờ'); },
      () => { const a = ri(7, 10) * 5, b = ri(3, 6) * 5, t = ri(2, 4); return num(`Hai xe cách nhau ${(a + b) * t} km, chạy ngược chiều gặp nhau với vận tốc ${a} và ${b} km/giờ. Sau mấy giờ thì gặp?`, t, `${(a + b) * t} : (${a} + ${b}) = ${t} (giờ)`, [t + 1, t - 1, t + 2], 'giờ'); }]
  },
  6: {
    'Số nguyên': [
      () => { const a = -ri(3, 25), b = ri(3, 25) * pick([1, 1, -1]); return num(`${br(a)} + ${br(b)} = ?`, a + b, `${br(a)} + ${br(b)} = ${vn(a + b)}`, [-(a + b), a - b, b - a]); },
      () => { const a = ri(3, 15) * pick([1, -1]), b = ri(3, 12); return rnd() < 0.5 ? num(`${vn(a)} − (−${b}) = ?`, a + b, `Trừ số âm là cộng: ${vn(a)} + ${b} = ${vn(a + b)}`, [a - b, -(a + b), b - a]) : num(`(−${b}) × ${br(a)} = ?`, -b * a, `${a < 0 ? 'Hai số cùng dấu, tích dương' : 'Hai số khác dấu, tích âm'}: ${vn(-b * a)}`, [b * a, -b + a, -b - a]); },
      () => { const a = ri(5, 20), b = ri(2, 9), c = ri(3, 9), d = ri(2, 15); return num(`${a} − ${b} × (−${c}) − ${d} = ?`, a + b * c - d, `${a} + ${b * c} − ${d} = ${vn(a + b * c - d)}`, [a - b * c - d, -(a - b) * c - d, a + b * c + d]); }],
    'Ước, bội, lũy thừa': [
      () => { const [b, e] = pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [5, 2], [5, 3], [4, 3], [10, 3], [6, 2], [2, 6], [3, 4]]); return num(`${b}^{${e}} = ?`, b ** e, `${Array(e).fill(b).join(' × ')} = ${b ** e}`, [b * e, e ** b, b ** e + b]); },
      () => { const g = pick([4, 6, 8, 9, 12, 15]), [m, n] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]); return num(`ƯCLN(${g * m}, ${g * n}) = ?`, g, `${g * m} = ${g} × ${m}, ${g * n} = ${g} × ${n}, mà ${m} và ${n} nguyên tố cùng nhau`, [g / (g % 2 ? 3 : 2), g * m * n, g * 2]); },
      () => { const g = pick([2, 3, 4, 5, 6]), [m, n] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7]]); return num(`BCNN(${g * m}, ${g * n}) = ?`, g * m * n, `${g * m} × ${n} = ${g * m * n} là bội chung nhỏ nhất`, [g, g * g * m * n, g * m * n * 2]); }],
    'Phân số': [
      () => { let b = ri(2, 5), d; do d = ri(3, 7); while (d === b); const a = ri(1, b - 1), c = ri(1, d - 1); return frq(`${raw(a, b)} + ${raw(c, d)} = ?`, a * d + c * b, b * d, `Quy đồng mẫu ${b * d}: ${fr(a * d + c * b, b * d)}`, [[a + c, b + d], [a * c, b * d], [a * d + c * b + 1, b * d], [a * d + c * b - 1, b * d]]); },
      () => { const a = ri(1, 5), b = ri(a + 1, 9), c = ri(2, 7), d = ri(c + 1, 9); return frq(`${raw(a, b)} : ${raw(c, d)} = ?`, a * d, b * c, `Nhân với nghịch đảo: ${raw(a, b)} · ${raw(d, c)} = ${fr(a * d, b * c)}`, [[a * c, b * d], [b * c, a * d], [a * d + 1, b * c], [a + d, b + c]]); },
      () => { let a, b; do { a = ri(2, 5); b = ri(a + 1, 8); } while (gcd(a, b) > 1); const k = ri(3, 12); return num(`Biết ${raw(a, b)} của một số bằng ${a * k}. Số đó là bao nhiêu?`, b * k, `${a * k} : ${raw(a, b)} = ${a * k} · ${raw(b, a)} = ${b * k}`, [a * a * k / b, b * k + a, a * k + b]); }],
    'Tìm x': [
      () => { const x = ri(-12, 15) || 4, a = ri(3, 20); return num(`Tìm x:\nx + ${a} = ${vn(x + a)}`, x, `x = ${vn(x + a)} − ${a} = ${vn(x)}`, [x + 2 * a, -x, x + 1]); },
      () => { const x = ri(-6, 9) || 3, a = ri(2, 8), b = ri(2, 15); return num(`Tìm x:\n${a}x − ${b} = ${vn(a * x - b)}`, x, `${a}x = ${vn(a * x)}, x = ${vn(x)}`, [-x, x + 1, x - b]); },
      () => { const x = ri(-6, 9) || 5, a = ri(2, 7), b = ri(2, 9); return rnd() < 0.5 ? num(`Tìm x:\n${a} · (x − ${b}) = ${vn(a * (x - b))}`, x, `x − ${b} = ${vn(x - b)}, x = ${vn(x)}`, [x - b, x - 2 * b, -x]) : (c => num(`Tìm x:\n${c} − ${a}x = ${vn(c - a * x)}`, x, `${a}x = ${c} − ${br(c - a * x)} = ${vn(a * x)}, x = ${vn(x)}`, [-x, x + a, x + 1]))(ri(5, 30)); }]
  },
  7: {
    'Số hữu tỉ, lũy thừa': [
      () => { const d = pick([5, 7, 9, 11]), a = ri(1, d - 1); let c; do c = ri(1, d - 1); while (c === a); return frq(`−${raw(a, d)} + ${raw(c, d)} = ?`, c - a, d, `Tử: −${a} + ${c} = ${vn(c - a)}, được ${fr(c - a, d)}`, [[a - c, d], [-(a + c), d], [a + c, d], [c - a, 2 * d]]); },
      () => { const b = pick([2, 3, 5]), m = ri(3, 8), n = ri(2, 6), k = ri(0, 1); return k ? num(`${b}^{${m}} · ${b}^{${n}} = ${b}^{…}\nSố mũ là bao nhiêu?`, m + n, `Cùng cơ số thì cộng số mũ: ${m} + ${n} = ${m + n}`, [m * n, m - n, m + n + 1]) : num(`(${b}^{${m}})^{${n}} = ${b}^{…}\nSố mũ là bao nhiêu?`, m * n, `Lũy thừa của lũy thừa thì nhân số mũ: ${m} · ${n} = ${m * n}`, [m + n, m * n + 1, m ** 2]); },
      () => { const b = pick([2, 3, -2]), r = ri(2, 4), n = ri(3, 6), m = ri(4, 7), c = m + n - r, B = b < 0 ? '(−2)' : b; return num(`${B}^{${m}} · ${B}^{${n}} : ${B}^{${c}} = ?`, b ** r, `Số mũ: ${m} + ${n} − ${c} = ${r}. Kết quả ${B}^{${r}} = ${vn(b ** r)}`, [b * r, -(b ** r), b ** (r + 1)]); }],
    'Tỉ lệ': [
      () => { const a = ri(2, 9), k = ri(2, 6); let b; do b = ri(2, 9); while (b === a); return num(`Tìm x biết:\n${'{x/' + b * k + '}'} = ${raw(a, b)}`, a * k, `x = ${b * k} · ${a} : ${b} = ${a * k}`, [a * b, a + k, a * k + 1]); },
      () => { let a = ri(2, 6), b; do b = ri(2, 7); while (b === a); const k = ri(2, 8); return num(`Biết {x/${a}} = {y/${b}} và x + y = ${(a + b) * k}. Tìm x.`, a * k, `{x/${a}} = {y/${b}} = {x+y/${a + b}} = ${k}, x = ${a} · ${k} = ${a * k}`, [b * k, k, a * k + a]); },
      () => { const [a, d, b] = pick([[6, 10, 4], [8, 6, 12], [5, 12, 10], [9, 8, 6], [10, 6, 15], [4, 15, 6], [12, 5, 10], [6, 14, 7]]); return num(`${a} công nhân làm xong trong ${d} ngày. ${b} công nhân (năng suất như nhau) làm trong mấy ngày?`, a * d / b, `Tỉ lệ nghịch: ${a} · ${d} : ${b} = ${a * d / b} (ngày)`, [b * d / a, d + a - b, a * d / b + 2], 'ngày'); }],
    'Góc và tam giác': [
      () => { const a = ri(6, 16) * 5, b = ri(4, 14) * 5; return num(`Tam giác ABC có Â = ${a}°, B̂ = ${b}°. Góc C bằng bao nhiêu độ?`, 180 - a - b, `180° − ${a}° − ${b}° = ${180 - a - b}°`, [a + b, 180 - a, 190 - a - b], '°'); },
      () => { const a = ri(2, 14) * 10; return rnd() < 0.5 ? num(`Tam giác cân có góc ở đỉnh ${a}°. Mỗi góc ở đáy bằng bao nhiêu độ?`, (180 - a) / 2, `(180° − ${a}°) : 2 = ${(180 - a) / 2}°`, [180 - a, a / 2, a], '°') : (b => num(`Tam giác cân có góc ở đáy ${b}°. Góc ở đỉnh bằng bao nhiêu độ?`, 180 - 2 * b, `180° − 2 · ${b}° = ${180 - 2 * b}°`, [180 - b, (180 - b) / 2, b], '°'))(ri(6, 16) * 5); },
      () => { const a = ri(6, 14) * 5, b = ri(6, 14) * 5; return num(`Góc ngoài tại đỉnh C của tam giác ABC bằng ${a + b}°, Â = ${a}°. Góc B bằng bao nhiêu độ?`, b, `Góc ngoài bằng tổng hai góc trong không kề: ${a + b}° − ${a}° = ${b}°`, [180 - a - b, 180 - a, a], '°'); }],
    'Biểu thức': [
      () => { const a = ri(2, 9), b = ri(-9, 9) || 4, x = ri(2, 8); return num(`Giá trị của ${lin(a, b)} khi x = ${x} là bao nhiêu?`, a * x + b, `${a} · ${x}${pm(b)} = ${vn(a * x + b)}`, [a + x + b, a * x - b, a * (x + b)]); },
      () => { const a = ri(2, 5), b = ri(-9, 9) || 3, x = -ri(1, 4); return num(`Giá trị của ${a}x^{2}${pm(b)} khi x = ${vn(x)} là bao nhiêu?`, a * x * x + b, `${a} · ${x * x}${pm(b)} = ${vn(a * x * x + b)}`, [-a * x * x + b, (a * x) ** 2 + b, a * x * 2 + b]); },
      () => { const a = ri(5, 9), b = ri(1, 9), c = ri(2, a - 2), d = ri(1, 9); return cho(`Thu gọn:\n(${a}x + ${b}) − (${c}x − ${d})`, lin(a - c, b + d), [lin(a - c, b - d), lin(a + c, b + d), lin(a - c, -(b + d)), lin(a + c, b - d)], `Bỏ ngoặc đổi dấu: ${a}x + ${b} − ${c}x + ${d} = ${lin(a - c, b + d)}`); }]
  },
  8: {
    'Hằng đẳng thức': [
      () => { const a = ri(2, 9), s = pick([1, -1]), z = s > 0 ? '+' : '−'; return cho(`Khai triển (x ${z} ${a})^{2}`, `x^{2} ${z} ${2 * a}x + ${a * a}`, [`x^{2} + ${a * a}`, `x^{2} ${z} ${a}x + ${a * a}`, `x^{2} ${z} ${2 * a}x − ${a * a}`], `(x ${z} ${a})^{2} = x^{2} ${z} 2 · ${a}x + ${a}^{2}`); },
      () => { const a = ri(2, 9), k = ri(1, 4), K = k === 1 ? 'x' : k + 'x'; return cho(`Phân tích thành nhân tử:\n${k === 1 ? '' : k * k}x^{2} − ${a * a}`, `(${K} − ${a})(${K} + ${a})`, [`(${K} − ${a})^{2}`, `(${K} − ${a * a})(${K} + ${a * a})`, `(${K} + ${a})^{2}`], `Hiệu hai bình phương: A^{2} − B^{2} = (A − B)(A + B)`); },
      () => { const m = pick([50, 100]), d = ri(1, m === 50 ? 9 : 5), t = ri(0, 1); if (t) { const a = ri(3, 12); return num(`x^{2} + ${2 * a}x + … là bình phương của một tổng.\nSố còn thiếu là bao nhiêu?`, a * a, `2 · x · ${a} = ${2 * a}x nên số còn thiếu là ${a}^{2} = ${a * a}`, [a, 2 * a, 4 * a * a]); } return num(`Tính nhanh:\n${m + d}^{2} − ${m - d}^{2}`, 4 * m * d, `(${m + d} − ${m - d})(${m + d} + ${m - d}) = ${2 * d} · ${2 * m} = ${vn(4 * m * d)}`, [4 * d * d, 2 * m * d, 4 * m * d + 2 * d]); }],
    'Phương trình': [
      () => { const x = ri(-9, 9) || 2, a = ri(2, 9), b = -a * x; return num(`Giải phương trình:\n${lin(a, b)} = 0`, x, `${a}x = ${vn(-b)}, x = ${vn(x)}`, [-x, x + 1, x + a]); },
      () => { const x = ri(-6, 9) || 4, a = ri(4, 9), c = ri(1, a - 2), b = ri(-9, 9) || 5, d = (a - c) * x + b; return num(`Giải phương trình:\n${lin(a, b)} = ${lin(c, d)}`, x, `${a - c}x = ${vn(d - b)}, x = ${vn(x)}`, [-x, x + 1, x - 2]); },
      () => { if (rnd() < 0.45) return buocSai(); const x = ri(-5, 8) || 3, a = ri(3, 6), c = pick([1, 2]), b = ri(1, 6), d = a * (x + b) - c * x; return num(`Giải phương trình:\n${a}(x + ${b}) = ${lin(c, d)}`, x, `${a}x + ${a * b} = ${lin(c, d)}, ${a - c}x = ${vn(d - a * b)}, x = ${vn(x)}`, [-x, x + b, x + 1]); }],
    'Định lí Pythagore': [
      () => { const [a, b, c] = pick(PYT); return num(`Tam giác vuông có hai cạnh góc vuông ${a} cm và ${b} cm. Cạnh huyền dài bao nhiêu?`, c, `√[${a}² + ${b}²] = √[${c * c}] = ${c} (cm)`, [a + b, c + 1, c - 1], 'cm'); },
      () => { const [a, b, c] = pick(PYT); return num(`Tam giác vuông có cạnh huyền ${c} cm, một cạnh góc vuông ${b} cm. Cạnh còn lại dài bao nhiêu?`, a, `√[${c}² − ${b}²] = √[${a * a}] = ${a} (cm)`, [c - b, a + 1, a + 2], 'cm'); },
      () => { const [a, b, c] = pick(PYT); return num(`Tam giác cân có cạnh bên ${c} cm, đáy ${2 * a} cm. Đường cao ứng với đáy dài bao nhiêu?`, b, `Nửa đáy ${a} cm. √[${c}² − ${a}²] = √[${b * b}] = ${b} (cm)`, [c - a, b + 1, b - 1], 'cm'); }],
    'Hàm số bậc nhất': [
      () => { const a = pick([-4, -3, -2, 2, 3, 4, 5]), b = ri(-9, 9) || 1, x = ri(-4, 5) || 2; return num(`Cho y = ${lin(a, b)}. Khi x = ${vn(x)} thì y bằng bao nhiêu?`, a * x + b, `y = ${vn(a)} · ${br(x)}${pm(b)} = ${vn(a * x + b)}`, [-a * x + b, a * x - b, a + x + b]); },
      () => { const a = pick([-3, -2, 2, 3, 4]), x = ri(0, 3), d = ri(1, 4), y = ri(-3, 6); return num(`Đường thẳng đi qua A(${x}; ${vn(y)}) và B(${x + d}; ${vn(y + a * d)}). Hệ số góc bằng bao nhiêu?`, a, `(${vn(y + a * d)} − ${br(y)}) : (${x + d} − ${x}) = ${vn(a)}`, [-a, a * d, a + 1]); },
      () => { const x = ri(-4, 6) || 1, a = ri(3, 6), c = ri(1, a - 1), b = ri(-6, 6) || 2, d = (a - c) * x + b; return num(`Hai đường thẳng y = ${lin(a, b)} và y = ${lin(c, d)} cắt nhau tại điểm có hoành độ bao nhiêu?`, x, `${lin(a, b)} = ${lin(c, d)}, ${co(a - c, 'x')} = ${vn(d - b)}, x = ${vn(x)}`, [-x, a * x + b, x + 1]); }]
  },
  9: {
    'Căn bậc hai': [
      () => { const a = ri(6, 20), b = ri(2, 5); return rnd() < 0.5 ? num(`√[${a * a}] = ?`, a, `Vì ${a}^{2} = ${a * a}`, [a + 1, a - 1, a + 2]) : num(`√[${a * a}] − √[${b * b}] = ?`, a - b, `${a} − ${b} = ${a - b}`, [a + b, a - b + 1, a - b - 1]); },
      () => { const k = pick([2, 3, 5, 6, 7]), p = ri(2, 7); return cho(`Rút gọn √[${p * p * k}]`, `${p}√[${k}]`, [`${k}√[${p}]`, `${p * p}√[${k}]`, `${p + 1}√[${k}]`], `√[${p * p * k}] = √[${p * p} · ${k}] = ${p}√[${k}]`); },
      () => { const k = pick([2, 3, 5]); if (rnd() < 0.5) { const p = ri(2, 5), q = ri(2, 6), w = ri(1, 4), t = p + q + w; return cho(`Rút gọn √[${p * p * k}] + √[${q * q * k}] + ${w === 1 ? '' : w}√[${k}]`, `${t}√[${k}]`, [`${t - w}√[${k}]`, `√[${(p * p + q * q) * k}]`, `${t + 1}√[${k}]`], `${p}√[${k}] + ${q}√[${k}] + ${w === 1 ? '' : w}√[${k}] = ${t}√[${k}]`); } const m = ri(2, 6); return cho(`Trục căn thức ở mẫu: {${m * k}/√${k}}`, `${m}√[${k}]`, [`${m * k}√[${k}]`, `${m + 1}√[${k}]`, `√[${m}]`], `Nhân tử và mẫu với √[${k}]: ${m * k}√[${k}] : ${k} = ${m}√[${k}]`); }],
    'Phương trình bậc hai': [
      () => { const a = ri(1, 9), b = ri(1, 9); return num(`x^{2} − ${a + b}x + ${a * b} = 0 có tổng hai nghiệm bằng bao nhiêu?`, a + b, `Theo Viète: S = −b/a = ${a + b}`, [-(a + b), a * b, Math.abs(a - b) || 1]); },
      () => { const p = ri(-5, 7) || 2, q = p + ri(1, 5), Q = q || 1, P = p, s = P + Q, t = P * Q; return num(`Tìm nghiệm lớn hơn của\nx^{2}${s ? (s > 0 ? ' − ' : ' + ') + co(Math.abs(s), 'x') : ''}${pm(t)} = 0`, Math.max(P, Q), `(x${pm(-P)})(x${pm(-Q)}) = 0, nghiệm ${vn(P)} và ${vn(Q)}`, [-Math.max(P, Q), Math.min(P, Q), Math.max(P, Q) + 1]); },
      () => { const a = ri(1, 6), b = a + ri(1, 5), s = a + b, p = a * b; return num(`x^{2} − ${s}x + ${p} = 0 có hai nghiệm x₁, x₂. Tính x₁² + x₂².`, s * s - 2 * p, `S² − 2P = ${s}² − 2 · ${p} = ${s * s - 2 * p}`, [s * s, s * s - p, s * s + 2 * p]); }],
    'Hệ phương trình': [
      () => { const x = ri(2, 12), y = ri(1, x - 1); return num(`x + y = ${x + y} và x − y = ${x - y}. Tìm x.`, x, `Cộng hai vế: 2x = ${2 * x}, x = ${x}`, [y, 2 * x, x + 1]); },
      () => { const x = ri(1, 8), y = ri(-4, 7) || 2, a = ri(2, 5); return num(`${a}x + y = ${vn(a * x + y)} và x + y = ${vn(x + y)}. Tìm x.`, x, `Trừ hai vế: ${co(a - 1, 'x')} = ${vn((a - 1) * x)}, x = ${x}`, [y, x + 1, -x]); },
      () => { const x = ri(1, 7), y = ri(1, 6), a = ri(2, 4), b = ri(2, 4), k = ri(2, 3), c = a + ri(1, 3); return num(`${a}x + ${b}y = ${a * x + b * y} và ${c}x + ${b * k}y = ${c * x + b * k * y}. Tìm y.`, y, c === a * k ? '' : `Giải hệ được x = ${x}, y = ${y}. Thử lại: ${a} · ${x} + ${b} · ${y} = ${a * x + b * y}`, [x, y + 1, y - 1]); }],
    'Lượng giác, đường tròn': [
      () => { const [a, b, c] = pick(PYT.slice(0, 5)), f = pick(['sin', 'cos', 'tan']), v = { sin: [b, c], cos: [a, c], tan: [b, a] }[f]; return frq(`Tam giác ABC vuông tại A, AB = ${a}, AC = ${b}, BC = ${c}. ${f} B = ?`, v[0], v[1], `${f} B = ${{ sin: 'đối/huyền = AC/BC', cos: 'kề/huyền = AB/BC', tan: 'đối/kề = AC/AB' }[f]} = ${fr(...v)}`, [[a, c], [b, c], [b, a], [a, b], [c, a]]); },
      () => { const T = { 'sin 30°': '{1/2}', 'cos 60°': '{1/2}', 'sin 45°': '{√2/2}', 'cos 45°': '{√2/2}', 'sin 60°': '{√3/2}', 'cos 30°': '{√3/2}', 'tan 45°': '1', 'tan 60°': '√[3]', 'tan 30°': '{√3/3}' }, k = pick(Object.keys(T)); return cho(`${k} = ?`, T[k], ['{1/2}', '{√2/2}', '{√3/2}', '1', '√[3]', '{√3/3}'].filter(v => v !== T[k]), `Giá trị đặc biệt: ${k} = ${T[k]}`); },
      () => { const [d, h, R] = pick(PYT); if (rnd() < 0.6) return num(`Đường tròn bán kính ${R} cm, dây AB cách tâm ${d} cm. Dây AB dài bao nhiêu?`, 2 * h, `Nửa dây: √[${R}² − ${d}²] = ${h}. AB = 2 · ${h} = ${2 * h} (cm)`, [h, 2 * h + 2, 2 * d === 2 * h ? R : 2 * d], 'cm'); const k = ri(4, 15); return num(`Tam giác vuông có cạnh huyền ${2 * k} cm, một góc 30°. Cạnh đối diện góc 30° dài bao nhiêu?`, k, `${2 * k} · sin 30° = ${k} (cm)`, [2 * k, k + 2, k - 1], 'cm'); }]
  }
};
// Đề tự biên soạn theo các mạch kiến thức tham khảo tại giaokhoaonline.com.
// Nguồn và phạm vi đối chiếu: xem NGUON-CAU-HOI.md. Mỗi mảng có 3 mức.
Object.assign(KHO[3], {
  'Đo lường và thời gian': [
    () => { const m = ri(2, 8), c = ri(1, 9) * 10; return num(`${m} m ${c} cm bằng bao nhiêu xăng-ti-mét?`, m * 100 + c, `1 m = 100 cm; ${m} × 100 + ${c} = ${m * 100 + c} cm`, [], 'cm'); },
    () => { const h = ri(7, 16), m = ri(1, 5) * 5, d = ri(2, 6) * 5; return num(`Buổi học bắt đầu lúc ${h} giờ ${m} phút và kéo dài ${d} phút. Khi kết thúc, phần phút trên đồng hồ điện tử là bao nhiêu?`, (m + d) % 60, `Cộng thêm ${d} phút vào ${m} phút${m + d >= 60 ? ', đổi 60 phút thành 1 giờ' : ''}: còn ${(m + d) % 60} phút.`, [], 'phút'); },
    () => { const kg = ri(2, 6), g = ri(1, 8) * 100, bot = ri(1, kg - 1) * 1000; return num(`Bao gạo nặng ${kg} kg ${g} g. Lấy ra ${vn(bot)} g. Trong bao còn bao nhiêu gam?`, kg * 1000 + g - bot, `Đổi ra ${kg * 1000 + g} g rồi trừ ${bot} g: còn ${kg * 1000 + g - bot} g.`, [], 'g'); }
  ],
  'Tiền và mua bán': [
    () => { const a = ri(2, 9), b = ri(1, 5); return num(`Có ${a} tờ 1 000 đồng và ${b} tờ 2 000 đồng. Có tất cả bao nhiêu đồng?`, a * 1000 + b * 2000, `${a} × 1 000 + ${b} × 2 000 = ${vn(a * 1000 + b * 2000)} đồng.`, [], 'đồng'); },
    () => { const gia = ri(2, 5) * 1000, n = ri(2, 4); return num(`Mua ${n} quyển vở, mỗi quyển ${vn(gia)} đồng. Đưa 50 000 đồng thì được trả lại bao nhiêu?`, 50000 - n * gia, `Tiền mua vở: ${n} × ${vn(gia)} = ${vn(n * gia)}. Tiền thừa: ${vn(50000 - n * gia)} đồng.`, [], 'đồng'); },
    () => { const gia = ri(2, 6) * 1000, n = ri(3, 7), them = ri(1, n - 1); return num(`${n} chiếc bút cùng giá có tổng tiền ${vn(n * gia)} đồng. Mua thêm ${them} chiếc như vậy cần bao nhiêu đồng?`, gia * them, `Một chiếc giá ${vn(n * gia)} : ${n} = ${vn(gia)} đồng. Cần thêm ${vn(gia * them)} đồng.`, [], 'đồng'); }
  ],
  'Số liệu và khả năng': [
    () => { const a = ri(3, 12), b = ri(3, 12), c = ri(3, 12); return num(`Số cây ba tổ trồng được lần lượt là ${a}, ${b}, ${c}. Cả ba tổ trồng bao nhiêu cây?`, a + b + c, `Cộng số cây ba tổ: ${a} + ${b} + ${c} = ${a + b + c}.`, [], 'cây'); },
    () => { const a = ri(3, 12); return cho(`Hộp chỉ có ${a} viên bi xanh. Lấy 1 viên bi, việc lấy được bi đỏ có khả năng thế nào?`, 'Không thể', ['Chắc chắn', 'Có thể nhưng không chắc', 'Không đủ thông tin'], 'Hộp không có bi đỏ nên không thể lấy được bi đỏ.'); },
    () => { const a = ri(8, 20), b = ri(8, 20), c = ri(3, 7); return num(`Tổ Một góp ${a} quyển sách, tổ Hai góp ${b} quyển. Cả lớp góp ${a + b + c} quyển. Tổ Ba góp bao nhiêu quyển?`, c, `Tổ Ba góp ${a + b + c} − ${a} − ${b} = ${c} quyển.`, [], 'quyển'); }
  ]
});
Object.assign(KHO[4], {
  'Đơn vị đo': [
    () => { const a = ri(2, 8), b = ri(1, 9); return num(`${a} tấn ${b} tạ bằng bao nhiêu ki-lô-gam?`, a * 1000 + b * 100, `1 tấn = 1 000 kg, 1 tạ = 100 kg; tổng ${a * 1000 + b * 100} kg.`, [], 'kg'); },
    () => { const a = ri(2, 12), b = ri(1, 9) * 10; return num(`${a} m² ${b} dm² bằng bao nhiêu đề-xi-mét vuông?`, a * 100 + b, `1 m² = 100 dm²; ${a} × 100 + ${b} = ${a * 100 + b}.`, [], 'dm²'); },
    () => { const h = ri(1, 3), m = ri(10, 40), bot = ri(2, 8) * 5; return num(`Có ${h} giờ ${m} phút để hoàn thành nhiệm vụ. Đã dùng ${bot} phút. Còn bao nhiêu phút?`, h * 60 + m - bot, `Đổi thời gian thành ${h * 60 + m} phút rồi trừ ${bot}, còn ${h * 60 + m - bot} phút.`, [], 'phút'); }
  ],
  'Đọc số liệu': [
    () => { const a = ri(2, 8), b = a + ri(1, 4), c = ri(1, a); return num(`Bảng số sách: tổ Một ${a}, tổ Hai ${b}, tổ Ba ${c}. Tổ góp nhiều nhất có bao nhiêu quyển?`, b, `So sánh ba số: ${b} lớn nhất.`, [], 'quyển'); },
    () => { const a = ri(8, 25), d = ri(3, 9); return num(`Biểu đồ ghi thứ Hai bán ${a} chiếc bánh, thứ Ba bán ${a + d} chiếc. Thứ Ba bán nhiều hơn mấy chiếc?`, d, `${a + d} − ${a} = ${d} chiếc.`, [], 'chiếc'); },
    () => { const a = ri(8, 20), b = ri(8, 20), c = ri(8, 20), d = ri(8, 20); return num(`Bốn ngày thu gom lần lượt ${a}, ${b}, ${c}, ${d} kg giấy. Muốn đạt 100 kg thì ngày thứ năm phải thu thêm bao nhiêu?`, 100 - a - b - c - d, `Bốn ngày được ${a + b + c + d} kg; cần 100 − ${a + b + c + d} = ${100 - a - b - c - d} kg.`, [], 'kg'); }
  ],
  'Phân số trong thực tế': [
    () => { const d = ri(3, 9), n = ri(1, d - 1); return frq(`Bánh chia ${d} phần bằng nhau, ăn ${n} phần. Phân số chỉ phần bánh đã ăn là gì?`, n, d, `Đã ăn ${n} trong ${d} phần nên được ${fr(n, d)}.`, [[d, n], [n, d + 1], [n + 1, d], [n, d + 2]]); },
    () => { const d = ri(3, 8), n = ri(1, d - 1), k = ri(3, 9); return num(`Thư viện có ${d * k} quyển truyện. Cho mượn ${raw(n, d)} số truyện. Đã cho mượn bao nhiêu quyển?`, n * k, `${d * k} : ${d} × ${n} = ${n * k} quyển.`, [], 'quyển'); },
    () => { const d = ri(4, 9), n = ri(1, d - 2), k = ri(3, 8); return num(`Có ${d * k} hạt giống, đã gieo ${raw(n, d)} số hạt. Còn lại bao nhiêu hạt?`, (d - n) * k, `Đã gieo ${n * k} hạt; còn ${d * k} − ${n * k} = ${(d - n) * k}.`, [], 'hạt'); }
  ]
});
Object.assign(KHO[5], {
  'Tỉ số và bản đồ': [
    () => { const cm = ri(2, 9), ti = ri(1, 9) * 1000; return num(`Bản đồ tỉ lệ 1 : ${vn(ti)} có đoạn đường dài ${cm} cm. Đoạn đường thật dài bao nhiêu mét?`, cm * ti / 100, `Thật dài ${cm} × ${vn(ti)} = ${vn(cm * ti)} cm = ${vn(cm * ti / 100)} m.`, [], 'm'); },
    () => { const a = ri(2, 4), b = a + ri(1, 3), u = ri(3, 9); return num(`Hai đội có tổng ${u * (a + b)} bạn. Tỉ số số bạn đội Một và đội Hai là ${a} : ${b}. Đội Một có bao nhiêu bạn?`, a * u, `Tổng số phần: ${a + b}; một phần ${u} bạn. Đội Một: ${a} × ${u} = ${a * u}.`, [], 'bạn'); },
    () => { const a = ri(2, 4), b = a + ri(1, 4), u = ri(4, 12); return num(`Số cây đội Hai gấp ${raw(b, a)} số cây đội Một và nhiều hơn ${u * (b - a)} cây. Đội Hai trồng bao nhiêu cây?`, b * u, `Hiệu số phần: ${b} − ${a} = ${b - a}; một phần ${u} cây. Đội Hai: ${b * u} cây.`, [], 'cây'); }
  ],
  'Thể tích và đơn vị': [
    () => { const a = ri(2, 9), b = ri(1, 9) * 100; return num(`${a} dm³ ${b} cm³ bằng bao nhiêu xăng-ti-mét khối?`, a * 1000 + b, `1 dm³ = 1 000 cm³; tổng ${a * 1000 + b} cm³.`, [], 'cm³'); },
    () => { const a = ri(3, 9); return num(`Khối lập phương có cạnh ${a} cm. Thể tích bằng bao nhiêu?`, a ** 3, `${a} × ${a} × ${a} = ${a ** 3} cm³.`, [], 'cm³'); },
    () => { const b = ri(3, 7), a = b + ri(1, 4), h = ri(2, 6); return num(`Bể hộp chữ nhật đáy dài ${a} dm, rộng ${b} dm. Mực nước cao ${h} dm. Thêm ${a * b} lít thì nước cao bao nhiêu đề-xi-mét?`, h + 1, `1 lít = 1 dm³. Nước dâng ${a * b} : (${a} × ${b}) = 1 dm; cao ${h + 1} dm.`, [], 'dm'); }
  ],
  'Dữ liệu và cơ hội': [
    () => { const n = ri(3, 9) * 20, p = pick([10, 20, 25, 50]); return num(`Biểu đồ ghi ${p}% trong ${n} học sinh thích cờ vua. Có bao nhiêu bạn thích cờ vua?`, n * p / 100, `${n} × ${p} : 100 = ${n * p / 100} bạn.`, [], 'bạn'); },
    () => { const n = ri(3, 10) * 5, a = ri(1, n - 1); return frq(`Tung đồng xu ${n} lần, mặt sấp xuất hiện ${a} lần. Tỉ số số lần xuất hiện mặt sấp so với tổng số lần tung là gì?`, a, n, `Lấy số lần sấp chia tổng số lần: ${fr(a, n)}.`, [[n, a], [n - a, n + 1], [a + 1, n], [a, n + 1]]); },
    () => { const n = ri(3, 10) * 20, a = pick([10, 20, 25]), b = pick([30, 40, 50]); return num(`Trong ${n} học sinh, ${a}% chọn bơi, ${b}% chọn bóng đá, còn lại chọn cờ vua. Mỗi bạn chọn đúng một môn. Có mấy bạn chọn cờ vua?`, n * (100 - a - b) / 100, `Cờ vua chiếm 100 − ${a} − ${b} = ${100 - a - b}%; có ${n * (100 - a - b) / 100} bạn.`, [], 'bạn'); }
  ]
});
Object.assign(KHO[6], {
  'Hình học cơ bản': [
    () => { const a = ri(3, 12), b = ri(3, 12); return num(`B nằm giữa A và C. AB = ${a} cm, BC = ${b} cm. AC dài bao nhiêu?`, a + b, `AC = AB + BC = ${a + b} cm.`, [], 'cm'); },
    () => { const a = ri(3, 20); return num(`M là trung điểm AB, AM = ${a} cm. AB dài bao nhiêu?`, 2 * a, `AM = MB nên AB = 2 × ${a} = ${2 * a} cm.`, [], 'cm'); },
    () => { const a = ri(4, 16) * 10, b = ri(1, a / 10 - 1) * 10; return num(`Tia Oz nằm trong góc xOy = ${a}°. Biết góc xOz = ${b}°. Góc zOy bằng bao nhiêu độ?`, a - b, `Hai góc kề nhau: góc zOy = ${a}° − ${b}° = ${a - b}°.`, [], '°'); }
  ],
  'Thập phân và làm tròn': [
    () => { const a = ri(1001, 9999); return num(`Làm tròn ${vn(a / 100)} đến hàng đơn vị.`, Math.round(a / 100), `Xét chữ số hàng phần mười; kết quả ${Math.round(a / 100)}.`, []); },
    () => { const a = ri(11, 99), b = ri(11, 99); return num(`Tính ${vn(a / 10)} × ${vn(b / 10)}.`, a * b / 100, `Nhân mỗi thừa số với 10 được ${a} và ${b}; tích tăng 100 lần. Vì vậy lấy ${a} × ${b} : 100 = ${vn(a * b / 100)}.`, []); },
    () => { const gia = ri(10, 50) * 10000, p = pick([5, 10, 15, 20]); return num(`Vật phẩm giá ${vn(gia)} đồng, giảm ${p}%. Mua hai vật phẩm cùng loại sau giảm giá cần bao nhiêu đồng?`, 2 * gia * (100 - p) / 100, `Mỗi món còn ${vn(gia * (100 - p) / 100)} đồng; hai món ${vn(2 * gia * (100 - p) / 100)} đồng.`, [], 'đồng'); }
  ],
  'Dữ liệu và thực nghiệm': [
    () => { const a = ri(2, 8), n = ri(3, 7); return num(`Biểu đồ tranh có ${n} hình cây. Mỗi hình biểu diễn ${a} cây thật. Có bao nhiêu cây thật?`, a * n, `${n} × ${a} = ${a * n} cây.`, [], 'cây'); },
    () => { const n = ri(3, 10) * 10, a = ri(1, n - 1); return frq(`Gieo xúc xắc ${n} lần, có ${a} lần xuất hiện mặt 6. Xác suất thực nghiệm của mặt 6 là bao nhiêu?`, a, n, `Số lần xuất hiện chia số lần thử: ${fr(a, n)}.`, [[n, a], [a + 1, n], [a, n + 1], [n - a, n + 1]]); },
    () => { const a = ri(5, 20), b = ri(5, 20), c = ri(5, 20), d = ri(5, 20); return num(`Bảng thu gom giấy (kg): lớp 6A tuần 1: ${a}, tuần 2: ${b}; lớp 6B tuần 1: ${c}, tuần 2: ${d}. Hai lớp thu được tất cả bao nhiêu kg?`, a + b + c + d, `Cộng bốn ô trong bảng: ${a + b + c + d} kg.`, [], 'kg'); }
  ]
});
Object.assign(KHO[7], {
  'Số thực': [
    () => { const a = ri(2, 15); return num(`Căn bậc hai số học của ${a * a} bằng bao nhiêu?`, a, `Số không âm có bình phương bằng ${a * a} là ${a}.`, [-a, a * a, a + 1]); },
    () => { const a = ri(2, 20), b = ri(1, 9) / 10; return num(`Tính |−${vn(a + b)}|.`, a + b, `Giá trị tuyệt đối là khoảng cách đến 0: ${vn(a + b)}.`, [-(a + b), a - b, a + 1]); },
    () => { const a = ri(2, 10), b = ri(1, 9); return num(`Tính √[${a * a}] + |−${b}|.`, a + b, `${a} + ${b} = ${a + b}.`, [a - b, -a + b, a * a + b]); }
  ],
  'Đa thức một biến': [
    () => { const a = ri(2, 8), b = ri(2, 8), c = ri(1, 9); return num(`Đa thức P(x) = ${a}x^{3} + ${b}x^{2} + ${c} có bậc bằng bao nhiêu?`, 3, 'Số mũ lớn nhất của x có hệ số khác 0 là 3.', [2, 1, 0]); },
    () => { const a = ri(2, 6), b = ri(1, 9), x = ri(-3, 3); return num(`P(x) = ${a}x^{2} + ${b}. Tính P(${vn(x)}).`, a * x * x + b, `P(${vn(x)}) = ${a} × ${br(x)}^{2} + ${b} = ${a * x * x + b}.`, [a * x + b, (a * x) ** 2 + b, a * x * x - b]); },
    () => { const a = ri(2, 9), x = ri(-8, 8) || 2; return num(`Số nào là nghiệm của đa thức P(x) = ${lin(a, -a * x)}?`, x, `P(x) = 0 khi ${a}x = ${vn(a * x)}, tức x = ${vn(x)}.`, [-x, x + 1, x - 1]); }
  ],
  'Thống kê và xác suất': [
    () => { const p = pick([10, 20, 25, 30, 50]); return num(`Biểu đồ hình quạt tròn có một phần chiếm ${p}%. Góc ở tâm của phần đó bằng bao nhiêu độ?`, 360 * p / 100, `360° × ${p} : 100 = ${360 * p / 100}°.`, [], '°'); },
    () => { const n = ri(2, 6) * 2; return frq(`Rút ngẫu nhiên một thẻ trong các thẻ đánh số từ 1 đến ${n}. Xác suất rút được số chẵn là bao nhiêu?`, n / 2, n, `Có ${n / 2} số chẵn trong ${n} thẻ đồng khả năng: ${fr(n / 2, n)}.`, [[1, n], [n - 1, n], [1, n + 1], [n, n + 1]]); },
    () => { const n = ri(3, 8), m = ri(2, 6); return frq(`Túi có ${n} bi xanh và ${m} bi đỏ cùng kích thước. Lấy ngẫu nhiên 1 viên. Xác suất lấy được bi đỏ là bao nhiêu?`, m, n + m, `Có ${m} bi đỏ trong ${n + m} viên đồng khả năng: ${fr(m, n + m)}.`, [[m, n], [m + 1, n + m], [m, n + m + 1], [1, n + m + 1]]); }
  ]
});
Object.assign(KHO[8], {
  'Phân thức đại số': [
    () => { const a = ri(2, 9); return num(`Phân thức {1/(x − ${a})} xác định khi x khác số nào?`, a, `Mẫu khác 0: x − ${a} ≠ 0, nên x ≠ ${a}.`, [-a, 0, a + 1]); },
    () => { const a = ri(2, 9), x = a + ri(1, 9); return num(`Với x = ${x}, tính {(x^{2} − ${a * a})/(x − ${a})}.`, x + a, `x ≠ ${a}; rút gọn thành x + ${a}, thay x = ${x} được ${x + a}.`, [x - a, x * x - a * a, x + a + 1]); },
    () => { const a = ri(2, 6), b = ri(1, 8), x = b + ri(2, 8); return frq(`Với x = ${x}, tính {${a}/(x − ${b})} + {1/(x − ${b})}.`, a + 1, x - b, `Cộng tử số, giữ mẫu: ${fr(a + 1, x - b)}.`, [[a + 1, 2 * (x - b)], [a, x - b], [a + 2, x - b], [a + 1, x - b + 1]]); }
  ],
  'Đồng dạng và hình khối': [
    () => { const a = ri(3, 9), k = ri(2, 5); return num(`Tam giác ABC đồng dạng A′B′C′, cạnh A′B′ gấp ${k} lần AB. Nếu BC = ${a} cm thì B′C′ dài bao nhiêu?`, a * k, `Cạnh tương ứng cùng tỉ số: ${a} × ${k} = ${a * k} cm.`, [], 'cm'); },
    () => { const a = ri(3, 8), h = ri(2, 8) * 3; return num(`Hình chóp tứ giác đều có cạnh đáy ${a} cm, chiều cao ${h} cm. Thể tích là bao nhiêu?`, a * a * h / 3, `V = diện tích đáy × chiều cao : 3 = ${a * a} × ${h} : 3 = ${a * a * h / 3} cm³.`, [], 'cm³'); },
    () => { const a = ri(2, 6), k = ri(2, 4); return num(`Hai tam giác đồng dạng có tỉ số cạnh lớn : nhỏ là ${k} : 1. Diện tích tam giác nhỏ là ${a} cm². Diện tích tam giác lớn bằng bao nhiêu?`, a * k * k, `Tỉ số diện tích bằng bình phương tỉ số cạnh: ${a} × ${k}^{2} = ${a * k * k} cm².`, [], 'cm²'); }
  ],
  'Xác suất của biến cố': [
    () => { const n = ri(3, 9); return frq(`Vòng quay có ${n} phần bằng nhau, chỉ một phần ghi ngôi sao. Quay ngẫu nhiên, xác suất trúng ngôi sao là bao nhiêu?`, 1, n, `Một kết quả thuận lợi trong ${n} kết quả đồng khả năng: ${fr(1, n)}.`, [[2, n], [1, n + 1], [n - 1, n + 1], [1, n + 2]]); },
    () => { const n = ri(8, 18), k = ri(2, 4), dem = Math.floor(n / k); return frq(`Chọn ngẫu nhiên một số nguyên từ 1 đến ${n}. Xác suất số đó chia hết cho ${k} là bao nhiêu?`, dem, n, `Có ${dem} bội của ${k} trong ${n} số: ${fr(dem, n)}.`, [[dem + 1, n], [dem, n + 1], [1, n], [dem, n + 2]]); },
    () => { const tong = pick([100, 200, 500]), trung = ri(2, 8) * (tong / 10), du = ri(2, 6) * 100; return num(`Thử ${tong} lần, sự kiện A xảy ra ${trung} lần. Dùng xác suất thực nghiệm đó, ước tính số lần A xảy ra trong ${du} lần thử tiếp theo.`, du * trung / tong, `Tần suất ${trung}/${tong}; ước tính ${du} × ${trung} : ${tong} = ${du * trung / tong} lần. Đây là ước tính.`, [], 'lần'); }
  ]
});
Object.assign(KHO[9], {
  'Hệ và bất phương trình': [
    () => { const x = ri(1, 9), y = ri(1, 9); return num(`Giải hệ: x + y = ${x + y}, x − y = ${vn(x - y)}. Giá trị x bằng bao nhiêu?`, x, `Cộng hai phương trình: 2x = ${2 * x}, nên x = ${x}.`, [y, x + y, x - y]); },
    () => { const a = ri(2, 6), b = ri(1, 8), x = ri(2, 10); return num(`Số nguyên nhỏ nhất thỏa mãn ${a}x + ${b} > ${a * x + b} là bao nhiêu?`, x + 1, `Chia hai vế cho ${a} > 0 được x > ${x}; số nguyên nhỏ nhất là ${x + 1}.`, [x, x - 1, x + 2]); },
    () => { const x = ri(2, 8), y = ri(2, 8), a = ri(2, 5); return num(`Giải hệ: x + y = ${x + y}, ${a}x + y = ${a * x + y}. Giá trị y bằng bao nhiêu?`, y, `Trừ hai phương trình: ${a - 1}x = ${(a - 1) * x}; x = ${x}, y = ${y}.`, [x, x + y, y + 1]); }
  ],
  'Đường tròn và hình khối': [
    () => { const a = ri(3, 15) * 10; return num(`Góc nội tiếp chắn cung có số đo ${a}°. Góc nội tiếp bằng bao nhiêu độ?`, a / 2, `Góc nội tiếp bằng nửa số đo cung bị chắn: ${a}° : 2 = ${a / 2}°.`, [], '°'); },
    () => { const a = ri(4, 14) * 10; return num(`Tứ giác ABCD nội tiếp đường tròn có góc A = ${a}°. Góc C bằng bao nhiêu độ?`, 180 - a, `Hai góc đối có tổng 180°: C = 180° − ${a}° = ${180 - a}°.`, [], '°'); },
    () => { const r = ri(2, 8), h = ri(2, 6) * 3; return num(`Hình nón bán kính đáy ${r} cm, chiều cao ${h} cm. Thể tích bằng kπ cm³. Tìm k.`, r * r * h / 3, `V = πr²h/3 = ${r * r * h / 3}π cm³ nên k = ${r * r * h / 3}.`, []); }
  ],
  'Tần số và xác suất': [
    () => { const n = pick([20, 25, 40, 50]), a = ri(1, n - 1); return num(`Khảo sát ${n} bạn, có ${a} bạn chọn bóng rổ. Tần số tương đối của lựa chọn bóng rổ bằng bao nhiêu phần trăm?`, a * 100 / n, `${a} : ${n} × 100 = ${vn(a * 100 / n)}%.`, [], '%'); },
    () => { const s = ri(3, 11), dem = 6 - Math.abs(7 - s); return frq(`Gieo hai xúc xắc cân đối, độc lập. Xác suất tổng số chấm bằng ${s} là bao nhiêu?`, dem, 36, `Có 36 cặp có thứ tự đồng khả năng; ${dem} cặp có tổng ${s}. Xác suất ${fr(dem, 36)}.`, [[dem + 1, 36], [dem, 12], [dem, 35], [dem + 2, 36]]); },
    () => { const n = ri(4, 9); return frq(`Có ${n} thẻ đánh số từ 1 đến ${n}. Rút lần lượt 2 thẻ, không hoàn lại. Xác suất cả hai số đều lớn hơn 2 là bao nhiêu?`, (n - 2) * (n - 3), n * (n - 1), `Có ${n * (n - 1)} cặp có thứ tự; ${(n - 2) * (n - 3)} cặp gồm hai số lớn hơn 2. Xác suất ${fr((n - 2) * (n - 3), n * (n - 1))}.`, [[(n - 2) ** 2, n ** 2], [n - 2, n], [n - 3, n], [1, n * (n - 1) + 1]]); }
  ]
});
const DO_NGHE = { rnd, ri, pick, mix, gcd, vn, br, fr, raw, co, pm, lin, num, cho, frq, TEN, PYT };
const THEM = (typeof KHO_THEM !== 'undefined' ? KHO_THEM : require('./kho-them.js'))(DO_NGHE), THEM_HK = (typeof KHO_HK !== 'undefined' ? KHO_HK : require('./kho-hk.js'))(DO_NGHE);
const CHU_DE = Object.fromEntries(Object.entries(KHO).map(([k, v]) => [k, [...Object.keys(v), ...Object.keys(THEM_HK[k])]])); // 7 nhóm gốc rồi tới các nhóm thêm để ôn học kì (lớp 8 có 3, lớp khác có 2)
// Dạng nào học ở học kì nào, theo mục lục SGK Kết nối tri thức (tập 1 = học kì 1, tập 2 = học kì 2). Mỗi chuỗi là một nhóm trong CHU_DE,
// sáu chữ số ứng với dễ-1, dễ-2, vừa-1, vừa-2, khó-1, khó-2; một chữ số là cả nhóm cùng học kì
const HK = {
  3: ['1', '111122', '2', '1', '122122', '2', '2', '1', '2'], 4: ['212222', '2', '1', '221122', '111112', '2', '2', '1', '1'],
  5: ['1', '2', '111112', '2', '2', '2', '2', '1', '1'], 6: ['1', '1', '2', '1', '222122', '2', '2', '1', '1'],
  7: ['1', '2', '111112', '2', '1', '2', '122222', '1', '2'], 8: ['1', '2', '2', '2', '2', '212222', '2', '1', '1', '1'], 9: ['1', '2', '1', '1', '1', '2', '2', '2', '2']
};
const hocKy = (lop, t, k, j) => +(HK[lop][t][k * 2 + j] || HK[lop][t][0]);
// Chương, chủ đề của sách theo học kì, để hiện cho học sinh biết ôn phần nào
const CHUONG = {
  3: [['Bảng nhân, bảng chia', 'Hình phẳng, hình khối', 'Nhân chia trong phạm vi 100 và 1 000', 'Đơn vị đo độ dài, khối lượng, dung tích', 'Biểu thức số'], ['Các số đến 100 000', 'Chu vi, diện tích', 'Cộng trừ nhân chia số lớn', 'Đồng hồ, tiền Việt Nam', 'Thống kê, xác suất']],
  4: [['Số có nhiều chữ số', 'Góc, hình bình hành', 'Đơn vị đo khối lượng, diện tích, thời gian', 'Cộng, trừ số lớn', 'Biểu thức chứa chữ', 'Tìm hai số khi biết tổng và hiệu'], ['Nhân, chia', 'Trung bình cộng', 'Thống kê', 'Phân số và phép tính phân số']],
  5: [['Ôn phân số, hỗn số', 'Số thập phân và phép tính', 'Đơn vị đo diện tích', 'Tam giác, hình thang, hình tròn'], ['Tỉ số, tỉ số phần trăm', 'Thể tích và hình khối', 'Vận tốc, quãng đường, thời gian', 'Thống kê, xác suất']],
  6: [['Tập hợp số tự nhiên', 'Tính chia hết, ƯCLN, BCNN', 'Số nguyên', 'Hình phẳng trong thực tiễn', 'Tính đối xứng'], ['Phân số', 'Số thập phân', 'Hình học cơ bản', 'Dữ liệu và xác suất thực nghiệm']],
  7: [['Số hữu tỉ', 'Số thực', 'Góc và đường thẳng song song', 'Tam giác bằng nhau', 'Biểu đồ hình quạt tròn'], ['Tỉ lệ thức', 'Biểu thức đại số, đa thức một biến', 'Biến cố và xác suất', 'Quan hệ trong tam giác', 'Hình khối']],
  8: [['Đa thức', 'Hằng đẳng thức', 'Tứ giác', 'Định lí Thalès', 'Dữ liệu và biểu đồ'], ['Phân thức đại số', 'Phương trình và hàm số bậc nhất', 'Xác suất', 'Tam giác đồng dạng, định lí Pythagore', 'Hình khối']],
  9: [['Hệ hai phương trình', 'Bất phương trình bậc nhất', 'Căn thức', 'Hệ thức lượng trong tam giác vuông', 'Đường tròn'], ['Hàm số y = ax², phương trình bậc hai', 'Tần số', 'Xác suất', 'Đường tròn ngoại tiếp, nội tiếp', 'Hình trụ, nón, cầu']]
};
const MAU = (lop, t, k) => [KHO[lop], THEM[lop], THEM_HK[lop]].flatMap(K => K[CHU_DE[lop][t]]?.[k] || []); // mọi dạng câu của một nhóm ở một mức
const GIAY = [15, 22, 32];

// Ra một câu: lop 3-9, t = vị trí trong CHU_DE[lop], k = độ khó (0-2), j = dạng thứ mấy (bỏ trống thì ngẫu nhiên)
// chiChon: chỉ ra câu chọn đáp án
function raCau(lop, t, k, chiChon, j) { const L = MAU(lop, t, k); j ??= ri(0, L.length - 1); let Q; do Q = motCau(L[j], lop, t, k, chiChon); while (Q.type === 'pick' && Q.opts.length < 4); Q.j = j; return Q; }
// Bộ trộn đề: rút hết các dạng của một mức rồi mới xáo lại, không ra 2 câu liền cùng nhóm, không lặp lại đề vừa gặp.
// Có hạt giống (seed) thì cùng seed luôn ra cùng dãy câu.
const hat = s => { let h = 2166136261; for (const x of String(s)) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return h >>> 0; };
const quay = h => () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// hk: 1 hoặc 2 thì chỉ ra dạng của học kì đó, 0 là cả năm
function taoDe(seed, hk = 0) {
  const ng = seed === undefined ? Math.random : quay(hat(seed)), tui = {}, gan = []; let cu = -1;
  return (lop, k, chiChon) => {
    const luu = nguon; nguon = ng; try {
      const T = tui[lop + '.' + k] ??= [], khac = () => T.filter(x => x[0] !== cu); if (!khac().length) T.push(...mix(CHU_DE[lop].flatMap((_, t) => MAU(lop, t, k).map((_, j) => [t, j]).filter(([, j]) => !hk || hocKy(lop, t, k, j) === hk))));
      const con = t => T.filter(x => x[0] === t).length, L = khac(), nhieu = Math.max(...L.map(x => con(x[0]))), x = L.find(x => con(x[0]) === nhieu), [t, j] = x; T.splice(T.indexOf(x), 1); cu = t; // lấy nhóm còn nhiều dạng nhất để cuối vòng không bị dồn một nhóm
      let Q; for (let n = 0; n < 12; n++) { Q = raCau(lop, t, k, chiChon, j); if (!gan.includes(Q.q)) break; } gan.push(Q.q); if (gan.length > 80) gan.shift(); return Q;
    } finally { nguon = luu; }
  };
}
function motCau(mau, lop, t, k, chiChon) {
  let o; do o = mau(); while (o.sol === '');
  const Q = { lop, t, k, q: o.q, sol: o.sol, time: GIAY[k] + (o.long || o.q.length > 110 ? 8 : 0), topic: CHU_DE[lop][t], unit: o.unit || '' };
  if (typeof o.a === 'number') {
    Q.a = vn(o.a); const f = Number.isInteger(o.a) ? [0.35, 0.5, 0.7][k] : 0.25;
    if (!chiChon && rnd() < f) { Q.type = 'fill'; return Q; }
    const S = new Set([Q.a]), dec = !Number.isInteger(o.a);
    for (const w of mix(o.wr)) if (S.size < 4 && Number.isFinite(w) && (dec || Number.isInteger(w)) && (w >= 0 || lop > 5)) S.add(vn(w));
    for (let i = 0; S.size < 4 && i < 200; i++) { const d = dec ? ri(1, 15) / 10 : ri(1, Math.max(4, Math.min(20, Math.abs(o.a) / 6 | 0))), w = o.a + d * pick([1, -1]); if (w >= 0 || lop > 5) S.add(vn(w)); }
    Q.type = 'pick'; Q.opts = mix([...S]); return Q;
  }
  Q.type = 'pick'; Q.a = o.a;
  if (o.keep) { Q.opts = o.keep; return Q; }
  const S = new Set([o.a]); for (const w of mix(o.opts)) if (S.size < 4) S.add(w);
  Q.opts = mix([...S]); return Q;
}
const dung = (Q, v) => v != null && (Q.type === 'pick' ? v === Q.a : v !== '' && Number(String(v).replace(/\s/g, '').replace('−', '-').replace(',', '.')) === Number(Q.a.replace(/\s/g, '').replace('−', '-').replace(',', '.')));
if (typeof module !== 'undefined') module.exports = { KHO, THEM, THEM_HK, HK, hocKy, CHUONG, CHU_DE, MAU, raCau, taoDe, dung, vn };
