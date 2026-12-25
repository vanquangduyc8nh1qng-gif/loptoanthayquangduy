import type { Bai } from './kieu';

// Kiến thức cần nhớ và ví dụ mẫu lớp 6 đến 9. Tự biên soạn theo mạch kiến thức của sách Kết nối tri thức. Cách viết xem tieu-hoc.ts.

export const LOP6: Bai[] = [
  { ten: 'Số nguyên', hinh: 'trucSo', nho: [
    'Số nguyên gồm số nguyên âm, số 0 và số nguyên dương. Trên trục số, số nằm **bên trái thì bé hơn**.',
    'Cộng hai số cùng dấu: cộng phần số, giữ dấu chung. Khác dấu: lấy phần số lớn trừ phần số bé, giữ dấu của số có phần số lớn hơn.',
    'Trừ một số là **cộng với số đối**: a − b = a + (−b).',
    'Bỏ ngoặc: trước ngoặc có dấu cộng thì **giữ nguyên dấu** các số hạng, có dấu trừ thì **đổi dấu** tất cả.',
    'Nhân, chia: **cùng dấu ra dương, khác dấu ra âm**.'],
    vd: { de: 'Tính 9 − 7 · (−5) − 10.', giai: ['Nhân trước: 7 · (−5) = −35.', '9 − (−35) − 10 = 9 + 35 − 10.', '9 + 35 − 10 = 34.', '**Kết quả: 34.**'] },
    meo: 'Hai dấu trừ đứng liền nhau thì thành dấu cộng.' },
  { ten: 'Lũy thừa, ước và bội, ƯCLN và BCNN', nho: [
    'a^{n} là tích của n thừa số a: 4^{3} = 4 · 4 · 4 = 64.',
    'Chia hết cho 2: chữ số tận cùng là 0, 2, 4, 6 hoặc 8. Cho 5: tận cùng là 0 hoặc 5. Cho 3, cho 9: **tổng các chữ số** chia hết cho 3, cho 9.',
    'ƯCLN: phân tích ra thừa số nguyên tố, lấy các thừa số **chung** với số mũ **nhỏ nhất**.',
    'BCNN: lấy các thừa số **chung và riêng** với số mũ **lớn nhất**.'],
    vd: { de: 'Tuyến buýt A cứ 12 phút có một chuyến, tuyến B cứ 18 phút có một chuyến. Hai tuyến vừa cùng rời bến. Sau ít nhất bao nhiêu phút lại cùng rời bến?', giai: ['Số phút cần tìm là BCNN(12, 18).', '12 = 2^{2} · 3 và 18 = 2 · 3^{2}.', 'BCNN(12, 18) = 2^{2} · 3^{2} = 36.', '**Đáp số: 36 phút.**'] },
    meo: 'Chia đều thành nhiều phần nhất thì tìm ƯCLN; cùng lặp lại lần nữa thì tìm BCNN.' },
  { ten: 'Phân số', hinh: 'phanSo', nho: [
    'Tử và mẫu có thể là số nguyên, mẫu khác 0. Nên viết phân số với **mẫu dương**.',
    'Cộng, trừ: quy đồng mẫu rồi cộng, trừ tử.',
    '{a/b} · {c/d} = {a · c/b · d}; {a/b} : {c/d} = {a/b} · {d/c}.',
    'Tìm {m/n} của số a: tính a · {m/n}. Biết {m/n} của một số bằng b thì số đó là b : {m/n}.'],
    vd: { de: 'Biết {5/7} của một số bằng 15. Tìm số đó.', giai: ['Số đó là 15 : {5/7}.', '15 : {5/7} = 15 · {7/5} = 21.', 'Thử lại: 21 · {5/7} = 15.', '**Kết quả: 21.**'] } },
  { ten: 'Tìm x', nho: [
    'Số hạng = tổng − số hạng kia. Số bị trừ = hiệu + số trừ. Số trừ = số bị trừ − hiệu.',
    'Thừa số = tích : thừa số kia. Số bị chia = thương · số chia.',
    'Bài nhiều phép tính: tìm **cả cụm chứa x** trước, rồi mới tìm x.',
    'x nằm ở số mũ: đưa hai vế về **cùng cơ số**.'],
    vd: { de: 'Tìm x biết 29 − 7x = 64.', giai: ['Coi 7x là số trừ: 7x = 29 − 64.', '29 − 64 = −35 nên 7x = −35.', 'x = −35 : 7 = −5.', '**Kết quả: x = −5.**'] },
    meo: 'Thay x vừa tìm được vào đề để thử lại, chỉ mất 5 giây.' },
  { ten: 'Điểm, đoạn thẳng, góc', hinh: 'doanThang', nho: [
    'Qua hai điểm phân biệt có **một và chỉ một** đường thẳng.',
    'M nằm giữa A và B thì AM + MB = AB.',
    'M là **trung điểm** của AB khi M nằm giữa A, B và AM = MB = AB : 2.',
    'Góc nhọn bé hơn 90°, góc vuông 90°, góc tù từ trên 90° đến dưới 180°, góc bẹt 180°.',
    'n điểm, không có ba điểm nào thẳng hàng, nối được n · (n − 1) : 2 đoạn thẳng.'],
    vd: { de: 'Cho 6 điểm, trong đó không có ba điểm nào thẳng hàng. Vẽ được bao nhiêu đoạn thẳng nối hai trong các điểm đó?', giai: ['Từ mỗi điểm nối được tới 5 điểm còn lại: 6 · 5 = 30 lượt.', 'Mỗi đoạn bị đếm 2 lần: 30 : 2 = 15.', '**Đáp số: 15 đoạn thẳng.**'] } },
  { ten: 'Số thập phân và làm tròn', nho: [
    'Số thập phân âm cộng, trừ, nhân, chia theo **quy tắc dấu** giống số nguyên.',
    'Làm tròn đến hàng nào thì xét chữ số ngay bên phải hàng đó: từ 5 trở lên thì cộng thêm 1.',
    'm% của a là a · {m/100}.',
    'Giảm m% thì còn (100 − m)% giá ban đầu.'],
    vd: { de: 'Sau khi giảm giá 20%, đôi giày còn 320 000 đồng. Tính giá ban đầu.', giai: ['Giá mới bằng 100% − 20% = 80% giá ban đầu.', 'Giá ban đầu: 320 000 : 80 · 100 = 400 000 (đồng).', '**Đáp số: 400 000 đồng.**'] },
    meo: 'Đừng lấy 320 000 cộng thêm 20% của nó: 20% là tính trên giá ban đầu.' },
  { ten: 'Dữ liệu và xác suất thực nghiệm', hinh: 'cot', nho: [
    'Dữ liệu là số thì gọi là **số liệu**, còn lại là dữ liệu không phải số (màu sắc, tên, món ăn...).',
    'Biểu đồ tranh: số lượng = số hình · giá trị của một hình.',
    'Xác suất thực nghiệm = **số lần sự kiện xảy ra : tổng số lần thực hiện**.'],
    vd: { de: 'Tung đồng xu 30 lần, có 7 lần ra mặt ngửa. Tính xác suất thực nghiệm ra mặt sấp.', giai: ['Số lần ra mặt sấp: 30 − 7 = 23.', 'Xác suất thực nghiệm: {23/30}.', '**Kết quả: {23/30}.**'] },
    meo: 'Đọc kĩ đề hỏi mặt sấp hay mặt ngửa.' },
  { ten: 'Tập hợp và thứ tự thực hiện phép tính', nho: [
    'x ∈ A đọc là "x thuộc A"; x ∉ A là "x không thuộc A".',
    'Từ a đến b có **b − a + 1** số tự nhiên liên tiếp.',
    'Thứ tự tính: **lũy thừa → nhân, chia → cộng, trừ**.',
    'Có ngoặc thì tính ( ) trước, rồi [ ], cuối cùng { }.'],
    vd: { de: 'Tính 8 · [37 − (12 + 10)].', giai: ['Ngoặc tròn: 12 + 10 = 22.', 'Ngoặc vuông: 37 − 22 = 15.', '8 · 15 = 120.', '**Kết quả: 120.**'] } },
  { ten: 'Hình phẳng trong thực tiễn, tính đối xứng', hinh: 'thoi', nho: [
    'Hình thoi: diện tích = tích hai đường chéo : 2. Hình bình hành: diện tích = cạnh · chiều cao tương ứng.',
    'Trục đối xứng: gấp theo trục thì hai nửa trùng khít. Tam giác đều có 3 trục, hình vuông 4 trục, lục giác đều 6 trục.',
    'Tâm đối xứng: quay hình nửa vòng quanh tâm thì hình trùng với chính nó.',
    'Hình bình hành có tâm đối xứng nhưng **không có trục đối xứng** (nếu không phải hình thoi hay hình chữ nhật).'],
    vd: { de: 'Nền phòng hình chữ nhật dài 9 m, rộng 4 m được lát bằng gạch vuông cạnh 50 cm. Cần bao nhiêu viên gạch?', giai: ['Diện tích nền: 9 · 4 = 36 (m²).', 'Đổi 50 cm = 0,5 m. Diện tích một viên: 0,5 · 0,5 = 0,25 (m²).', 'Số viên gạch: 36 : 0,25 = 144.', '**Đáp số: 144 viên.**'] } },
];

