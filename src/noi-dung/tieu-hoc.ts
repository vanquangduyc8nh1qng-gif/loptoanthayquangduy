import type { Bai } from './kieu';

// Kiến thức cần nhớ và ví dụ mẫu lớp 3 đến 5. Tự biên soạn theo mạch kiến thức của sách Kết nối tri thức.
// Mỗi lớp 9 bài, đúng thứ tự CHU_DE của máy ra đề (public/dau-tri/cauhoi.js). Ký hiệu: {a/b} phân số, ^{n} số mũ, √[n] căn, **chữ** tô đậm.

export const LOP3: Bai[] = [
  { ten: 'Bảng nhân, bảng chia', nho: [
    'Phép nhân là cộng nhiều số bằng nhau: 7 × 4 = 7 + 7 + 7 + 7 = 28.',
    'Đổi chỗ hai thừa số thì tích không đổi: 7 × 4 = 4 × 7.',
    'Từ một phép nhân viết được hai phép chia: 7 × 4 = 28 nên 28 : 7 = 4 và 28 : 4 = 7.',
    'Phép chia hết: số bị chia = **thương × số chia**; số chia = **số bị chia : thương** (thương khác 0).',
    'Phép chia có dư: số bị chia = thương × số chia + số dư, và **số dư luôn bé hơn số chia**.'],
    vd: { de: 'Có 50 bạn đi thuyền, mỗi thuyền chở nhiều nhất 8 bạn. Cần ít nhất mấy thuyền?', giai: ['Ta có 50 : 8 = 6 (dư 2).', '6 thuyền chở được 6 × 8 = 48 bạn, còn 2 bạn chưa có chỗ.', 'Cần thêm 1 thuyền nữa: 6 + 1 = 7.', '**Đáp số: 7 thuyền.**'] },
    meo: 'Còn dư người thì phải thêm một thuyền, dù chỉ dư 1 bạn.' },
  { ten: 'Cộng, trừ các số', nho: [
    'Đặt tính thẳng cột: đơn vị dưới đơn vị, chục dưới chục, trăm dưới trăm.',
    'Tính từ **phải sang trái**, nhớ cộng thêm số nhớ vào hàng kế tiếp.',
    'Tìm số hạng: lấy **tổng trừ số hạng đã biết**.',
    'Tìm số bị trừ: lấy **hiệu cộng số trừ**. Tìm số trừ: lấy **số bị trừ trừ hiệu**.'],
    vd: { de: 'Thư viện có 456 quyển sách, nhập thêm 124 quyển rồi cho mượn 245 quyển. Thư viện còn bao nhiêu quyển?', giai: ['Sau khi nhập thêm: 456 + 124 = 580 (quyển).', 'Sau khi cho mượn: 580 − 245 = 335 (quyển).', '**Đáp số: 335 quyển.**'] },
    meo: 'Thử lại phép trừ bằng phép cộng: 335 + 245 = 580.' },
  { ten: 'Chu vi, diện tích hình chữ nhật, hình vuông', hinh: 'chuNhat', nho: [
    'Chu vi là độ dài **đi hết một vòng** quanh hình.',
    'Chu vi hình chữ nhật = (dài + rộng) × 2. Chu vi hình vuông = cạnh × 4.',
    'Diện tích là **phần bên trong** hình, đo bằng xăng-ti-mét vuông (cm²).',
    'Diện tích hình chữ nhật = dài × rộng. Diện tích hình vuông = cạnh × cạnh.'],
    vd: { de: 'Hình chữ nhật có chu vi 24 cm, chiều rộng 4 cm. Tính diện tích.', giai: ['Nửa chu vi: 24 : 2 = 12 (cm).', 'Chiều dài: 12 − 4 = 8 (cm).', 'Diện tích: 8 × 4 = 32 (cm²).', '**Đáp số: 32 cm².**'] },
    meo: 'Các số đo phải cùng đơn vị rồi mới tính.' },
  { ten: 'Bài toán gấp, giảm và rút về đơn vị', nho: [
    '**Gấp** một số lên nhiều lần: lấy số đó **nhân** với số lần.',
    '**Giảm** một số đi nhiều lần: lấy số đó **chia** cho số lần.',
    '**Nhiều hơn** thì cộng, **ít hơn** thì trừ. Đừng nhầm với gấp và giảm.',
    'Rút về đơn vị: tìm giá trị của **một phần** trước, rồi mới tính nhiều phần.'],
    vd: { de: '5 hộp như nhau có 40 bút chì. 7 hộp như thế có bao nhiêu bút chì?', giai: ['Một hộp có: 40 : 5 = 8 (bút).', '7 hộp có: 8 × 7 = 56 (bút).', '**Đáp số: 56 bút chì.**'] },
    meo: 'Gạch chân từ "gấp", "giảm", "nhiều hơn", "ít hơn" trước khi tính.' },
  { ten: 'Đo lường và thời gian', hinh: 'dongHo', nho: [
    'Độ dài: 1 km = 1 000 m; 1 m = 10 dm = 100 cm; 1 cm = 10 mm.',
    'Khối lượng: 1 kg = 1 000 g. Dung tích: 1 l = 1 000 ml.',
    'Nhiệt độ đo bằng độ C, viết là °C.',
    'Thời gian: 1 giờ = 60 phút; 1 ngày = 24 giờ; 1 tuần = 7 ngày; 1 năm = 12 tháng.',
    'Trên mặt đồng hồ, kim dài đi từ số này sang số kế tiếp là **5 phút**.'],
    vd: { de: 'Bao gạo nặng 6 kg 300 g. Lấy ra 2 000 g. Trong bao còn bao nhiêu gam?', giai: ['Đổi 6 kg 300 g = 6 000 g + 300 g = 6 300 g.', 'Còn lại: 6 300 − 2 000 = 4 300 (g).', '**Đáp số: 4 300 g.**'] },
    meo: 'Đổi hết về một đơn vị trước, rồi mới cộng trừ.' },
  { ten: 'Tiền Việt Nam', nho: [
    'Các tờ tiền hay gặp: 1 000, 2 000, 5 000, 10 000, 20 000, 50 000, 100 000 đồng.',
    'Số tiền phải trả = giá một món × số món.',
    'Tiền trả lại = số tiền đưa − số tiền phải trả.'],
    vd: { de: 'Mua 3 quyển vở, mỗi quyển 4 000 đồng. Đưa 50 000 đồng thì được trả lại bao nhiêu?', giai: ['Tiền vở: 4 000 × 3 = 12 000 (đồng).', 'Tiền trả lại: 50 000 − 12 000 = 38 000 (đồng).', '**Đáp số: 38 000 đồng.**'] },
    meo: 'Tính theo nghìn cho gọn: 4 nghìn × 3 = 12 nghìn.' },
  { ten: 'Bảng số liệu và khả năng xảy ra', hinh: 'cot', nho: [
    'Đọc bảng số liệu: nhìn **tên hàng, tên cột** trước, rồi mới đọc số.',
    'Khả năng xảy ra của một sự việc: **chắc chắn**, **có thể** hoặc **không thể**.',
    'Hộp chỉ có bi xanh: chắc chắn lấy được bi xanh, không thể lấy được bi đỏ.'],
    vd: { de: 'Cả lớp góp 32 quyển sách. Tổ Một góp 12 quyển, tổ Hai góp 9 quyển, còn lại là tổ Ba. Tổ Ba góp bao nhiêu quyển?', giai: ['Hai tổ đầu góp: 12 + 9 = 21 (quyển).', 'Tổ Ba góp: 32 − 21 = 11 (quyển).', '**Đáp số: 11 quyển.**'] } },
  { ten: 'Hình tròn, hình khối, biểu thức số', hinh: 'tron', nho: [
    'Đường kính dài **gấp đôi** bán kính.',
    'Góc vuông thì kiểm tra bằng **ê ke**. Hình chữ nhật và hình vuông đều có 4 góc vuông.',
    'Trung điểm chia đoạn thẳng thành **hai phần bằng nhau**.',
    'Khối lập phương và khối hộp chữ nhật đều có 6 mặt, 8 đỉnh, 12 cạnh.',
    'Biểu thức có ngoặc: tính **trong ngoặc trước**. Không có ngoặc: **nhân chia trước, cộng trừ sau**.'],
    vd: { de: 'Tính giá trị của biểu thức 8 × (24 + 29).', giai: ['Trong ngoặc trước: 24 + 29 = 53.', 'Rồi nhân: 8 × 53 = 424.', '**Kết quả: 424.**'] },
    meo: 'Viết lại cả biểu thức sau mỗi bước để không bỏ sót số.' },
  { ten: 'Các số đến 100 000', nho: [
    'Các hàng từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn.',
    '10 nghìn = 1 chục nghìn; 10 chục nghìn = 100 000.',
    'So sánh hai số: số nào **nhiều chữ số hơn** thì lớn hơn; bằng nhau thì so từng hàng từ trái sang phải.',
    'Chữ số La Mã: I là 1, V là 5, X là 10. Đứng bên phải thì cộng thêm: VI là 6; đứng bên trái thì bớt đi: IV là 4, IX là 9.',
    'Làm tròn đến hàng nghìn: nhìn chữ số hàng trăm. **Từ 5 trở lên** thì làm tròn lên, **bé hơn 5** thì làm tròn xuống.'],
    vd: { de: 'Làm tròn số 92 573 đến hàng nghìn.', giai: ['Chữ số hàng trăm là 5.', '5 thì làm tròn lên: 92 nghìn thành 93 nghìn.', '**Kết quả: 93 000.**'] } },
];

