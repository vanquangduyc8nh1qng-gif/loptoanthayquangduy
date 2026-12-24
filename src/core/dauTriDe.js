// Tệp tự sinh bởi scripts/build.mjs từ public/dau-tri/bode.js, đừng sửa tay.
// ĐẤU TRÍ - bộ đề của thầy cô: đọc đề gõ bằng chữ thường thành câu hỏi, báo lỗi từng câu.
'use strict';
const DE_MAX = 200, DE_MAU = `Tên: Ôn tập phân số

Câu 1: Tính 1/4 + 2/4
A. 3/8
*B. 3/4
C. 2/4
D. 1/4
Giải: Cùng mẫu số thì cộng hai tử số.

Câu 2: Một hình vuông có cạnh 5 cm. Diện tích là bao nhiêu?
Đáp án: 25 cm²
Giải: 5 × 5 = 25

Câu 3: Số nào chia hết cho 9?
A. 123   B. 235   C. 729   D. 401
Đáp án: C
`;
// chữ gõ thường -> ký hiệu của game: 3/4 thành phân số, x^2 thành số mũ, √16 hoặc √(x+1) thành căn
const kyHieu = s => s.trim().replace(/√\(([^()]*)\)/g, '√[$1]').replace(/√(\d+(?:,\d+)?)/g, '√[$1]').replace(/\^\(([^()]*)\)/g, '^{$1}').replace(/\^([-−]?(?:\d+|[a-zA-Z]))/g, '^{$1}').replace(/(?<![\p{L}\d{\/,.^])(\d+)\/(\d+)(?![\p{L}\d}\/]|[.,]\d)/gu, '{$1/$2}');
function doSo(s) { // "12,5 cm" -> ['12,5', 'cm']; không phải số thì null, viết mập mờ thì trả chuỗi báo lỗi
  const m = String(s).trim().match(/^([-−+]?)\s*(\d[\d .]*(?:,\d+)?)\s*(.*)$/); if (!m) return null; let n = m[2].trim(); const u = m[3].trim().replace(/(?<!\p{L})((?:[kdcm]|da|h)?m)\^[({]?([23])[)}]?(?!\d)/gu, (_, d, k) => d + '²³'[k - 2]); // cm^2 -> cm²
  if (u && !/^[\p{L}%°][\p{L}\d%°²³\/ ]*$/u.test(u) || /\s\d|(^|\s)(hoặc|hay|và|or|and)(\s|$)/iu.test(u)) return null;
  if (/^[1-9]\d{0,2}\.\d{3}$/.test(n)) return `không rõ ${n} là số nghìn hay số thập phân. Hãy gõ ${n.replace('.', '')} hoặc ${n.replace('.', ',')}.`;
  if (/^[1-9]\d{0,2}([ .]\d{3})+(,\d+)?$/.test(n)) n = n.replace(/[ .]/g, ''); else if (/^\d+\.\d+$/.test(n)) n = n.replace('.', ','); else if (!/^\d+(,\d+)?$/.test(n)) return null;
  n = n.replace(/^0+(?=\d)/, ''); return [(/[-−]/.test(m[1]) ? '−' : '') + n, u];
}
function giaTri(s) { // giá trị của một lựa chọn là số hoặc phân số, để nhắc khi hai lựa chọn bằng nhau
  const f = s.match(/^([-−]?)\{(\d+)\/(\d+)\}\s*(.*)$/); if (f) return (f[1] ? -1 : 1) * f[2] / f[3] + '|' + f[4]; const n = doSo(s); return Array.isArray(n) ? Number(n[0].replace('−', '-').replace(',', '.')) + '|' + n[1] : null;
}
function docDe(txt) { // -> { ten, cau: [...], loi: ['Câu 3: ...'], nhac: [...] }; loi là câu bị bỏ, nhac là câu vẫn dùng nhưng nên xem lại
  const R = { ten: '', cau: [], loi: [], nhac: [] }, L = []; let c = null, o = null, trong = false;
  const them = q => { c = { so: L.length + 1, q, opts: [], dung: [], da: '', sol: '', sai: '' }; L.push(c); o = 'q'; };
  const chon = d => { // đọc các lựa chọn trên một dòng, bắt buộc theo thứ tự A, B, C, D
    while (d) {
      const m = d.match(/^(\*?)\s*([A-D])\s*[.)]\s*(\*?)\s*/), k = 'ABCD'.indexOf(m[2]); if (k !== c.opts.length) c.sai ||= `các lựa chọn phải theo đúng thứ tự A, B, C, D (đang gặp ${m[2]} ở vị trí ${'ABCD'[c.opts.length] || 'thứ 5'}).`;
      let y = d.slice(m[0].length), t = ''; const s = k < 3 ? y.search(new RegExp('(^|\\s)\\*?\\s*' + 'ABCD'[k + 1] + '\\s*[.)]')) : -1; if (s >= 0) { t = y.slice(s).trim(); y = y.slice(0, s); }
      if (m[1] || m[3]) c.dung.push(c.opts.length); c.opts.push(y.trim()); if (/\s\*?[A-D]\s*[.)]\s*\S/.test(y)) c.sai ||= `lựa chọn ${m[2]} có lẫn lựa chọn khác. Hãy viết mỗi lựa chọn một dòng.`; d = t;
    } o = 'o';
  }, tach = d => { const s = d.search(/\s\*?\s*A\s*[.)]\s*.*\s\*?\s*B\s*[.)]/); if (s < 0) return them(d); them(d.slice(0, s)); chon(d.slice(s).trim()); }; // đề và lựa chọn viết chung một dòng
  for (let d of String(txt).replace(/\r\n?/g, '\n').normalize('NFC').split('\n')) {
    d = d.replace(/[\u00a0\t]/g, ' ').trim(); if (!d) { trong = true; continue; } let m;
    if (!c && (m = d.match(/^tên(?: đề| bộ đề)?\s*:\s*(.+)$/i))) { R.ten = m[1].slice(0, 60); continue; }
    if ((m = d.match(/^câu(?: hỏi)?\s*\d+\s*\(\s*khó\s*\)\s*[.:)]?\s*(.*)$/i))) { tach(m[1]); c.kho = 1; }
    else if ((m = d.match(/^câu(?: hỏi)?\s*\d+\s*[.:)]?\s*(.*)$/i)) || (m = d.match(/^\d+\s*[.)]\s+(.+)$/)) || (m = d.match(/^\d+\s*[.)]$/) && [0, ''])) tach(m[1]);
    else if (c && (m = d.match(/^(?:đáp án|đáp số|đ\/a|đa|đs)\s*[:.]\s*(.+)$/i))) { if (c.da) c.sai ||= 'có hai dòng đáp án.'; c.da = m[1].trim(); o = 'da'; }
    else if (c && (m = d.match(/^(?:lời giải|giải thích|giải|hướng dẫn)\s*:\s*(.*)$/i))) { c.sol = m[1]; o = 'sol'; }
    else if (c && /^\*?\s*[A-D]\s*[.)]/.test(d)) {
      chon(d);
    } else if (!c || trong && (c.opts.length || c.da)) tach(d);
    else if (o === 'q') c.q += (c.q ? '\n' : '') + d; else if (o === 'sol') c.sol += ' ' + d; else if (o === 'o') c.opts[c.opts.length - 1] += ' ' + d; else c.da += ' ' + d;
    trong = false;
  }
  for (const c of L) {
    const loi = x => R.loi.push(`Câu ${c.so}: ${x}`), q = kyHieu(c.q), sol = kyHieu(c.sol);
    if (c.sai) { loi(c.sai); continue; } if (!q) { loi('chưa có nội dung câu hỏi.'); continue; } if (q.length > 500) { loi('đề dài quá 500 chữ, màn chơi không đủ chỗ.'); continue; }
    if (c.opts.length) {
      const S = c.opts.map(kyHieu); if (S.length < 2 || S.length > 4) { loi('cần từ 2 đến 4 đáp án A, B, C, D.'); continue; } if (S.some(x => !x)) { loi('có đáp án bỏ trống.'); continue; } if (S.some(x => x.length > 120)) { loi('có đáp án dài quá 120 chữ.'); continue; } if (new Set(S).size < S.length) { loi('có hai đáp án giống nhau.'); continue; }
      let D = c.dung; if (c.da) { const m = c.da.match(/^([A-D])\s*[.):]?\s*(.*)$/i), v = m ? 'ABCD'.indexOf(m[1].toUpperCase()) : -1, k = m && (!m[2] || S[v] === kyHieu(m[2])) ? v : S.indexOf(kyHieu(c.da)); if (k < 0 || k >= S.length) { loi(`đáp án "${c.da}" không khớp với lựa chọn nào.`); continue; } if (D.length && !(D.length === 1 && D[0] === k)) { loi('dấu * và dòng "Đáp án" không khớp nhau.'); continue; } D = [k]; }
      if (D.length !== 1) { loi(D.length ? 'chỉ được đánh dấu * một đáp án đúng.' : 'chưa cho biết đáp án đúng. Thêm dấu * trước đáp án đúng hoặc dòng "Đáp án: B".'); continue; }
      const g = giaTri(S[D[0]]), b = g === null ? -1 : S.findIndex((x, k) => k !== D[0] && giaTri(x) === g); if (b >= 0) R.nhac.push(`Câu ${c.so}: lựa chọn ${'ABCD'[b]} có giá trị bằng đáp án đúng ${'ABCD'[D[0]]}, nhưng học sinh chọn ${'ABCD'[b]} sẽ bị tính sai. Nếu không cố ý thì sửa lại.`);
      R.cau.push({ type: 'pick', q, a: S[D[0]], opts: S, unit: '', sol, kho: c.kho || 0 });
    } else {
      if (!c.da) { loi('chưa có đáp án.'); continue; } const n = doSo(c.da); if (typeof n === 'string') { loi(n); continue; } if (!n) { loi(`đáp án "${c.da}" không phải một con số. Câu tự điền chỉ nhận số, hãy thêm các lựa chọn A, B, C, D.`); continue; } if (n[0].length > 8) { loi('đáp số dài quá 8 ký tự, hãy đổi sang câu chọn đáp án.'); continue; }
      R.cau.push({ type: 'fill', q, a: n[0], opts: [], unit: n[1].slice(0, 20), sol, kho: c.kho || 0 });
    }
  }
  if (R.cau.length > DE_MAX) { R.loi.push(`Bộ đề có ${R.cau.length} câu, game chỉ lấy ${DE_MAX} câu đầu.`); R.cau.length = DE_MAX; }
  return R;
}
function chuanDe(d) { // kiểm lại bộ đề (kể cả khi nhận từ máy kia), sai khuôn thì trả null
  const s = (v, n) => String(v ?? '').slice(0, n); if (!d || !Array.isArray(d.cau) || !d.cau.length || d.cau.length > DE_MAX) return null;
  const cau = d.cau.map(c => ({ type: c?.type === 'fill' ? 'fill' : 'pick', q: s(c?.q, 600), a: s(c?.a, 200), opts: c?.type !== 'fill' && Array.isArray(c?.opts) ? c.opts.slice(0, 4).map(x => s(x, 200)) : [], unit: s(c?.unit, 20), sol: s(c?.sol, 1500), kho: c?.kho ? 1 : 0 }));
  if (cau.some(c => !c.q || (c.type === 'fill' ? c.a.length > 8 || !/^−?\d+(,\d+)?$/.test(c.a) : c.opts.length < 2 || !c.opts.includes(c.a)))) return null;
  return { ten: s(d.ten, 60) || 'Bộ đề của thầy cô', tron: d.tron ? 1 : 0, giay: Math.min(180, Math.max(10, Math.round(+d.giay) || 30)), cau };
}
const cauKho = cau => { // câu dành cho đường tắt: câu ghi (khó); không ghi câu nào thì lấy một phần ba cuối đề
  const L = cau.map((c, i) => c.kho ? i : -1).filter(i => i >= 0); return new Set(L.length ? L : cau.map((_, i) => i).slice(-Math.ceil(cau.length / 3)));
};
export { docDe, chuanDe, DE_MAU, DE_MAX };