export const LOP7: Bai[] = [
  { ten: 'Số hữu tỉ và lũy thừa', hinh: 'trucSo', nho: [
    'Số hữu tỉ là số viết được dưới dạng {a/b} với a, b là số nguyên, b khác 0.',
    'x^{m} · x^{n} = x^{m + n}; x^{m} : x^{n} = x^{m − n} (x khác 0, m ≥ n).',
    '(x^{m})^{n} = x^{m · n}; (x · y)^{n} = x^{n} · y^{n}.',
    '**Quy tắc chuyển vế**: chuyển số hạng sang vế kia thì đổi dấu.'],
    vd: { de: 'Tìm x biết x + {2/5} = {1/7}.', giai: ['Chuyển vế: x = {1/7} − {2/5}.', 'Quy đồng: {1/7} − {2/5} = {5/35} − {14/35} = −{9/35}.', '**Kết quả: x = −{9/35}.**'] },
    meo: 'Nhân thì cộng số mũ, không nhân số mũ.' },
  { ten: 'Tỉ lệ thức, đại lượng tỉ lệ', nho: [
    '{a/b} = {c/d} thì a · d = b · c.',
    'Dãy tỉ số bằng nhau: {a/b} = {c/d} = {a + c/b + d} (các mẫu khác 0).',
    '**Tỉ lệ thuận**: y = kx, tỉ số {y/x} không đổi.',
    '**Tỉ lệ nghịch**: y = {a/x}, tích x · y không đổi.'],
    vd: { de: '6 công nhân làm xong một công việc trong 14 ngày. 7 công nhân (năng suất như nhau) làm trong mấy ngày?', giai: ['Số người và số ngày tỉ lệ nghịch nên tích không đổi.', 'Tích đó là 6 · 14 = 84.', 'Số ngày: 84 : 7 = 12.', '**Đáp số: 12 ngày.**'] },
    meo: 'Gấp đôi số người, thời gian còn một nửa: tỉ lệ nghịch. Mua gấp đôi, trả gấp đôi: tỉ lệ thuận.' },
  { ten: 'Tổng các góc trong tam giác, góc kề bù', hinh: 'tamGiacGoc', nho: [
    'Tổng ba góc của một tam giác bằng **180°**.',
    'Hai góc kề bù có tổng bằng 180°.',
    'Trong tam giác vuông, hai góc nhọn **phụ nhau** (tổng 90°).',
    'Góc ngoài của tam giác bằng **tổng hai góc trong không kề với nó**.'],
    vd: { de: 'Góc ngoài tại đỉnh C của tam giác ABC bằng 80°, góc A bằng 45°. Tính góc B.', giai: ['Góc ngoài tại C bằng tổng góc A và góc B.', 'Góc B = 80° − 45° = 35°.', '**Kết quả: 35°.**'] } },
  { ten: 'Biểu thức đại số', nho: [
    'Tính giá trị: thay chữ bằng số, **số âm phải đặt trong ngoặc**.',
    'Chỉ cộng, trừ được các hạng tử **có phần chữ giống nhau**: 8x − 5x = 3x.',
    'Bỏ ngoặc có dấu trừ đằng trước thì **đổi dấu mọi số hạng** trong ngoặc.'],
    vd: { de: 'Thu gọn (6x + 6) − (2x − 4).', giai: ['Bỏ ngoặc: 6x + 6 − 2x + 4.', 'Nhóm lại: (6x − 2x) + (6 + 4).', '**Kết quả: 4x + 10.**'] },
    meo: '(−2)^{2} = 4 nhưng −2^{2} = −4.' },
  { ten: 'Số thực, căn bậc hai, giá trị tuyệt đối', nho: [
    'Căn bậc hai số học của a (a ≥ 0) là số **không âm** x sao cho x^{2} = a. Kí hiệu √[a].',
    'Số vô tỉ là số thập phân **vô hạn không tuần hoàn**, như √[2], π.',
    '|x| là khoảng cách từ x đến 0: |x| = x nếu x ≥ 0, |x| = −x nếu x < 0.',
    '|A| = m với m > 0 thì A = m hoặc A = −m.'],
    vd: { de: 'Tìm x biết |x − 10| = 5.', giai: ['Trường hợp 1: x − 10 = 5 nên x = 15.', 'Trường hợp 2: x − 10 = −5 nên x = 5.', '**Kết quả: x = 15 hoặc x = 5.**'] },
    meo: 'Bài có giá trị tuyệt đối thường có hai đáp số, đừng bỏ sót.' },
  { ten: 'Đa thức một biến', nho: [
    '**Bậc** của đa thức là số mũ lớn nhất của biến (sau khi thu gọn).',
    '**Hệ số cao nhất** là hệ số của lũy thừa bậc cao nhất, không phải số lớn nhất.',
    'Cộng, trừ đa thức: cộng, trừ các hạng tử cùng bậc.',
    'a là nghiệm của P(x) khi P(a) = 0.'],
    vd: { de: 'Nhân hai đa thức (x + 4)(x − 1).', giai: ['Nhân từng hạng tử: x · x − x · 1 + 4 · x − 4 · 1.', '= x^{2} − x + 4x − 4.', '**Kết quả: x^{2} + 3x − 4.**'] } },
  { ten: 'Biểu đồ hình quạt, biến cố và xác suất', hinh: 'quat', nho: [
    'Cả hình tròn là 100% ứng với 360°, nên 1% ứng với 3,6°.',
    'Biến cố **chắc chắn** có xác suất 1, biến cố **không thể** có xác suất 0, biến cố ngẫu nhiên nằm giữa 0 và 1.',
    'Khi các kết quả đồng khả năng: xác suất = {số kết quả thuận lợi/tổng số kết quả}.'],
    vd: { de: 'Gieo một con xúc xắc cân đối. Tính xác suất để số chấm lớn hơn 4.', giai: ['Có 6 kết quả đồng khả năng: 1, 2, 3, 4, 5, 6.', 'Lớn hơn 4 có 2 kết quả: 5 và 6.', 'Xác suất: {2/6} = {1/3}.', '**Kết quả: {1/3}.**'] } },
  { ten: 'Đường thẳng song song, tam giác bằng nhau', hinh: 'songSong', nho: [
    'Hai góc đối đỉnh thì bằng nhau. Tia phân giác chia góc thành hai góc bằng nhau.',
    'Hai đường thẳng song song bị cắt: góc **so le trong bằng nhau**, góc **đồng vị bằng nhau**.',
    'Tam giác bằng nhau khi: cạnh – cạnh – cạnh, cạnh – góc – cạnh, góc – cạnh – góc.',
    'Hai tam giác **vuông** còn bằng nhau khi có: cạnh huyền và một góc nhọn, hoặc cạnh huyền và một cạnh góc vuông bằng nhau.',
    'Viết △ABC = △MNP thì các đỉnh tương ứng theo **đúng thứ tự**: AB = MN, BC = NP, CA = PM.',
    'Tam giác cân có hai góc ở đáy bằng nhau.'],
    vd: { de: 'Cho △ABC = △DEF. Biết góc A = 80°, góc E = 30°. Tính góc C.', giai: ['Hai tam giác bằng nhau nên góc B = góc E = 30°.', 'Góc C = 180° − 80° − 30° = 70°.', '**Kết quả: 70°.**'] } },
  { ten: 'Quan hệ các cạnh trong tam giác, hình lăng trụ', hinh: 'langTru', nho: [
    'Bất đẳng thức tam giác: **tổng hai cạnh luôn lớn hơn cạnh còn lại**.',
    'Trong một tam giác, đối diện với **cạnh lớn hơn là góc lớn hơn** và ngược lại. Đường vuông góc ngắn hơn mọi đường xiên kẻ từ cùng một điểm.',
    'Ba đường trung tuyến gặp nhau tại **trọng tâm** G; AM là trung tuyến thì AG = {2/3} AM. Điểm chung của ba đường phân giác **cách đều ba cạnh**, của ba đường trung trực **cách đều ba đỉnh**.',
    'Hình lăng trụ đứng: diện tích xung quanh = chu vi đáy · chiều cao; thể tích = diện tích đáy · chiều cao.'],
    vd: { de: 'Tam giác cân có hai cạnh dài 7 cm và 20 cm. Tính chu vi.', giai: ['Nếu hai cạnh bên là 7 cm: 7 + 7 = 14, bé hơn 20 nên không thành tam giác.', 'Vậy hai cạnh bên dài 20 cm.', 'Chu vi: 20 + 20 + 7 = 47 (cm).', '**Đáp số: 47 cm.**'] },
    meo: 'Thử tổng hai cạnh ngắn hơn với cạnh dài nhất là đủ.' },
];