export const LOP4: Bai[] = [
  { ten: 'Nhân, chia và tính nhanh', nho: [
    'Nhân với số có hai chữ số: tính hai tích riêng rồi cộng lại, tích riêng thứ hai **lùi sang trái một cột**.',
    'Tính chất phân phối: a × (b + c) = a × b + a × c.',
    'Nhân nhẩm với 10, 100, 1 000: thêm 1, 2, 3 chữ số 0 vào bên phải.',
    'Chia cho số có hai chữ số: ước lượng thương ở từng lượt chia, rồi nhân lại để kiểm tra.'],
    vd: { de: 'Tính nhanh 13 × 42 + 13 × 58.', giai: ['Hai tích có chung thừa số 13.', '13 × 42 + 13 × 58 = 13 × (42 + 58) = 13 × 100 = 1 300.', '**Kết quả: 1 300.**'] },
    meo: 'Thấy hai tích có chung một số thì nghĩ ngay tới tính chất phân phối.' },
  { ten: 'Phân số và phép tính phân số', hinh: 'phanSo', nho: [
    'Trong {3/4}: mẫu số 4 là số phần bằng nhau, tử số 3 là số phần lấy đi.',
    'Nhân hoặc chia **cả tử và mẫu** cho cùng một số khác 0 thì phân số không đổi.',
    'Cộng, trừ: cùng mẫu thì cộng trừ tử số; khác mẫu thì **quy đồng** trước.',
    'Nhân: tử nhân tử, mẫu nhân mẫu. Chia: **nhân với phân số đảo ngược**.'],
    vd: { de: 'Tính {4/6} + {2/12}.', giai: ['Mẫu số chung là 12: {4/6} = {8/12}.', '{8/12} + {2/12} = {10/12}.', 'Rút gọn, chia cả tử và mẫu cho 2: {10/12} = {5/6}.', '**Kết quả: {5/6}.**'] },
    meo: 'Tính xong nhớ xem còn rút gọn được không.' },
  { ten: 'Góc, hình bình hành, hình thoi và diện tích', hinh: 'goc', nho: [
    'Đo góc bằng **thước đo góc**, đơn vị là độ (°). Góc nhọn bé hơn 90°. Góc vuông bằng 90°. Góc tù lớn hơn 90° và bé hơn 180°. Góc bẹt bằng 180°.',
    'Hai đường thẳng **vuông góc** cắt nhau tạo thành góc vuông. Hai đường thẳng **song song** không bao giờ cắt nhau.',
    'Hình bình hành có hai cặp cạnh đối diện song song và bằng nhau. Hình thoi còn có **bốn cạnh bằng nhau**.',
    'Hình chữ nhật: diện tích = dài × rộng, các số đo phải cùng đơn vị.'],
    vd: { de: 'Hình chữ nhật có chu vi 60 cm, chiều dài hơn chiều rộng 6 cm. Tính diện tích.', giai: ['Nửa chu vi: 60 : 2 = 30 (cm).', 'Chiều rộng: (30 − 6) : 2 = 12 (cm).', 'Chiều dài: 12 + 6 = 18 (cm).', 'Diện tích: 18 × 12 = 216 (cm²).', '**Đáp số: 216 cm².**'] },
    meo: 'Đề cho chu vi thì chia 2 trước để có tổng của dài và rộng.' },
  { ten: 'Trung bình cộng, tìm hai số khi biết tổng và hiệu', hinh: 'tongHieu', nho: [
    'Trung bình cộng = **tổng các số : số các số hạng**.',
    'Tổng các số = trung bình cộng × số các số hạng.',
    'Số lớn = (tổng + hiệu) : 2.',
    'Số bé = (tổng − hiệu) : 2.'],
    vd: { de: 'Tuổi mẹ và tuổi con cộng lại là 36. Mẹ hơn con 22 tuổi. Tính tuổi mỗi người.', giai: ['Tuổi con: (36 − 22) : 2 = 7 (tuổi).', 'Tuổi mẹ: 7 + 22 = 29 (tuổi).', 'Thử lại: 29 + 7 = 36.', '**Đáp số: con 7 tuổi, mẹ 29 tuổi.**'] },
    meo: 'Vẽ sơ đồ hai đoạn thẳng là thấy ngay phần hơn.' },
  { ten: 'Đơn vị đo khối lượng, diện tích, thời gian', nho: [
    '1 tấn = 10 tạ = 1 000 kg; 1 tạ = 10 yến = 100 kg; 1 yến = 10 kg.',
    '1 m² = 100 dm² = 10 000 cm²; 1 cm² = 100 mm². Hai đơn vị diện tích liền nhau hơn kém **100 lần**.',
    '1 giờ = 60 phút; 1 phút = 60 giây; 1 thế kỉ = 100 năm.'],
    vd: { de: 'Xe chở 16 bao gạo, mỗi bao nặng 25 kg. Xe chở tất cả bao nhiêu tạ gạo?', giai: ['Khối lượng gạo: 25 × 16 = 400 (kg).', 'Đổi ra tạ: 400 : 100 = 4 (tạ).', '**Đáp số: 4 tạ.**'] },
    meo: 'Độ dài thì 1 m = 10 dm, nhưng diện tích thì 1 m² = 100 dm².' },
  { ten: 'Đọc biểu đồ và dãy số liệu', hinh: 'cot', nho: [
    'Biểu đồ cột: **chiều cao của cột** cho biết số liệu, đọc theo vạch chia ở bên trái.',
    'Đọc tên biểu đồ, tên hai trục và đơn vị trước khi trả lời.',
    'Muốn biết hơn kém bao nhiêu thì lấy hai số liệu trừ nhau.',
    'Số lần xuất hiện của một sự kiện: đếm xem sự kiện đó xảy ra mấy lần trong các lần thử. Tung đồng xu 10 lần, 6 lần ra mặt sấp thì mặt sấp xuất hiện 6 lần.'],
    vd: { de: 'Bốn ngày thu gom lần lượt 19, 12, 16, 19 kg giấy. Muốn đạt 100 kg thì ngày thứ năm phải thu thêm bao nhiêu?', giai: ['Bốn ngày đầu: 19 + 12 + 16 + 19 = 66 (kg).', 'Còn thiếu: 100 − 66 = 34 (kg).', '**Đáp số: 34 kg.**'] } },
  { ten: 'Phân số trong thực tế', hinh: 'phanSo', nho: [
    'Tìm phân số của một số: lấy số đó **nhân với phân số**. Chẳng hạn {2/3} của 18 là 18 × {2/3} = 12.',
    'Cả cái bánh, cả tấm vải, cả quyển sách được coi là **1**, tức là {3/3}, {5/5}, {8/8}...',
    'Phần còn lại = 1 − phần đã dùng.'],
    vd: { de: 'Ngày đầu đọc {1/5} cuốn sách, ngày thứ hai đọc {5/15} cuốn sách. Còn lại bao nhiêu phần cuốn sách?', giai: ['Rút gọn {5/15} = {1/3}.', 'Hai ngày đọc: {1/5} + {1/3} = {3/15} + {5/15} = {8/15}.', 'Còn lại: 1 − {8/15} = {7/15}.', '**Đáp số: {7/15} cuốn sách.**'] },
    meo: 'Phân biệt "còn lại bao nhiêu" với "đã dùng bao nhiêu".' },
  { ten: 'Số có nhiều chữ số', nho: [
    'Cứ 3 hàng là một lớp: lớp **đơn vị**, lớp **nghìn**, lớp **triệu**.',
    'Giá trị của một chữ số tùy vào hàng nó đứng: trong 153 974, chữ số 5 có giá trị 50 000.',
    'Làm tròn đến hàng nào thì xét chữ số **ngay bên phải** hàng đó.',
    'Cộng thuận tiện: đổi chỗ và nhóm các số để được số tròn.'],
    vd: { de: 'Tính bằng cách thuận tiện 1 547 + 6 981 + 1 453.', giai: ['Nhóm hai số có tổng tròn nghìn: 1 547 + 1 453 = 3 000.', '3 000 + 6 981 = 9 981.', '**Kết quả: 9 981.**'] } },
  { ten: 'Biểu thức chứa chữ và giải toán nhiều bước', nho: [
    'Tính giá trị biểu thức chứa chữ: **thay chữ bằng số** rồi tính như thường.',
    'Công thức chu vi hình chữ nhật: P = (a + b) × 2.',
    'Bài nhiều bước: mỗi bước viết một câu lời giải và một phép tính, kèm đơn vị.',
    'Năm 1311 thuộc thế kỉ XIV, vì thế kỉ XIV kéo dài từ năm 1301 đến năm 1400.'],
    vd: { de: 'Tính P = (a + b) × 2 với a = 49 cm, b = 43 cm.', giai: ['Thay số: P = (49 + 43) × 2.', '(49 + 43) × 2 = 92 × 2 = 184.', '**Đáp số: 184 cm.**'] } },
];

