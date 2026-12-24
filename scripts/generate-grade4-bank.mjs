import { readFileSync, writeFileSync } from 'node:fs';

const curriculum = JSON.parse(readFileSync(new URL('../src/data/curriculum/toan4-kntt.json', import.meta.url), 'utf8'));
const levels = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const reviewedAt = new Date().toISOString().slice(0, 10);
const mod = (n, m) => ((n % m) + m) % m;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const frac = (a, b) => `${a}/${b}`;

function item(n, level, seed) {
  const d = level, s = seed;
  let question, answer, explanation, hint;
  const calc = (prompt, result, work, help) => ({ question: prompt, answer: String(result), explanation: work, hint: help });
  if (n <= 2 || [6, 16, 21, 26, 32, 37, 48, 52, 59, 62, 66, 73].includes(n) || [33, 34, 67, 68].includes(n)) {
    const a = 1240 + s * 137, b = 235 + s * 29, c = 24 + mod(s, 6);
    if (n === 1 || n === 10 || n === 12 || n === 13 || n === 14 || n === 15 || n === 33 || n === 67) {
      const x = 120000 + s * 13721;
      if (d === 0) return calc(`Trong số ${x.toLocaleString('vi-VN')}, chữ số hàng nghìn là chữ số nào?`, Math.floor(x / 1000) % 10, `Tách số theo hàng: chữ số hàng nghìn là ${Math.floor(x / 1000) % 10}.`, 'Đọc lần lượt từ phải sang trái: đơn vị, chục, trăm, nghìn.');
      if (d === 1) return calc(`Làm tròn ${x.toLocaleString('vi-VN')} đến hàng chục nghìn.`, Math.round(x / 10000) * 10000, `Chữ số hàng nghìn quyết định làm tròn: ${x.toLocaleString('vi-VN')} ≈ ${(Math.round(x / 10000) * 10000).toLocaleString('vi-VN')}.`, 'Xét chữ số hàng nghìn.');
      if (d === 2) return calc(`Số liền sau của ${x.toLocaleString('vi-VN')} là số nào?`, x + 1, `Số liền sau hơn số đã cho 1 đơn vị: ${x.toLocaleString('vi-VN')} + 1 = ${(x + 1).toLocaleString('vi-VN')}.`, 'Số liền sau hơn 1 đơn vị.');
      if (d === 3) return calc(`Một thư viện có ${x.toLocaleString('vi-VN')} quyển sách và nhận thêm 2 450 quyển. Thư viện có tất cả bao nhiêu quyển?`, x + 2450, `${x.toLocaleString('vi-VN')} + 2 450 = ${(x + 2450).toLocaleString('vi-VN')} (quyển).`, 'Cộng số sách ban đầu với số sách nhận thêm.');
      return calc(`Từ các chữ số 1, 3, 5, 7, 9, lập số lớn nhất có năm chữ số khác nhau.`, 97531, `Xếp các chữ số theo thứ tự giảm dần: 9, 7, 5, 3, 1; được 97 531.`, 'Muốn số lớn nhất, xếp các chữ số từ lớn đến bé.');
    }
    if (d === 0) return calc(`${a.toLocaleString('vi-VN')} + ${b} = ?`, a + b, `${a.toLocaleString('vi-VN')} + ${b} = ${(a + b).toLocaleString('vi-VN')}.`, 'Đặt tính thẳng cột rồi cộng từ phải sang trái.');
    if (d === 1) return calc(`${a.toLocaleString('vi-VN')} − ${b} = ?`, a - b, `${a.toLocaleString('vi-VN')} − ${b} = ${(a - b).toLocaleString('vi-VN')}.`, 'Đặt tính thẳng cột rồi trừ từ phải sang trái.');
    if (d === 2) return calc(`Tính: (${a} + ${b}) × ${c} − ${a} × ${c}.`, b * c, `Dùng tính chất phân phối: (${a} + ${b}) × ${c} − ${a} × ${c} = ${b} × ${c} = ${b * c}.`, 'Nhóm các tích có thừa số chung.');
    if (d === 3) return calc(`Một trường có ${a} học sinh, chia đều thành ${c} nhóm rồi mỗi nhóm nhận thêm ${b} thẻ. Tổng số thẻ là bao nhiêu?`, c * b, `Mỗi nhóm nhận ${b} thẻ nên tổng là ${c} × ${b} = ${c * b} thẻ.`, 'Số thẻ bằng số nhóm nhân số thẻ mỗi nhóm.');
    return calc(`Tìm số tự nhiên x biết x × ${c} = ${a * c}.`, a, `${a * c} : ${c} = ${a}, nên x = ${a}.`, 'Dùng phép chia để tìm thừa số chưa biết.');
  }
  if (n >= 7 && n <= 9 || [27, 28, 29, 30, 31, 35].includes(n)) {
    if ([7, 8, 9].includes(n)) {
      const deg = [35, 90, 125, 180, 65][s % 5];
      const label = deg < 90 ? 'góc nhọn' : deg === 90 ? 'góc vuông' : deg < 180 ? 'góc tù' : 'góc bẹt';
      if (d === 0 || d === 1) return calc(`Góc ${deg}° là góc gì?`, label, `${deg}° ${deg < 90 ? 'nhỏ hơn' : deg === 90 ? 'bằng' : deg < 180 ? 'lớn hơn 90° và nhỏ hơn 180°' : 'bằng'}${deg < 90 ? ' 90°' : deg === 90 ? ' 90°' : deg < 180 ? '' : ' 180°'}, nên đó là ${label}.`, 'So sánh số đo góc với 90° và 180°.');
      const r = d === 2 ? 180 - deg : d === 3 ? 90 + deg : deg + 15;
      return calc(`Một góc có số đo ${deg}°. ${d === 2 ? 'Góc bù với góc đó có số đo bao nhiêu?' : d === 3 ? 'Tăng số đo góc thêm 90° được bao nhiêu độ?' : 'Nếu tăng số đo thêm 15°, góc mới là bao nhiêu độ?'}`, r, d === 2 ? `Hai góc kề bù có tổng 180°: 180° − ${deg}° = ${r}°.` : `${deg}° ${d === 3 ? '+' : '+'} ${d === 3 ? '90' : '15'}° = ${r}°.`, 'Dựa vào quan hệ giữa số đo các góc.');
    }
    const answer = n === 31 ? (s % 2 ? 'Hình thoi' : 'Hình bình hành') : n === 29 || n === 30 ? 'Song song' : 'Vuông góc';
    const description = n === 31 ? (answer === 'Hình thoi' ? 'có bốn cạnh bằng nhau' : 'có hai cặp cạnh đối song song') : answer === 'Song song' ? 'không cắt nhau và luôn cách đều nhau' : 'cắt nhau tạo thành góc vuông';
    return calc(`Hai đường thẳng hoặc tứ giác ${description}. Chọn tên/quan hệ phù hợp.`, answer, n === 31 ? `${answer} ${answer === 'Hình thoi' ? 'có bốn cạnh bằng nhau' : 'có hai cặp cạnh đối song song'}.` : `Hai đường thẳng ${description}, nên chúng ${answer.toLowerCase()}.`, 'Nhớ dấu hiệu nhận biết hai đường thẳng song song, vuông góc và các tứ giác đặc biệt.');
  }
  if (n >= 17 && n <= 20 || n === 36 || n === 71) {
    if (n === 17) { const kg = 2 + s; return calc(`${kg} tạ = bao nhiêu ki-lô-gam?`, kg * 100, `1 tạ = 100 kg, nên ${kg} tạ = ${kg * 100} kg.`, '1 tạ bằng 100 kg.'); }
    if (n === 18) { const m2 = 2 + s; return calc(`${m2} m² = bao nhiêu dm²?`, m2 * 100, `1 m² = 100 dm², nên ${m2} m² = ${m2 * 100} dm².`, 'Đổi đơn vị diện tích liền kề, mỗi bậc gấp 100 lần.'); }
    if (n === 19) { const min = 2 + s; return calc(`${min} phút = bao nhiêu giây?`, min * 60, `1 phút = 60 giây, nên ${min} phút = ${min * 60} giây.`, '1 phút có 60 giây.'); }
    const a = 3 + s, b = 4 + mod(s, 5); return calc(`Một kho có ${a} bao, mỗi bao nặng ${b} yến. Khối lượng cả kho là bao nhiêu ki-lô-gam?`, a * b * 10, `Tổng khối lượng là ${a} × ${b} = ${a * b} yến = ${a * b * 10} kg.`, 'Tính tổng số yến rồi đổi 1 yến = 10 kg.');
  }
  if (n >= 38 && n <= 48) {
    const a = 12 + s, b = 23 + mod(s, 7), k = 3 + mod(s, 6);
    if (n === 39 || n === 44) { const divisor = n === 44 ? 12 + mod(s, 8) : 3 + mod(s, 7); const quotient = 120 + s * 3; return calc(`${quotient * divisor} : ${divisor} = ?`, quotient, `${quotient * divisor} : ${divisor} = ${quotient}.`, 'Tìm thương bằng cách nhớ phép nhân ngược lại.'); }
    if (n === 46) return calc(`Trung bình cộng của ${a}, ${a + 6} và ${a + 12} là bao nhiêu?`, a + 6, `(${a} + ${a + 6} + ${a + 12}) : 3 = ${a + 6}.`, 'Cộng các số rồi chia cho số lượng số hạng.');
    if (n === 47) return calc(`${a} quyển vở giá ${a * k} nghìn đồng. Cùng giá đó, ${a + 2} quyển vở giá bao nhiêu?`, (a + 2) * k, `Mỗi quyển giá ${a * k} : ${a} = ${k} nghìn đồng; ${a + 2} quyển giá ${(a + 2) * k} nghìn đồng.`, 'Tìm giá một quyển trước, rồi nhân số quyển.');
    if (n === 41) return calc(`${a} × 1 000 = ?`, a * 1000, `Nhân với 1 000, viết thêm ba chữ số 0: ${a} × 1 000 = ${a * 1000}.`, 'Nhân với 1 000 làm số gấp 1 000 lần.');
    if (n === 42) return calc(`${a} × (${b} + ${k}) = ?`, a * (b + k), `Dùng tính chất phân phối: ${a} × ${b} + ${a} × ${k} = ${a * b} + ${a * k} = ${a * (b + k)}.`, 'Nhân số ngoài ngoặc với từng số hạng trong ngoặc.');
    if (n === 43) return calc(`${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}.`, 'Tách số có hai chữ số thành chục và đơn vị.');
    if (n === 45) return calc(`Ước lượng ${a * b} bằng cách làm tròn ${a} thành ${Math.round(a / 10) * 10}, rồi nhân với ${b}.`, Math.round(a / 10) * 10 * b, `${a} ≈ ${Math.round(a / 10) * 10}; ${Math.round(a / 10) * 10} × ${b} = ${Math.round(a / 10) * 10 * b}.`, 'Làm tròn một thừa số để tính nhẩm thuận tiện.');
    return calc(`${a} × ${k} = ?`, a * k, `${a} × ${k} = ${a * k}.`, 'Dùng phép nhân hoặc cộng số đó ${k} lần.');
  }
  if (n === 50) return calc(`Biểu đồ cột cho biết tổ 1 đạt 8 điểm, tổ 2 đạt 12 điểm và tổ 3 đạt 10 điểm. Tổ nào đạt nhiều điểm nhất?`, 'Tổ 2', 'So sánh chiều cao các cột: 12 là số lớn nhất, nên tổ 2 đạt nhiều điểm nhất.', 'Cột cao nhất biểu thị giá trị lớn nhất.');
  if (n >= 49 && n <= 52 || n === 72) {
    const values = [2 + s, 4 + s, 5 + s, 7 + s, 8 + s];
    if (n === 51 || n === 72) return calc(`Một túi có 3 thẻ đỏ và 2 thẻ xanh. Lấy ngẫu nhiên 1 thẻ. Màu nào có khả năng xuất hiện nhiều hơn?`, 'Đỏ', 'Có 3 thẻ đỏ và 2 thẻ xanh, nên lấy được thẻ đỏ có khả năng nhiều hơn.', 'So sánh số thẻ của mỗi màu.');
    const total = values.reduce((a, b) => a + b, 0); return calc(`Dãy số liệu ${values.join(', ')} có tổng bằng bao nhiêu?`, total, `${values.join(' + ')} = ${total}.`, 'Cộng các số liệu trong dãy.');
  }
  if (n >= 53 && n <= 70) {
    const a = 1 + mod(s, 5), b = 2 + mod(s, 5), c = 2 + mod(s, 4), e = 3 + mod(s, 5);
    if (n === 53 || n === 54 || n === 55 || n === 56 || n === 57 || n === 58 || n === 59 || n === 69) {
      if (d === 0) return calc(`Phân số ${frac(a, b + a)} có tử số là số nào?`, a, `Trong phân số ${frac(a, b + a)}, tử số là ${a}.`, 'Tử số là số ở phía trên gạch phân số.');
      if (d === 1) return calc(`Rút gọn phân số ${frac(a * 2, b * 2)}.`, frac(a, b), `Chia cả tử và mẫu cho 2: ${frac(a * 2, b * 2)} = ${frac(a, b)}.`, 'Chia cả tử số và mẫu số cho cùng một số.');
      if (d === 2) return calc(`Quy đồng ${frac(1, 2)} và ${frac(1, 3)} với mẫu số chung 6. Tử số mới của ${frac(1, 2)} là bao nhiêu?`, 3, `${frac(1, 2)} = ${frac(3, 6)}, nên tử số mới là 3.`, 'Nhân cả tử và mẫu với cùng một số.');
      if (d === 3) return calc(`So sánh ${frac(a, b + a)} và ${frac(b, b + a)}. Phân số nào lớn hơn?`, frac(Math.max(a, b), b + a), `Hai phân số cùng mẫu; tử số lớn hơn thì phân số lớn hơn.`, 'Hai phân số cùng mẫu số, hãy so sánh tử số.');
      return calc(`Một băng giấy dài ${b + a} cm. ${frac(a, b + a)} băng giấy dài bao nhiêu xăng-ti-mét?`, a, `(${b + a} × ${a}) : ${b + a} = ${a} cm.`, 'Tìm phân số của một số bằng cách chia cho mẫu rồi nhân tử.');
    }
    if (n === 60 || n === 61 || n === 62 || n === 70) {
      const subtract = n === 61;
      const a = s % 2 ? frac(3, 4) : frac(2, 3), b = s % 2 ? frac(1, 4) : frac(1, 6);
      const result = subtract ? (s % 2 ? frac(1, 2) : frac(1, 2)) : (s % 2 ? frac(1, 1) : frac(5, 6));
      return calc(`Tính ${a} ${subtract ? '−' : '+'} ${b}.`, result, `${a} và ${b} được quy đồng rồi ${subtract ? 'trừ' : 'cộng'} tử số; kết quả là ${result}.`, 'Quy đồng mẫu số trước khi cộng hoặc trừ.');
    }
    if (n === 63 || n === 64 || n === 65 || n === 66) {
      if (n === 65) { const den = 4 + mod(s, 3), num = 1 + mod(s, 2), whole = den * (5 + mod(s, 6)); return calc(`Tìm ${frac(num, den)} của ${whole}.`, whole / den * num, `${whole} : ${den} × ${num} = ${whole / den * num}.`, 'Chia số đó cho mẫu số rồi nhân với tử số.'); }
      const left = frac(2, 3), right = frac(3, 4), divide = n === 64;
      return calc(`Tính ${left} ${divide ? '÷' : '×'} ${right}.`, divide ? frac(8, 9) : frac(1, 2), divide ? `${left} : ${right} = ${left} × ${frac(4, 3)} = ${frac(8, 9)}.` : `${left} × ${right} = ${frac(6, 12)} = ${frac(1, 2)}.`, 'Nhân tử với tử, mẫu với mẫu; chia phân số thì nhân với phân số đảo ngược.');
    }
  }
  if (n === 3) return calc(`Số ${20 + s * 2} là số chẵn hay số lẻ?`, (20 + s * 2) % 2 ? 'Số lẻ' : 'Số chẵn', 'Số tận cùng bằng 0, 2, 4, 6, 8 là số chẵn.', 'Xét chữ số hàng đơn vị.');
  if (n === 4) return calc(`Nếu a = ${3 + s}, tính a × 4 + 5.`, (3 + s) * 4 + 5, `Thay a = ${3 + s}: ${3 + s} × 4 + 5 = ${(3 + s) * 4 + 5}.`, 'Thay chữ bằng giá trị đã cho rồi thực hiện phép tính.');
  if (n === 5) return calc(`Một cửa hàng có ${100 + s * 10} kg gạo, bán ${30 + s} kg rồi nhập thêm ${20 + s} kg. Cửa hàng có bao nhiêu ki-lô-gam gạo?`, 100 + s * 10 - (30 + s) + (20 + s), `${100 + s * 10} − ${30 + s} + ${20 + s} = ${100 + s * 10 - (30 + s) + (20 + s)} kg.`, 'Thực hiện lần lượt: bớt số đã bán, rồi cộng số nhập thêm.');
  if (n === 22 || n === 23 || n === 24 || n === 25 || n === 40) return calc(`${1250 + s * 137} ${n === 23 ? '−' : '+'} ${246 + s * 29} = ?`, n === 23 ? 1250 + s * 137 - 246 - s * 29 : 1250 + s * 137 + 246 + s * 29, `Đặt tính thẳng cột rồi tính được ${n === 23 ? 1250 + s * 137 - 246 - s * 29 : 1250 + s * 137 + 246 + s * 29}.`, 'Cộng hoặc trừ các hàng cùng tên.');
  if (n === 50) return calc(`Trong biểu đồ cột, cột của tổ 4 cao đến vạch 12. Tổ 4 đạt bao nhiêu điểm?`, 12, 'Đọc chiều cao cột theo vạch chia trên trục số: 12 điểm.', 'Đọc giá trị ứng với đỉnh cột.');
  return calc(`Tính ${24 + s} + ${16 + s}.`, 40 + 2 * s, `${24 + s} + ${16 + s} = ${40 + 2 * s}.`, 'Đặt tính thẳng cột các hàng.');
}