export const LOP8: Bai[] = [
  { ten: 'Hằng đẳng thức đáng nhớ', nho: [
    '(A + B)^{2} = A^{2} + 2AB + B^{2}.',
    '(A − B)^{2} = A^{2} − 2AB + B^{2}.',
    'A^{2} − B^{2} = (A − B)(A + B).',
    '(A + B)^{3} = A^{3} + 3A^{2}B + 3AB^{2} + B^{3}; (A − B)^{3} = A^{3} − 3A^{2}B + 3AB^{2} − B^{3}.',
    'A^{3} + B^{3} = (A + B)(A^{2} − AB + B^{2}); A^{3} − B^{3} = (A − B)(A^{2} + AB + B^{2}).'],
    vd: { de: 'Biết x + y = 11 và xy = 18. Tính x^{2} + y^{2}.', giai: ['Ta có (x + y)^{2} = x^{2} + 2xy + y^{2}.', 'Suy ra x^{2} + y^{2} = (x + y)^{2} − 2xy.', '11^{2} − 2 · 18 = 121 − 36 = 85.', '**Kết quả: 85.**'] },
    meo: '(A + B)^{2} không phải là A^{2} + B^{2}. Đừng quên 2AB.' },
  { ten: 'Phương trình bậc nhất một ẩn', nho: [
    'ax + b = 0 (a khác 0) có nghiệm duy nhất x = −{b/a}.',
    'Các bước: bỏ ngoặc, khử mẫu → **chuyển vế đổi dấu** → thu gọn → chia cho hệ số của x.',
    'Giải bài toán bằng cách lập phương trình: đặt ẩn kèm **điều kiện**, lập phương trình, giải, đối chiếu điều kiện rồi trả lời.'],
    vd: { de: 'Đi từ A đến B với vận tốc 30 km/h, về với vận tốc 45 km/h. Cả đi và về hết 10 giờ. Tính quãng đường AB.', giai: ['Gọi quãng đường AB là x (km), x > 0.', 'Phương trình: {x/30} + {x/45} = 10.', 'Quy đồng mẫu 90: 3x + 2x = 900, nên 5x = 900.', 'x = 900 : 5 = 180 (thỏa mãn).', '**Đáp số: 180 km.**'] } },
  { ten: 'Định lí Pythagore', hinh: 'tamGiacVuong', nho: [
    'Trong tam giác vuông: **bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông**, a^{2} = b^{2} + c^{2}.',
    'Tính cạnh góc vuông: b^{2} = a^{2} − c^{2}.',
    'Định lí đảo: nếu ba cạnh thỏa mãn a^{2} = b^{2} + c^{2} thì tam giác vuông tại đỉnh đối diện cạnh a.',
    'Bộ ba hay gặp: 3–4–5; 5–12–13; 8–15–17; 7–24–25 và các bộ gấp lên cùng số lần.'],
    vd: { de: 'Tam giác cân có cạnh bên 20 cm, đáy 24 cm. Tính đường cao ứng với đáy.', giai: ['Đường cao của tam giác cân chia đôi đáy: 24 : 2 = 12 (cm).', 'Đường cao là cạnh góc vuông: 20^{2} − 12^{2} = 400 − 144 = 256.', '√[256] = 16.', '**Đáp số: 16 cm.**'] },
    meo: 'Xác định cạnh huyền trước: đó là cạnh dài nhất, đối diện góc vuông.' },
  { ten: 'Hàm số bậc nhất y = ax + b', hinh: 'duongThang', nho: [
    'Đồ thị y = ax + b (a khác 0) là một đường thẳng, cắt trục tung tại điểm có **tung độ b**.',
    'a gọi là **hệ số góc**: a > 0 thì đường thẳng đi lên, a < 0 thì đi xuống (nhìn từ trái sang phải).',
    'Đi qua hai điểm A, B: a = {y_B − y_A/x_B − x_A}.',
    'y = ax + b và y = a′x + b′ **song song** khi a = a′ và b khác b′; **cắt nhau** khi a khác a′.'],
    vd: { de: 'Hai đường thẳng y = 5x + 2 và y = 2x − 7 cắt nhau tại điểm có hoành độ bao nhiêu?', giai: ['Tại giao điểm: 5x + 2 = 2x − 7.', 'Chuyển vế: 3x = −9.', 'x = −9 : 3 = −3.', '**Kết quả: x = −3.**'] } },
  { ten: 'Phân thức đại số', nho: [
    'Phân thức {A/B} xác định khi **mẫu B khác 0**.',
    'Rút gọn: phân tích tử và mẫu thành nhân tử rồi chia cả hai cho nhân tử chung.',
    'Cộng, trừ, nhân, chia phân thức làm giống như phân số.'],
    vd: { de: 'Tính {1/x} − {1/(x + 6)} (các mẫu khác 0).', giai: ['Mẫu chung là x(x + 6).', '{1/x} − {1/(x + 6)} = {x + 6 − x/x(x + 6)}.', '**Kết quả: {6/x(x + 6)}.**'] },
    meo: 'Chỉ rút gọn được nhân tử chung, không gạch được số hạng.' },
  { ten: 'Tam giác đồng dạng, hình chóp đều', hinh: 'dongDang', nho: [
    'Hai tam giác đồng dạng có các góc bằng nhau và các cạnh tương ứng **tỉ lệ**.',
    'Hai tam giác đồng dạng khi: ba cạnh tỉ lệ; hai cạnh tỉ lệ và góc xen giữa bằng nhau; hoặc **hai góc bằng nhau**.',
    'Đường trung bình của tam giác song song với cạnh thứ ba và **bằng nửa** cạnh đó.',
    'Tỉ số đồng dạng là k thì tỉ số chu vi là k, tỉ số diện tích là **k^{2}**.',
    'Hình chóp đều: thể tích = {1/3} · diện tích đáy · chiều cao; diện tích xung quanh = nửa chu vi đáy · trung đoạn.'],
    vd: { de: 'Cọc cao 4 m có bóng dài 5 m. Cùng lúc đó, một cái cây có bóng dài 20 m. Cây cao bao nhiêu mét?', giai: ['Tia nắng tạo thành hai tam giác vuông đồng dạng.', 'Tỉ số hai bóng: 20 : 5 = 4.', 'Chiều cao cây: 4 · 4 = 16 (m).', '**Đáp số: 16 m.**'] } },
  { ten: 'Xác suất của biến cố', nho: [
    'Xác suất = {số kết quả thuận lợi/tổng số kết quả có thể}, khi các kết quả đồng khả năng.',
    'Từ 10 đến 99 có 90 số có hai chữ số.',
    'Thực hiện thí nghiệm **rất nhiều lần** thì xác suất thực nghiệm gần bằng xác suất, dùng để ước lượng.'],
    vd: { de: 'Túi có 10 viên bi đỏ và một số viên bi xanh. Xác suất lấy ngẫu nhiên được bi đỏ là {2/3}. Có bao nhiêu viên bi xanh?', giai: ['Tổng số bi: 10 : {2/3} = 10 · {3/2} = 15.', 'Số bi xanh: 15 − 10 = 5.', '**Đáp số: 5 viên.**'] } },
  { ten: 'Đơn thức và đa thức nhiều biến', nho: [
    '**Bậc của đơn thức** là tổng số mũ của tất cả các biến.',
    'Nhân đơn thức với đa thức: nhân với **từng hạng tử** rồi cộng lại.',
    'Nhân đa thức với đa thức: lấy mỗi hạng tử của đa thức này nhân với mọi hạng tử của đa thức kia.',
    'Chia đa thức cho đơn thức: chia từng hạng tử.'],
    vd: { de: 'Rút gọn rồi tính giá trị tại x = 16: (x + 7)^{2} − (x − 7)^{2}.', giai: ['Dùng A^{2} − B^{2}: [(x + 7) − (x − 7)] · [(x + 7) + (x − 7)].', '= 14 · 2x = 28x.', 'Tại x = 16: 28 · 16 = 448.', '**Kết quả: 448.**'] },
    meo: 'Rút gọn trước rồi mới thay số, nhanh hơn nhiều.' },
  { ten: 'Tứ giác và định lí Thalès', hinh: 'thales', nho: [
    'Tổng bốn góc của tứ giác bằng 360°.',
    'Hình bình hành: góc đối bằng nhau, hai đường chéo cắt nhau tại **trung điểm** mỗi đường. Hình chữ nhật: hai đường chéo bằng nhau. Hình thoi: hai đường chéo vuông góc. Hình vuông có cả hai tính chất đó.',
    'Định lí Thalès: MN // BC thì {AM/AB} = {AN/AC} và {AM/MB} = {AN/NC}.',
    'Đường phân giác AD của tam giác ABC: {DB/DC} = {AB/AC}.'],
    vd: { de: 'Tam giác ABC có MN // BC, M trên AB, N trên AC. Biết AM = 12 cm, MB = 16 cm, AN = 15 cm. Tính NC.', giai: ['Theo định lí Thalès: {AM/MB} = {AN/NC}.', 'NC = 15 · 16 : 12.', '15 · 16 : 12 = 20.', '**Đáp số: 20 cm.**'] } },
  { ten: 'Dữ liệu và biểu đồ', hinh: 'cotKep', nho: [
    'Dữ liệu là số gọi là **số liệu** (dữ liệu định lượng). Dữ liệu không là số, như màu sắc hay tên món ăn, gọi là dữ liệu định tính.',
    'Số liệu **liên tục** có thể nhận mọi giá trị trong một khoảng: chiều cao, cân nặng, nhiệt độ. Số liệu **rời rạc** thường có được do phép đếm: số học sinh, số quyển sách.',
    'Thu thập dữ liệu **trực tiếp** bằng quan sát, làm thí nghiệm, phỏng vấn, lập phiếu hỏi; hoặc **gián tiếp** từ nguồn có sẵn như sách, báo, Internet.',
    'Chọn biểu đồ: **đoạn thẳng** để thấy sự thay đổi theo thời gian; **hình quạt tròn** để thấy tỉ lệ từng phần so với tổng thể; **cột kép** để so sánh hai bộ dữ liệu cùng loại.',
    'Phân tích biểu đồ: đọc tên, chú thích, đơn vị; tìm chỗ lớn nhất, nhỏ nhất, xu hướng tăng hay giảm rồi mới kết luận.'],
    vd: { de: 'Biểu đồ cột ghi số xe bán được, trục đứng bắt đầu từ 80 chứ không từ 0. Tháng 1 bán 100 xe, tháng 2 bán 120 xe. Tháng 2 tăng bao nhiêu phần trăm so với tháng 1?', giai: ['Nếu vẽ ra, cột tháng 1 chỉ cao 100 − 80 = 20, cột tháng 2 cao 120 − 80 = 40 nên trông như gấp đôi.', 'Số xe tăng thật: 120 − 100 = 20 (xe).', 'So với tháng 1: 20 : 100 = 0,2, tức là 20%.', '**Kết quả: 20%.**'] },
    meo: 'Trục đứng không bắt đầu từ 0 thì chiều cao cột dễ gây hiểu nhầm. Hãy so bằng số, đừng so bằng mắt.' },
];

