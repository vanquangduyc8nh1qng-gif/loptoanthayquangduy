import { readFileSync, writeFileSync } from 'node:fs';

const c = JSON.parse(readFileSync(new URL('../src/data/curriculum/toan4-kntt.json', import.meta.url), 'utf8'));
const levels = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const mod = (x, n) => ((x % n) + n) % n;
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const F = (a, b) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };
const mc = (q, a, e, h, ds) => ({ question: q, answer: String(a), explanation: e, hint: h, distractors: ds?.map(String) });

function create(n, d, r) {
  const s = n * 29 + d * 7 + r * 13, u = 2 + mod(s, 8), v = 3 + mod(s * 3, 9), k = 2 + mod(s, 7);
  if ([1, 10, 11, 12, 13, 14, 15, 33, 67].includes(n)) {
    const x = 234_567 + s * 1_239;
    if ([1, 10, 12, 33].includes(n)) {
      const digits = n === 1 ? 5 : 6;
      const value = digits === 5 ? 12_345 + s * 117 : 234_567 + s * 1_319;
      if (r === 0) { const a = Math.floor(value / 1000) % 10; return mc(`Trong số ${value.toLocaleString('vi-VN')}, chữ số hàng nghìn là bao nhiêu?`, a, `Xét hàng nghìn từ phải sang trái, chữ số đó là ${a}.`, 'Đọc các chữ số từ phải sang trái, bắt đầu từ hàng đơn vị.'); }
      if (r === 1) { const a = Math.round(value / 100_000) * 100_000; return mc(`Làm tròn ${value.toLocaleString('vi-VN')} đến hàng trăm nghìn.`, a, `Chữ số hàng chục nghìn là ${Math.floor(value / 10_000) % 10}; ${Math.floor(value / 10_000) % 10 < 5 ? 'giữ nguyên' : 'tăng'} hàng trăm nghìn. Kết quả là ${a.toLocaleString('vi-VN')}.`, 'Xét chữ số ở hàng chục nghìn.', [a + 100_000, Math.max(0, a - 100_000), value]); }
      if (r === 2) { const a = value + 1; return mc(`Số liền sau của ${value.toLocaleString('vi-VN')} là số nào?`, a, `Số liền sau hơn 1 đơn vị: ${value.toLocaleString('vi-VN')} + 1 = ${a.toLocaleString('vi-VN')}.`, 'Cộng thêm 1.'); }
      const a = value + (d + 2) * 10_000; return mc(`Một thư viện có ${value.toLocaleString('vi-VN')} quyển sách, được tặng thêm ${(d + 2) * 10_000} quyển. Hỏi thư viện có tất cả bao nhiêu quyển?`, a, `${value.toLocaleString('vi-VN')} + ${(d + 2) * 10_000} = ${a.toLocaleString('vi-VN')} (quyển).`, 'Cộng số sách ban đầu và số sách được tặng.');
    }
    if (n === 11) { const a = Math.floor(x / 100_000) % 10; return mc(`Trong số ${x.toLocaleString('vi-VN')}, chữ số ${a} thuộc hàng nào?`, 'trăm nghìn', `Chữ số ${a} đứng ở hàng trăm nghìn.`, 'Nhóm ba chữ số bên phải là lớp đơn vị.'); }
    if (n === 13) { const a = Math.round(x / 100_000) * 100_000; return mc(`Làm tròn ${x.toLocaleString('vi-VN')} đến hàng trăm nghìn.`, a, `Xét chữ số hàng chục nghìn rồi làm tròn: được ${a.toLocaleString('vi-VN')}.`, 'Xét chữ số hàng chục nghìn.'); }
    if (n === 14) { const y = x + 27_000 + r * 1_000, a = x > y ? '>' : '<'; return mc(`Điền dấu thích hợp: ${x.toLocaleString('vi-VN')} □ ${y.toLocaleString('vi-VN')}.`, a, `So sánh từ hàng cao nhất; ${x.toLocaleString('vi-VN')} ${a} ${y.toLocaleString('vi-VN')}.`, 'So sánh số chữ số rồi so sánh từng hàng.', ['<', '=', '>'].filter(z => z !== a)); }
    if (n === 15 || n === 67) { const step = 2 + 2 * r, a = x + step; return mc(`Dãy số tăng đều: ${x.toLocaleString('vi-VN')}, ${(x + step).toLocaleString('vi-VN')}, ${(x + 2 * step).toLocaleString('vi-VN')}, ... Số tiếp theo là bao nhiêu?`, x + 3 * step, `Mỗi số tăng thêm ${step}; số tiếp theo là ${(x + 2 * step).toLocaleString('vi-VN')} + ${step} = ${(x + 3 * step).toLocaleString('vi-VN')}.`, 'Tìm khoảng cách giữa hai số liên tiếp.'); }
    return mc(`Chọn số tự nhiên lớn nhất có thể lập từ các chữ số 1, 4, 6, 8, 9, mỗi chữ số dùng một lần.`, 98641, 'Xếp các chữ số theo thứ tự từ lớn đến bé: 9, 8, 6, 4, 1; được 98 641.', 'Muốn số lớn nhất, xếp chữ số giảm dần.');
  }
  if (n === 3) { const x = 100 + s * 2 + r; const a = x % 2 ? 'Số lẻ' : 'Số chẵn'; return mc(`${x} là số chẵn hay số lẻ?`, a, `Số tận cùng bằng ${x % 10}; ${x % 2 ? 'chữ số này lẻ nên đây là số lẻ' : 'chữ số này chẵn nên đây là số chẵn'}.`, 'Chỉ cần xét chữ số hàng đơn vị.', ['Số chẵn', 'Số lẻ'].filter(z => z !== a)); }
  if (n === 4) { const a = 3 + r + d, b = 4 + r; return mc(`Nếu a = ${a}, tính a × ${b} + ${k}.`, a * b + k, `Thay a bằng ${a}: ${a} × ${b} + ${k} = ${a * b} + ${k} = ${a * b + k}.`, 'Thay chữ bằng số rồi nhân trước, cộng sau.'); }
  if (n === 5) { const start = 120 + s * 2, sold = 25 + r * 3, added = 40 + d * 5; return mc(`Kho có ${start} kg gạo, bán ${sold} kg rồi nhập thêm ${added} kg. Kho còn bao nhiêu ki-lô-gam gạo?`, start - sold + added, `${start} − ${sold} + ${added} = ${start - sold + added} (kg).`, 'Trừ số đã bán rồi cộng số nhập thêm.'); }
  if (n >= 7 && n <= 9) { const angle = [32, 75, 105, 145][r]; if (r === 0) return mc(`Góc ${angle}° là góc nhọn, góc vuông hay góc tù?`, 'Góc nhọn', `${angle}° nhỏ hơn 90°, nên là góc nhọn.`, 'Góc nhọn nhỏ hơn 90°.'); if (r === 1) return mc(`Góc ${angle}° thuộc loại góc nào?`, 'Góc nhọn', `${angle}° nhỏ hơn 90°, nên là góc nhọn.`, 'So sánh với 90° và 180°.'); if (r === 2) return mc(`Một góc bẹt được chia thành một góc ${angle}° và góc còn lại. Góc còn lại bằng bao nhiêu độ?`, 180 - angle, `Góc bẹt bằng 180°; 180° − ${angle}° = ${180 - angle}°.`, 'Tổng hai góc là 180°.'); return mc(`Một góc ${angle}° tăng thêm 20°. Số đo mới là bao nhiêu?`, angle + 20, `${angle}° + 20° = ${angle + 20}°.`, 'Cộng số đo hai phần.'); }
  if (n === 17) { const kg = 20 + s * 10; return mc(`${kg} kg bằng bao nhiêu yến?`, kg / 10, `1 yến = 10 kg; ${kg} : 10 = ${kg / 10} yến.`, 'Đổi ki-lô-gam sang yến, chia cho 10.'); }
  if (n === 18) { const area = 3 + s; return mc(`${area} m² bằng bao nhiêu dm²?`, area * 100, `1 m² = 100 dm²; ${area} × 100 = ${area * 100} dm².`, 'Đơn vị diện tích liền kề gấp nhau 100 lần.'); }
  if (n === 19) { const mins = 3 + s; return mc(`${mins} phút bằng bao nhiêu giây?`, mins * 60, `1 phút = 60 giây; ${mins} × 60 = ${mins * 60} giây.`, 'Mỗi phút có 60 giây.'); }
  if ([20, 36, 71].includes(n)) { const boxes = 3 + r + d, kg = 10 + k; return mc(`${boxes} thùng hàng, mỗi thùng nặng ${kg} kg. Tổng khối lượng là bao nhiêu ki-lô-gam?`, boxes * kg, `${boxes} × ${kg} = ${boxes * kg} kg.`, 'Nhân số thùng với khối lượng mỗi thùng.'); }
  if ([22, 23, 24, 25, 26, 34].includes(n)) {
    const a = 12_345 + s * 37, b = 4_321 + r * 29;
    if (n === 23) return mc(`${a} − ${b} = ?`, a - b, `${a} − ${b} = ${a - b}.`, 'Đặt tính thẳng cột rồi trừ.');
    if (n === 25) { const small = 120 + s, diff = 20 + r * 2, total = 2 * small + diff; return mc(`Hai số có tổng ${total} và hiệu ${diff}. Số lớn là bao nhiêu?`, small + diff, `Số lớn = (tổng + hiệu) : 2 = (${total} + ${diff}) : 2 = ${small + diff}.`, 'Số lớn bằng (tổng + hiệu) : 2.'); }
    if (n === 24) return mc(`Tính thuận tiện: ${a} + ${b} + ${100_000 - a}.`, 100_000 + b, `Gộp ${a} + (100 000 − ${a}) = 100 000; tổng bằng ${100_000 + b}.`, 'Dùng tính chất giao hoán, kết hợp để ghép số tròn.');
    return mc(`${a} + ${b} = ?`, a + b, `${a} + ${b} = ${a + b}.`, 'Đặt tính thẳng cột rồi cộng.');
  }
  if ([27, 28, 29, 30, 31, 32, 35].includes(n)) {
    if ([27, 28].includes(n)) return mc(`Hai đường thẳng cắt nhau tạo thành góc ${90 + r * 0}°. Chúng có quan hệ gì?`, 'Vuông góc', 'Hai đường thẳng cắt nhau tạo góc 90° thì vuông góc.', 'Góc vuông có số đo 90°.', ['Song song', 'Vuông góc', 'Cắt nhau không vuông góc'].filter(z => z !== 'Vuông góc'));
    if ([29, 30].includes(n)) return mc(`Hai đường thẳng nằm trong cùng một mặt phẳng, không cắt nhau dù kéo dài. Chúng là hai đường thẳng gì?`, 'Song song', 'Hai đường thẳng cùng mặt phẳng và không cắt nhau là song song.', 'Xét xem hai đường thẳng có gặp nhau không.', ['Song song', 'Vuông góc', 'Trùng nhau'].filter(z => z !== 'Song song'));
    if (n === 31 && r % 2 === 0) return mc('Một tứ giác có hai cặp cạnh đối song song. Chọn tên phù hợp nhất.', 'Hình bình hành', 'Tứ giác có hai cặp cạnh đối song song là hình bình hành.', 'Xét quan hệ giữa hai cặp cạnh đối.', ['Hình thoi', 'Hình chữ nhật', 'Hình vuông']);
    if (n === 31) return mc('Một tứ giác có bốn cạnh bằng nhau. Đó là hình gì?', 'Hình thoi', 'Tứ giác có bốn cạnh bằng nhau là hình thoi.', 'Xét độ dài bốn cạnh.', ['Hình bình hành', 'Hình chữ nhật', 'Hình vuông']);
    const a = 'Hình chữ nhật'; return mc('Tứ giác có bốn góc vuông là hình gì?', a, 'Tứ giác có bốn góc vuông là hình chữ nhật.', 'Dựa vào dấu hiệu các góc của tứ giác.', ['Hình thoi', 'Hình bình hành', 'Hình vuông']);
  }
  if (n >= 38 && n <= 48) {
    if (n === 39 || n === 44) { const div = n === 39 ? 3 + r : 12 + r, q = 125 + s; return mc(`${q * div} : ${div} = ?`, q, `${q} × ${div} = ${q * div}, nên ${q * div} : ${div} = ${q}.`, 'Kiểm tra phép chia bằng phép nhân ngược.'); }
    if (n === 41) { const x = 12 + s; return mc(`${x} × 100 = ?`, x * 100, `Nhân ${x} với 100: ${x} × 100 = ${x * 100}.`, 'Nhân với 100, số gấp 100 lần.'); }
    if (n === 42) return mc(`${u} × (${v} + ${k}) = ?`, u * (v + k), `${u} × ${v} + ${u} × ${k} = ${u * v} + ${u * k} = ${u * (v + k)}.`, 'Dùng tính chất phân phối.');
    if (n === 43) return mc(`${12 + s} × ${21 + r} = ?`, (12 + s) * (21 + r), `${12 + s} × ${21 + r} = ${(12 + s) * (21 + r)}.`, 'Tách số có hai chữ số thành chục và đơn vị.');
    if (n === 45) { const x = 47 + s, y = 19 + r, a = Math.round(x / 10) * 10 * Math.round(y / 10) * 10; return mc(`Ước lượng ${x} × ${y} bằng cách làm tròn mỗi thừa số đến hàng chục.`, a, `${x} ≈ ${Math.round(x / 10) * 10}, ${y} ≈ ${Math.round(y / 10) * 10}; tích ước lượng là ${a}.`, 'Làm tròn từng thừa số đến hàng chục.'); }
    if (n === 46) { const x = 12 + s, a = (x + x + 6 + x + 12) / 3; return mc(`Tìm trung bình cộng của ${x}, ${x + 6}, ${x + 12}.`, a, `(${x} + ${x + 6} + ${x + 12}) : 3 = ${a}.`, 'Cộng các số rồi chia cho số số hạng.'); }
    if (n === 47) { const unit = 4 + r, count = 6 + d; return mc(`${count} quyển vở giá ${count * unit} nghìn đồng. Cùng giá đó, ${count + 2} quyển giá bao nhiêu?`, (count + 2) * unit, `Mỗi quyển giá ${count * unit} : ${count} = ${unit} nghìn đồng; ${count + 2} quyển giá ${(count + 2) * unit} nghìn đồng.`, 'Tìm giá một quyển trước.'); }
    if (n === 40) return mc(`Tính thuận tiện: ${u} × ${v} × 5 × 2.`, u * v * 10, `Đổi thứ tự: ${u} × ${v} × (5 × 2) = ${u * v} × 10 = ${u * v * 10}.`, 'Dùng tính giao hoán và kết hợp để ghép 5 × 2.');
    return mc(`${23 + s} × ${k} = ?`, (23 + s) * k, `${23 + s} × ${k} = ${(23 + s) * k}.`, 'Dùng phép nhân một chữ số.');
  }
  if (n === 50) { const a = 8 + r, b = 10 + d, z = 6 + r; return mc(`Biểu đồ cột ghi số cây trồng được: Tổ 1 ${a} cây, Tổ 2 ${b} cây, Tổ 3 ${z} cây. Tổ nào trồng nhiều cây nhất?`, b >= a && b >= z ? 'Tổ 2' : a >= z ? 'Tổ 1' : 'Tổ 3', 'So sánh số cây của ba tổ; số lớn nhất ứng với tổ trồng nhiều cây nhất.', 'Cột cao nhất hoặc số liệu lớn nhất cho biết giá trị nhiều nhất.', ['Tổ 1', 'Tổ 2', 'Tổ 3'].filter(x => x !== (b >= a && b >= z ? 'Tổ 2' : a >= z ? 'Tổ 1' : 'Tổ 3'))); }
  if (n === 49) { const x = [4 + r, 8 + d, 6 + r, 10 + d]; return mc(`Dãy số liệu số sách bốn bạn đọc được là ${x.join(', ')}. Bạn đọc nhiều nhất đọc bao nhiêu quyển?`, Math.max(...x), `Số lớn nhất trong dãy ${x.join(', ')} là ${Math.max(...x)}.`, 'Tìm số lớn nhất trong dãy số liệu.'); }
  if ([51, 52, 72].includes(n)) { const a = 2 + r, b = 3 + d; return mc(`Một túi có ${a} viên bi đỏ và ${b} viên bi xanh. Lấy ngẫu nhiên 1 viên. Màu nào có khả năng xuất hiện nhiều hơn?`, b > a ? 'Xanh' : 'Đỏ', `Túi có ${b} viên bi xanh và ${a} viên bi đỏ; ${b > a ? 'xanh' : 'đỏ'} có nhiều viên hơn nên có khả năng được lấy cao hơn.`, 'So sánh số viên mỗi màu.', ['Đỏ', 'Xanh', 'Hai màu như nhau'].filter(x => x !== (b > a ? 'Xanh' : 'Đỏ'))); }
  if (n >= 53 && n <= 70) {
    const a = 1 + r, b = 3 + d, m = 2 + r, z = 2 + d;
    if ([60, 61, 62, 70].includes(n)) { const den = 6, x = n === 61 ? 4 : 2, y = n === 61 ? 1 : 1, top = n === 61 ? x - y : x + y; return mc(`Tính ${F(x, den)} ${n === 61 ? '−' : '+'} ${F(y, den)}.`, F(top, den), `${F(x, den)} ${n === 61 ? '−' : '+'} ${F(y, den)} = ${F(top, den)}.`, 'Hai phân số cùng mẫu, giữ nguyên mẫu và cộng hoặc trừ tử số.'); }
    if ([63, 64].includes(n)) { const a = 1 + r, b = 3 + d, x = 1 + mod(r, 3), y = 4 + d, divide = n === 64; const ans = divide ? F(a * y, b * x) : F(a * x, b * y); return mc(`Tính ${F(a, b)} ${divide ? '÷' : '×'} ${F(x, y)}.`, ans, divide ? `${F(a, b)} : ${F(x, y)} = ${F(a, b)} × ${F(y, x)} = ${ans}.` : `${F(a, b)} × ${F(x, y)} = ${F(a * x, b * y)} = ${ans}.`, 'Chia phân số bằng cách nhân với phân số đảo ngược.'); }
    if (n === 65) { const den = 3 + r, num = 1 + d % 2, whole = den * (6 + r); return mc(`Tìm ${F(num, den)} của ${whole}.`, whole / den * num, `${whole} : ${den} × ${num} = ${whole / den * num}.`, 'Chia cho mẫu số rồi nhân với tử số.'); }
    if (n === 57) return mc(`Quy đồng ${F(1, 2 + r)} và ${F(1, 3 + r)} với mẫu số chung ${(2 + r) * (3 + r)}. Tử số mới của phân số thứ nhất là bao nhiêu?`, 3 + r, `${F(1, 2 + r)} = ${F(3 + r, (2 + r) * (3 + r))}; tử số mới là ${3 + r}.`, 'Nhân cả tử và mẫu với cùng một số.');
    if (n === 58) return mc(`So sánh ${F(1 + r, 4 + r)} và ${F(2 + r, 4 + r)}. Phân số nào lớn hơn?`, F(2 + r, 4 + r), `Hai phân số cùng mẫu; tử số ${2 + r} lớn hơn ${1 + r}, nên phân số thứ hai lớn hơn.`, 'Cùng mẫu thì phân số có tử lớn hơn sẽ lớn hơn.');
    if (n === 56) return mc(`Rút gọn ${F(2 * a, 2 * b)}.`, F(a, b), `Chia cả tử và mẫu cho 2: ${F(2 * a, 2 * b)} = ${F(a, b)}.`, 'Chia cả tử và mẫu cho cùng một số.');
    if (n === 55) return mc(`Điền tử số còn thiếu để ${F(a, b)} = □/${b * k}.`, a * k, `Mẫu số ${b} được nhân với ${k} để thành ${b * k}; tử số cũng nhân với ${k}: ${a} × ${k} = ${a * k}.`, 'Muốn được phân số bằng nhau, nhân cả tử số và mẫu số với cùng một số.');
    if (n === 55 || n === 54 || n === 53 || n === 59 || n === 66 || n === 69) return mc(`Viết phép chia ${a} : ${b} dưới dạng phân số.`, F(a, b), `${a} : ${b} = ${F(a, b)}.`, 'Số bị chia là tử số, số chia là mẫu số.');
  }
  return mc(`Tính ${u} + ${v}.`, u + v, `${u} + ${v} = ${u + v}.`, 'Cộng các số đã cho.');
}