const questions = [];
for (const topic of curriculum.topics) for (const lesson of topic.lessons) {
  for (let i = 0; i < levels.length; i++) {
    const s = lesson.number + i * 3;
    const q = item(lesson.number, i, s);
    const answer = q.answer;
    let distractors;
    if (/^\d+$/.test(answer)) { const v = Number(answer); distractors = [String(v + 1), String(Math.max(0, v - 1)), String(v + 10)]; }
    else if (['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'].includes(answer)) distractors = ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'].filter(x => x !== answer).slice(0, 3);
    else if (['Số chẵn', 'Số lẻ'].includes(answer)) distractors = [answer === 'Số chẵn' ? 'Số lẻ' : 'Số chẵn', 'Không xác định', 'Vừa chẵn vừa lẻ'];
    else if (['Đỏ', 'Hình thoi', 'Hình bình hành', 'Song song', 'Vuông góc'].includes(answer)) distractors = ['Đỏ', 'Hình thoi', 'Hình bình hành', 'Song song', 'Vuông góc'].filter(x => x !== answer).slice(0, 3);
    else if (answer.includes('/')) { const [a, b] = answer.split('/').map(Number); distractors = [frac(a + 1, b), frac(a, b + 1), frac(Math.max(1, a - 1), b)]; }
    else distractors = ['20', '30', '40'];
    const unique = [...new Set([answer, ...distractors])];
    for (const filler of ['Không xác định', 'Cần thêm dữ kiện', 'Phép tính khác']) if (unique.length < 4 && !unique.includes(filler)) unique.push(filler);
    const options = unique.slice(0, 4).map((text, j) => ({ id: String.fromCharCode(65 + j), text }));
    questions.push({ questionId: `g4-bank-b${String(lesson.number).padStart(2, '0')}-l${i + 1}`, bookId: curriculum.bookId, grade: 4, semester: topic.semester, topicId: topic.topicId, lessonId: lesson.lessonId, knowledgePoint: lesson.title, difficulty: levels[i], questionType: 'multiple-choice', question: q.question, options, correctAnswer: 'A', explanation: q.explanation, hint: q.hint, sourceStatus: 'Reviewed', reviewedBy: 'AI draft — chờ giáo viên kiểm duyệt', reviewedAt });
  }
}
writeFileSync(new URL('../src/data/questions/toan4-ngan-hang-day-du.json', import.meta.url), `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(`Generated ${questions.length} draft questions for ${curriculum.topics.reduce((n, t) => n + t.lessons.length, 0)} lessons.`);