export const LOP5: Bai[] = [
  { ten: 'Số thập phân và phép tính', nho: [
    'Cộng, trừ: đặt **dấu phẩy thẳng cột**. Thiếu chữ số thì viết thêm 0 vào bên phải phần thập phân.',
    'Nhân: nhân như số tự nhiên, rồi đếm xem **cả hai thừa số** có bao nhiêu chữ số ở phần thập phân thì tách ở tích bấy nhiêu.',
    'Chia cho số thập phân: chuyển dấu phẩy ở **cả hai số** sang phải để số chia thành số tự nhiên.',
    'Nhân với 0,1; 0,01 thì dời dấu phẩy sang trái 1; 2 chữ số.'],
    vd: { de: 'Tính 6,4 : 0,2.', giai: ['Chuyển dấu phẩy ở hai số sang phải 1 chữ số: 6,4 : 0,2 = 64 : 2.', '64 : 2 = 32.', '**Kết quả: 32.**'] },
    meo: 'Chia một số khác 0 cho 0,1; 0,2; 0,5... (bé hơn 1) thì kết quả lớn hơn số bị chia.' },
  { ten: 'Tỉ số phần trăm', nho: [
    'a% nghĩa là {a/100}. Chẳng hạn 25% = {25/100} = 0,25.',
    'Tìm tỉ số phần trăm của a và b: tìm thương của **a : b**, nhân thương đó với 100 rồi viết thêm kí hiệu %.',
    'Tìm a% của một số: lấy số đó **chia 100 rồi nhân a**.',
    '**Mở rộng**, biết a% của một số, tìm số đó: lấy giá trị đã biết **chia a rồi nhân 100**.'],
    vd: { de: 'Cái cặp giá 300 nghìn đồng, giảm 25%. Giá sau khi giảm là bao nhiêu?', giai: ['Số tiền giảm: 300 : 100 × 25 = 75 (nghìn đồng).', 'Giá sau khi giảm: 300 − 75 = 225 (nghìn đồng).', '**Đáp số: 225 nghìn đồng.**'] },
    meo: 'Giảm 25% tức là còn trả 75%.' },
  { ten: 'Diện tích tam giác, hình thang, hình tròn', hinh: 'tamGiac', nho: [
    'Diện tích tam giác = đáy × chiều cao : 2.',
    'Diện tích hình thang = (đáy lớn + đáy bé) × chiều cao : 2.',
    'Chu vi hình tròn = r × 2 × 3,14. Diện tích hình tròn = r × r × 3,14.',
    'Chiều cao luôn **vuông góc** với đáy. Tam giác vuông thì hai cạnh góc vuông chính là đáy và chiều cao.'],
    vd: { de: 'Hình thang có hai đáy 6 cm và 4 cm, chiều cao 12 cm. Tính diện tích.', giai: ['Tổng hai đáy: 6 + 4 = 10 (cm).', 'Diện tích: 10 × 12 : 2 = 60 (cm²).', '**Đáp số: 60 cm².**'] },
    meo: 'Đừng quên chia 2 ở tam giác và hình thang.' },
  { ten: 'Vận tốc, quãng đường, thời gian', hinh: 'quangDuong', nho: [
    'v = s : t; s = v × t; t = s : v.',
    'Cộng, trừ số đo thời gian: tính riêng giờ, riêng phút; đủ **60 phút** thì đổi thành 1 giờ.',
    'Vận tốc km/giờ thì quãng đường tính bằng km và thời gian tính bằng giờ.',
    '**Mở rộng**, đi **ngược chiều** gặp nhau: thời gian = khoảng cách : **tổng** hai vận tốc.',
    '**Mở rộng**, đi **cùng chiều** đuổi nhau: thời gian = khoảng cách : **hiệu** hai vận tốc.'],
    vd: { de: 'Hai xe cách nhau 260 km, chạy ngược chiều với vận tốc 50 km/giờ và 15 km/giờ. Sau mấy giờ thì gặp nhau?', giai: ['Mỗi giờ hai xe lại gần nhau: 50 + 15 = 65 (km).', 'Thời gian gặp nhau: 260 : 65 = 4 (giờ).', '**Đáp số: 4 giờ.**'] },
    meo: '30 phút là 0,5 giờ, không phải 0,3 giờ.' },
  { ten: 'Tỉ số, tỉ lệ bản đồ, tổng tỉ và hiệu tỉ', nho: [
    'Tỉ số của a và b (b khác 0) là a : b, viết là {a/b}.',
    'Bản đồ tỉ lệ 1 : 1 000 nghĩa là 1 cm trên bản đồ ứng với 1 000 cm ngoài thực tế.',
    'Biết **tổng và tỉ số**: tính tổng số phần, tìm một phần, rồi tìm từng số.',
    'Biết **hiệu và tỉ số**: tính hiệu số phần, tìm một phần, rồi tìm từng số.'],
    vd: { de: 'Hai đội có tổng 40 bạn. Tỉ số của số bạn đội Một và đội Hai là 4 : 6. Đội Một có bao nhiêu bạn?', giai: ['Tổng số phần: 4 + 6 = 10 (phần).', 'Một phần: 40 : 10 = 4 (bạn).', 'Đội Một: 4 × 4 = 16 (bạn).', '**Đáp số: 16 bạn.**'] },
    meo: 'Tính khoảng cách thật xong nhớ đổi từ cm ra m: 100 cm = 1 m.' },
  { ten: 'Thể tích hình hộp chữ nhật, hình lập phương', hinh: 'hop', nho: [
    '1 m³ = 1 000 dm³; 1 dm³ = 1 000 cm³. Hai đơn vị thể tích liền nhau hơn kém **1 000 lần**.',
    '1 lít = 1 dm³.',
    'Thể tích hình hộp chữ nhật = dài × rộng × cao. Hình lập phương = cạnh × cạnh × cạnh.',
    'Hình hộp chữ nhật: diện tích xung quanh = chu vi đáy × chiều cao; diện tích toàn phần = diện tích xung quanh + diện tích hai đáy. Diện tích toàn phần hình lập phương = cạnh × cạnh × 6.'],
    vd: { de: 'Hình lập phương có diện tích toàn phần 150 cm². Tính thể tích.', giai: ['Diện tích một mặt: 150 : 6 = 25 (cm²).', '25 = 5 × 5 nên cạnh dài 5 cm.', 'Thể tích: 5 × 5 × 5 = 125 (cm³).', '**Đáp số: 125 cm³.**'] } },
  { ten: 'Biểu đồ hình quạt và số lần xuất hiện', hinh: 'quat', nho: [
    'Cả hình tròn trong biểu đồ hình quạt ứng với **100%**.',
    'Số lượng của một phần = tổng số : 100 × số phần trăm của phần đó.',
    'Tung đồng xu nhiều lần: tỉ số số lần xuất hiện mặt sấp = số lần ra mặt sấp : tổng số lần tung.'],
    vd: { de: 'Trong 60 học sinh, 10% chọn bơi, 50% chọn bóng đá, còn lại chọn cờ vua. Có mấy bạn chọn cờ vua?', giai: ['Phần trăm chọn cờ vua: 100 − 10 − 50 = 40, tức là 40%.', 'Số bạn chọn cờ vua: 60 : 100 × 40 = 24 (bạn).', '**Đáp số: 24 bạn.**'] } },
  { ten: 'Phân số và hỗn số', hinh: 'phanSo', nho: [
    'Hỗn số gồm phần nguyên và phần phân số. Đổi ra phân số: **phần nguyên nhân mẫu, cộng tử, giữ nguyên mẫu**.',
    'Phân số có mẫu 10, 100, 1 000 gọi là phân số thập phân, viết được thành số thập phân.',
    'Cộng, trừ khác mẫu thì quy đồng. Chia thì nhân với phân số đảo ngược.'],
    vd: { de: 'Tính bằng cách thuận tiện {16/11} × {7/8} + {16/11} × {1/8}.', giai: ['Đặt {16/11} ra ngoài: {16/11} × ({7/8} + {1/8}).', 'Trong ngoặc: {7/8} + {1/8} = 1.', '{16/11} × 1 = {16/11}.', '**Kết quả: {16/11}.**'] } },
  { ten: 'Héc-ta, ki-lô-mét vuông và làm tròn số thập phân', nho: [
    '1 ha = 10 000 m²; 1 km² = 100 ha = 1 000 000 m².',
    'Viết số đo dưới dạng số thập phân: 2 m 57 cm = 2,57 m.',
    'Làm tròn đến hàng phần mười: xét chữ số hàng phần trăm. Từ 5 trở lên thì làm tròn lên.'],
    vd: { de: 'Khu đất hình chữ nhật dài 900 m, rộng 100 m. Diện tích khu đất là bao nhiêu héc-ta?', giai: ['Diện tích: 900 × 100 = 90 000 (m²).', 'Đổi ra héc-ta: 90 000 : 10 000 = 9 (ha).', '**Đáp số: 9 ha.**'] } },
];