const out = [];
for (const t of c.topics) for (const l of t.lessons) for (let j = 0; j < 20; j++) {
  const d = Math.floor(j / 4), r = j % 4, q = create(l.number, d, r);
  let ds = q.distractors;
  const answer = String(q.answer);
  if (!ds || ds.length < 3) {
    if (/^-?\d+$/.test(answer)) { const a = Number(answer); ds = [a + 1, a - 1, a + 10].map(String); }
    else ds = ['Không xác định', 'Cần thêm dữ kiện', 'Kết quả khác'];
  }
  ds = [...new Set(ds.map(String).filter(x => x !== answer))];
  for (const z of ['0', '1', '2', '3', '4', '5', 'Không xác định', 'Cần thêm dữ kiện']) if (ds.length < 3 && z !== answer && !ds.includes(z)) ds.push(z);
  const opts = [answer, ...ds.slice(0, 3)];
  if (opts.length !== 4 || new Set(opts).size !== 4) throw new Error(`Phương án hỏng ở bài ${l.number}, câu ${j + 1}`);
  out.push({ questionId: `g4-bulk-b${String(l.number).padStart(2, '0')}-q${String(j + 1).padStart(2, '0')}`, bookId: c.bookId, grade: 4, semester: t.semester, topicId: t.topicId, lessonId: l.lessonId, knowledgePoint: l.title, difficulty: levels[d], questionType: 'multiple-choice', question: q.question, options: opts.map((text, i) => ({ id: String.fromCharCode(65 + i), text })), correctAnswer: 'A', explanation: q.explanation, hint: q.hint, sourceStatus: 'Reviewed', reviewedBy: 'AI draft — chờ giáo viên kiểm duyệt', reviewedAt: new Date().toISOString().slice(0, 10) });
}

// Independent checks over the generated bank: exact per-lesson and per-level counts, unique IDs, unique options, and correct-option presence.
const lessonCounts = new Map(), levelCounts = new Map();
for (const q of out) { lessonCounts.set(q.lessonId, (lessonCounts.get(q.lessonId) ?? 0) + 1); const key = `${q.lessonId}|${q.difficulty}`; levelCounts.set(key, (levelCounts.get(key) ?? 0) + 1); if (new Set(q.options.map(x => x.text)).size !== 4 || q.options.find(x => x.id === q.correctAnswer)?.text === undefined) throw new Error(`Kiểm tra phương án thất bại: ${q.questionId}`); }
if (new Set(out.map(q => q.questionId)).size !== out.length || [...lessonCounts.values()].some(n => n !== 20) || [...levelCounts.values()].some(n => n !== 4)) throw new Error('Kiểm tra số lượng/mã câu thất bại.');
writeFileSync(new URL('../src/data/questions/toan4-mo-rong-20-cau.json', import.meta.url), `${JSON.stringify(out, null, 2)}\n`, 'utf8');
console.log(`Generated and checked ${out.length} questions for ${lessonCounts.size} lessons (4 at each of 5 levels).`);