export const LOP9: Bai[] = [
  { ten: 'Căn bậc hai và biến đổi căn thức', nho: [
    '√[A] xác định khi **A ≥ 0**. Với mọi A: √[A^{2}] = |A|.',
    '√[A · B] = √[A] · √[B] với A ≥ 0, B ≥ 0.',
    'Đưa thừa số ra ngoài dấu căn: √[20] = √[4 · 5] = 2√[5].',
    'Trục căn thức ở mẫu: nhân cả tử và mẫu với căn hoặc với **biểu thức liên hợp**.',
    'Căn bậc ba của a là số x sao cho x^{3} = a, số âm cũng có căn bậc ba: ³√[64] = 4, ³√[−8] = −2.'],
    vd: { de: 'Rút gọn √[45] + √[20] + 2√[5].', giai: ['√[45] = √[9 · 5] = 3√[5]; √[20] = √[4 · 5] = 2√[5].', 'Cộng các căn giống nhau: 3√[5] + 2√[5] + 2√[5].', '**Kết quả: 7√[5].**'] },
    meo: 'Với a, b dương, √[a] + √[b] luôn lớn hơn √[a + b], không được gộp căn khi cộng.' },
  { ten: 'Phương trình bậc hai và định lí Viète', nho: [
    'ax^{2} + bx + c = 0 (a khác 0) có Δ = b^{2} − 4ac.',
    'Δ > 0: hai nghiệm phân biệt x = {−b ± √[Δ]/2a}. Δ = 0: nghiệm kép x = −{b/2a}. Δ < 0: vô nghiệm.',
    'Định lí Viète: x₁ + x₂ = −{b/a} và x₁ · x₂ = {c/a}.',
    'a + b + c = 0 thì có nghiệm x = 1 và x = {c/a}. a − b + c = 0 thì có nghiệm x = −1 và x = −{c/a}.'],
    vd: { de: 'x^{2} − 6x + 5 = 0 có hai nghiệm x₁, x₂. Tính x₁² + x₂².', giai: ['Theo định lí Viète: x₁ + x₂ = 6, x₁ · x₂ = 5.', 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂.', '6^{2} − 2 · 5 = 26.', '**Kết quả: 26.**'] },
    meo: 'Trước khi dùng Viète phải chắc phương trình có nghiệm (Δ ≥ 0).' },
  { ten: 'Hệ hai phương trình bậc nhất hai ẩn', nho: [
    '**Phương pháp thế**: rút một ẩn từ một phương trình rồi thay vào phương trình kia.',
    '**Phương pháp cộng đại số**: nhân để hệ số của một ẩn bằng nhau hoặc đối nhau, rồi trừ hoặc cộng từng vế.',
    'Cặp (x; y) là nghiệm của hệ khi thỏa mãn **cả hai** phương trình.'],
    vd: { de: 'Mua 2 bút và 3 vở hết 33 nghìn đồng. Mua 3 bút và 2 vở hết 27 nghìn đồng. Tính giá một cây bút.', giai: ['Gọi giá bút là x, giá vở là y (nghìn đồng).', 'Hệ: 2x + 3y = 33 và 3x + 2y = 27.', 'Nhân phương trình đầu với 2, phương trình sau với 3: 4x + 6y = 66 và 9x + 6y = 81.', 'Trừ từng vế: 5x = 15 nên x = 3. Khi đó y = (33 − 6) : 3 = 9.', '**Đáp số: 3 nghìn đồng.**'] } },
  { ten: 'Tỉ số lượng giác, tiếp tuyến và cung tròn', hinh: 'tamGiacVuong', nho: [
    'sin α = {đối/huyền}; cos α = {kề/huyền}; tan α = {đối/kề}; cot α = {kề/đối}.',
    'sin 30° = {1/2}; cos 60° = {1/2}; sin 45° = {√[2]/2}; sin 60° = {√[3]/2}; tan 45° = 1.',
    'Hai góc phụ nhau: sin góc này bằng cos góc kia. Cạnh góc vuông = cạnh huyền · sin góc đối = cạnh huyền · cos góc kề.',
    'Tiếp tuyến **vuông góc** với bán kính tại tiếp điểm.',
    'Cung n° của đường tròn bán kính R dài l = {πRn/180}; hình quạt tròn n° có diện tích S = {πR^{2}n/360}.'],
    vd: { de: 'Đường tròn bán kính 10 cm, dây AB cách tâm 6 cm. Tính độ dài dây AB.', giai: ['Kẻ OH vuông góc với AB, H là trung điểm của AB và OH = 6 cm.', 'AH^{2} = 10^{2} − 6^{2} = 64 nên AH = 8 (cm).', 'AB = 2 · 8 = 16 (cm).', '**Đáp số: 16 cm.**'] },
    meo: 'Nhớ câu: sin đi học (đối/huyền), cos không hư (kề/huyền), tan đoàn kết (đối/kề), cot kết đoàn (kề/đối).' },
  { ten: 'Bất phương trình bậc nhất một ẩn', hinh: 'trucSo', nho: [
    'Cộng hay trừ cùng một số vào hai vế thì chiều bất đẳng thức **không đổi**.',
    'Nhân hay chia hai vế với số **dương**: giữ nguyên chiều. Với số **âm: đổi chiều**.',
    '"Ít nhất" là ≥, "nhiều nhất" và "không quá" là ≤.'],
    vd: { de: 'Có 105 nghìn đồng. Vé vào cổng 20 nghìn đồng, mỗi lượt chơi 25 nghìn đồng. Chơi được nhiều nhất mấy lượt?', giai: ['Gọi số lượt chơi là x (số tự nhiên).', 'Bất phương trình: 20 + 25x ≤ 105.', '25x ≤ 85 nên x ≤ 3,4.', '**Đáp số: 3 lượt.**'] },
    meo: '−2x > 14 thì x < −7: chia cho số âm nên đổi chiều.' },
  { ten: 'Góc nội tiếp, tứ giác nội tiếp, hình trụ và hình nón', hinh: 'noiTiep', nho: [
    'Góc nội tiếp bằng **nửa số đo cung bị chắn**. Nếu đó là cung nhỏ thì góc nội tiếp bằng nửa góc ở tâm cùng chắn cung.',
    'Góc nội tiếp chắn nửa đường tròn là góc vuông.',
    'Tứ giác nội tiếp có tổng hai góc đối bằng **180°**.',
    'Hình trụ: V = πr^{2}h. Hình nón: V = {1/3}πr^{2}h; S xung quanh = πrl với l^{2} = r^{2} + h^{2}.'],
    vd: { de: 'Hình nón có bán kính đáy 15 cm, chiều cao 20 cm. Tính diện tích xung quanh.', giai: ['Đường sinh: l^{2} = 15^{2} + 20^{2} = 625 nên l = 25 (cm).', 'Diện tích xung quanh: π · 15 · 25 = 375π (cm²).', '**Đáp số: 375π cm².**'] } },
  { ten: 'Tần số, tần số tương đối, xác suất', hinh: 'cot', nho: [
    'Tần số là số lần xuất hiện của một giá trị. Tần số tương đối = **tần số : tổng số**, thường viết dưới dạng %.',
    'Không gian mẫu là tập hợp mọi kết quả có thể. Gieo hai xúc xắc có 6 · 6 = 36 kết quả.',
    'Khi các kết quả **đồng khả năng**: xác suất = {số kết quả thuận lợi/số phần tử của không gian mẫu}.',
    'Lấy **không hoàn lại** thì lần thứ hai còn ít hơn 1 vật.'],
    vd: { de: 'Gieo hai xúc xắc cân đối. Tính xác suất để tổng số chấm bằng 8.', giai: ['Có 36 kết quả đồng khả năng.', 'Tổng bằng 8: (2; 6), (3; 5), (4; 4), (5; 3), (6; 2), có 5 kết quả.', '**Kết quả: {5/36}.**'] },
    meo: '(2; 6) và (6; 2) là hai kết quả khác nhau.' },
  { ten: 'Hàm số y = ax²', hinh: 'parabol', nho: [
    'Đồ thị y = ax^{2} (a khác 0) là **parabol** đỉnh O, nhận trục tung làm trục đối xứng.',
    'a > 0: đồ thị nằm phía trên trục hoành. a < 0: nằm phía dưới.',
    'Điểm M(x₀; y₀) thuộc đồ thị khi y₀ = a · x₀².',
    'Phương trình bậc hai có nghiệm kép khi Δ = 0.'],
    vd: { de: 'Đồ thị y = ax^{2} đi qua điểm A(−4; −80). Tìm a.', giai: ['Thay tọa độ: −80 = a · (−4)^{2}, tức là −80 = 16a.', 'a = −80 : 16 = −5.', '**Kết quả: a = −5.**'] } },
  { ten: 'Đường tròn ngoại tiếp, đa giác đều, hình cầu', hinh: 'hinhTru', nho: [
    'Đường tròn ngoại tiếp tam giác vuông có tâm là **trung điểm cạnh huyền**, bán kính bằng nửa cạnh huyền.',
    'Tam giác đều cạnh a: R = {a√[3]/3}, r = {a√[3]/6}.',
    'Mỗi góc của đa giác đều n cạnh bằng {(n − 2) · 180°/n}.',
    'Hình trụ: S xung quanh = 2πrh. Hình cầu: S = 4πR^{2}, V = {4/3}πR^{3}.'],
    vd: { de: 'Quả bóng hình cầu có đường kính 12 cm. Tính thể tích.', giai: ['Bán kính: 12 : 2 = 6 (cm).', 'Thể tích: {4/3} · π · 6^{3} = {4/3} · 216 · π = 288π (cm³).', '**Đáp số: 288π cm³.**'] } },
];
