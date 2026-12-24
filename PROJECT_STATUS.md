# PROJECT_STATUS – MATH ADVENTURE

Thư mục mã nguồn chính duy nhất: `math-adventure/` (không tạo thư mục dự án mới sau mỗi lần sửa).

## Quy tắc quản lý phiên bản (từ 07/12/2026)
1. Chỉ phát triển trong một thư mục mã nguồn chính.
2. Trước khi sửa chức năng quan trọng: tạo bản sao lưu có tên và số phiên bản rõ ràng, ví dụ `sao-luu_v0.3.0_truoc-khi-sua-dong-ho.zip`.
3. Sau khi sửa xong: cập nhật phiên bản trong tệp này và trong `package.json`.
4. Chỉ xuất một tệp HTML mới nhất: `Math Adventure - ban moi nhat.html`.
5. Không tự xóa hoặc ghi đè bản sao lưu cũ.
6. Không đổi cấu trúc thư mục nếu không thật sự cần.
7. Khi hoàn thành báo: tệp đã sửa, phiên bản mới, nơi để HTML mới nhất, nơi để bản sao lưu, tệp trung gian có thể xóa.

## Phiên bản hiện tại: 0.9.2 (22/12/2026)

- Người dùng xác nhận phạm vi toàn website là Toán lớp 3–9, gồm tiểu học và THCS. Lớp 4 là phần dữ liệu đã phát triển trước.
- Trang chủ nêu rõ lớp 3–9, có danh sách bảy khối lớp và trạng thái nội dung thực tế. Đã cập nhật mô tả website và kế hoạch thư viện sách theo cùng phạm vi.
- Website đã triển khai trên Vercel tại https://loptoanthayquangduy.vercel.app, khu giáo viên có đăng nhập máy chủ; ngân hàng câu hỏi, chương trình và phạm vi game đồng bộ qua kho riêng Vercel Blob. Điểm/lịch sử chơi lưu riêng từng thiết bị.
- Bản sao lưu trước thay đổi trang chủ: `.private/backups/sao-luu_v0.9.1_truoc-khi-sua-trang-chu-lop-3-9_20261222-160843.zip`.
- Quy định phạm vi sản phẩm được ghi trong `AGENTS.md`.
- Chuẩn bị bàn giao mã nguồn qua GitHub: bổ sung `README.md`, `BAN_GIAO_ADMIN.md`, `THIRD_PARTY_NOTICES.md`; loại bí mật, bản build và bản sao lưu riêng khỏi Git. Không thay đổi phiên bản ứng dụng vì lần này chỉ bổ sung tài liệu và cấu hình quản lý mã nguồn.
- Đã tải mã nguồn lên https://github.com/vanquangduyc8nh1qng-gif/loptoanthayquangduy, nhánh `main`. Ban đầu để riêng tư vì chưa nhận lựa chọn công khai/riêng tư; chưa mời cộng tác viên do chưa có tài khoản GitHub người nhận. Chưa kết nối Git của kho mới với Vercel; website và kho Blob đang chạy vẫn ở dự án hiện tại.

### Lịch sử phiên bản 0.9.1 (13/12/2026)
Chỉ nâng cấp ÂM THANH, làm trực tiếp từ mã nguồn v0.9.0 (KHÔNG dùng mã v1.0.0). Giao diện, bố cục, màu sắc, hình minh họa, luật chơi, dữ liệu, IndexedDB, sao lưu/khôi phục, khu vực giáo viên: giữ nguyên.
- Mới: `src/core/audio.ts` (AudioManager dùng chung, một AudioContext, tạo sau thao tác đầu tiên), `src/core/music.ts` (4 bản nhạc nền có giai điệu thật + tiếng đúng/đúng liên tiếp/sai/hoàn thành), `src/games/audio-hooks.ts` (nối vào React), `tests/audio.test.ts`, `tools/nghe-thu.*` (trang nghe thử).
- Nhạc nền: Phép tính = sôi động (Đô trưởng, 126 nhịp/phút); Đỉnh Toán học = phiêu lưu (Sol trưởng, 104); Giải cứu = kỳ ảo, hành động (La thứ, 138); Thám tử = bí ẩn (Rê thứ, 84, không trống, không nhịp đều, không tích tắc). Chạy liên tục suốt lúc chơi, tạm dừng khi bấm Tạm dừng/hỏi thoát, dừng khi thoát/đổi game/chuyển tab/tắt âm thanh.
- Trả lời: nhạc nền hạ nhỏ nhường chỗ rồi tự phục hồi; đúng (giai điệu đi lên), đúng liên tiếp ≥3 (biến thể cao hơn), sai (hai nốt mềm đi xuống, ~0,55 s).
- Nút âm thanh: giữ nguyên chỗ và chữ như v0.9.0; trạng thái bật/tắt vẫn lưu ở khóa cũ `math-adventure.muted`, nay đồng bộ tức thì giữa mọi nút. v0.9.0 chưa có âm lượng nên v0.9.1 không thêm thanh âm lượng.
- `src/games/phep-tinh/sound.ts` và `src/games/dinh-toan/sfx.ts` chỉ còn là cầu nối giữ tên hàm cũ tới AudioManager.
- Chưa nghe được âm thanh thật trong môi trường phát triển: chất lượng nghe của giai điệu CHƯA được đánh giá; thầy/cô nghe thử bằng trang "Nghe thu am thanh v0.9.1.html" hoặc các tệp .wav kèm theo.
- Sao lưu trước khi sửa: `sao-luu_v0.9.0_truoc-khi-chinh-am-thanh-v0.9.1.zip`.

### Phiên bản 0.6.2 (09/12/2026) – tóm tắt cũ
Giai đoạn 2: chuyển nơi lưu dữ liệu từ localStorage sang IndexedDB. Chưa có Supabase, đăng nhập, đồng bộ hay PWA (giai đoạn 3–5).
- Lớp lưu trữ mới: `src/core/docstore.ts` (IndexedDB, phiên bản CSDL 1, kho `docs` và `meta`, có hàm nâng cấp cấu trúc) và `src/core/persist.ts` (khởi động, chuyển dữ liệu, ghi bất đồng bộ, báo lỗi). Các kho dữ liệu cũ (`createStore`, `createKV`) giữ nguyên cách dùng; giao diện và trò chơi không truy cập IndexedDB.
- Bốn nhóm dữ liệu chuyển sang IndexedDB: ngân hàng câu hỏi, chương trình học, lịch sử chơi, cài đặt.
- Chuyển dữ liệu tự động ở lần mở đầu tiên: ghi nguyên khối bằng một giao dịch, đọc lại, đối chiếu từng khóa và từng câu (mã, trạng thái, nội dung), rồi mới đánh dấu hoàn tất. Dữ liệu cũ trong localStorage KHÔNG bị xóa (giữ làm dự phòng). Có đánh dấu để không chuyển lặp.
- Lỗi/gián đoạn: chuyển không thành công thì tạm dùng dữ liệu cũ, báo rõ, lần mở sau thử lại. Gián đoạn giữa chừng được hoàn tất ở lần mở sau. Dữ liệu cũ và mới khác nhau thì không ghi đè bên nào, báo "xung đột". IndexedDB không dùng được thì tạm dùng nơi lưu cũ và báo rõ. Ghi bị từ chối (hết dung lượng…) thì hiện cảnh báo "chưa được lưu an toàn" và cảnh báo khi đóng trang.
- Khôi phục từ bản sao lưu chờ ghi xong thật sự; nếu ghi lỗi thì trả lại dữ liệu hiện tại. Bản sao lưu cũ vẫn dùng được (định dạng không đổi).
- Trang Cài đặt hệ thống hiển thị nơi lưu và kết quả chuyển dữ liệu.
- Không đổi: luật chơi, điểm, giao diện, nội dung. Tùy chọn bật/tắt âm thanh vẫn lưu riêng trong trình duyệt (không thuộc dữ liệu học tập); lượt chơi đang dở vẫn lưu theo phiên (sessionStorage).
- Lưu ý trung thực: hiện chỉ trò "Chinh phục phép tính" chơi được; ba trò còn lại vẫn là "Sắp ra mắt" như các phiên bản trước.
- Kiểm thử đã chạy thật: 75 bài kiểm thử tự động đạt (11 bài mới về migration/lỗi ghi); trình duyệt Chromium/Linux: 28 kiểm tra IndexedDB (nâng cấp từ bản v0.6.1 thật, đóng và mở lại trình duyệt, sao lưu/khôi phục, IndexedDB bị chặn, ghi bị từ chối), 27 đa khối lớp, 11 đồng hồ/thoát, 44 chọn số câu, 51 quản lý ngân hàng. Chưa chạy trên Chrome Windows/Android.
- Sao lưu trước giai đoạn này: `sao-luu_v0.6.1_truoc-khi-chuyen-indexeddb.zip`.

### Phiên bản 0.6.1 (09/12/2026)
- Giai đoạn 1: trạng thái đối chiếu mục lục, siết kiểm tra JSON, sửa đồng hồ/thoát, cảnh báo rời trang.

### Phiên bản 0.9.0 (11/12/2026)
- Game `tham-tu` “Thám tử Toán học”: giới thiệu → bản đồ 10 vụ án → hồ sơ vụ án → phòng điều tra (5 câu, mỗi câu mở 1 chứng cứ) → bảng chứng cứ + kết luận (3 lựa chọn) → kết quả; màn Huyền thoại phá án (chỉ khi đã HOÀN THÀNH vụ 10); màn bộ sưu tập 5 huy hiệu.
- Luật: không giới hạn thời gian, không tim; chọn đáp án lần đầu được giữ, khóa ngay; đúng hay sai đều nhận chứng cứ sau khi xem phản hồi. Kết luận sai vẫn chọn lại được (phương án đã sai bị khóa), không đổi kết quả lần đầu. Sao tính MỘT hàm `starsFor` trong `thamtu.ts`: kết luận lần đầu sai → 0 sao; ngược lại 5 câu đúng = 3 sao, 3–4 = 2, 1–2 = 1, 0 = 0. Mở khóa tuần tự chỉ cần HOÀN THÀNH vụ trước (không cần sao).
- Thành tích tốt nhất: so theo sao → số câu đúng lần đầu → kết luận lần đầu đúng; bằng nhau thì giữ kết quả cũ (không ghi đè). Huy hiệu: Thám tử tập sự, Mắt tinh tường, Nhà suy luận, Thám tử xuất sắc, Huyền thoại phá án; nhận một lần, không thu hồi.
- Kiến trúc: bộ máy chung `src/core/thamtu.ts` (kiểu dữ liệu, validator, state machine, snapshot, tính sao, mở khóa, huy hiệu, migrate/commit idempotent theo runId) + dữ liệu 10 vụ án `src/core/thamtu-cases.ts` (chỉ dữ liệu; thêm/sửa vụ án không cần sửa bộ máy) + giao diện `src/games/tham-tu/` + trang giáo viên `src/pages/teacher-thamtu.tsx`. Khóa lưu `math-adventure.thamtu.v1` (IndexedDB), trường sao lưu `thamTu` (tùy chọn).
- Câu hỏi: dùng chung ngân hàng sẵn có, chỉ câu Approved đúng phạm vi và hợp lệ. Mỗi vụ án có 5 vị trí câu hỏi với mức độ cấu hình trong dữ liệu (hồ sơ độ khó dễ/chuẩn/khó, xem `PROFILE_LEVELS`); 5 câu của một lượt phải khác nhau (ghép bằng thuật toán đường tăng). Không có câu hỏi giả trong ngân hàng thật.
- Snapshot: lượt chơi lưu nguyên nội dung 5 câu, vụ án, chứng cứ, kết luận lúc bắt đầu; sửa/xóa câu trong ngân hàng không ảnh hưởng lượt đang chơi. Lượt dở hỏng/không tương thích (`runProblem`) được báo lỗi, không tự hoàn thành, có nút bỏ.
- Quyết định kỹ thuật cần chủ dự án biết: (1) “Mắt tinh tường” (đủ 5 chứng cứ) luôn đạt ngay khi phá vụ đầu vì mọi vụ đều đủ 5 chứng cứ theo luật; (2) trạng thái `intro` là màn hồ sơ vụ án (giao diện), `abandoned` là xóa lượt dở, `paused` là cờ tạm dừng; (3) mức độ câu theo từng vị trí do dữ liệu quyết định và cần bổ sung ngân hàng đủ các mức; (4) tải lại ở màn kết quả không còn hiện lại màn kết quả (kết quả đã ghi, xem ở bản đồ).
- Sửa chung: không sửa luật 3 game cũ; chỉ thêm khóa lưu/sao lưu mới vào `persist.ts`, `appData.ts`, `main.tsx`, `appContext.tsx`, `routes.ts`, `pages.tsx`, `teacher.tsx`, `teacher-data.tsx`, `games.ts`.

### Phiên bản 0.8.0 (10/12/2026)
- Game `vuong-quoc` “Giải cứu vương quốc”: giới thiệu → bản đồ 4 vùng đất + trận trùm → màn (3 câu: chiến đấu, vượt chướng ngại, giải cứu; 45 giây/câu; 3 tim) → kết quả → trận trùm Chúa tể Bóng Đêm → màn chiến thắng.
- Luật: đúng không mất tim; sai/hết giờ mất 1 tim; hết 3 tim thì thất bại; xong đủ 3 câu còn ≥1 tim là hoàn thành màn; sao = số câu đúng (thất bại 0 sao). Màn mở tuần tự; xong 3 màn của vùng 1/2/3 nhận 1 mảnh pha lê; đủ 12 màn mở trùm. Thua màn/trùm chỉ phải chơi lại đúng màn/trùm đó.
- Câu hỏi: vùng 1 Nhận biết, vùng 2 Cơ bản, vùng 3 Thông hiểu + Vận dụng, vùng 4 và trùm Vận dụng + Vận dụng cao; chỉ câu Approved đúng phạm vi giáo viên chọn; mỗi màn cần 3 câu, trùm cần 5 câu.
- Mã: `src/core/giaicuu.ts` (luật, tiến trình, lưu), `src/games/giai-cuu/` (giao diện, hình SVG), `src/pages/teacher-giaicuu.tsx`. Dữ liệu trong IndexedDB (khóa `math-adventure.giaicuu.v1`), có trong tệp sao lưu (trường `giaiCuu`, tùy chọn).
- Sửa chung: `poolForLevels` trong `dinhtoan.ts` được tách ra để dùng chung (hành vi game Đỉnh Toán học không đổi, có kiểm thử hồi quy).
- **Quyết định cần chủ dự án xác nhận (đặc tả chưa nói rõ):** trùm có 5 máu và cần 5 câu đúng, nhưng chỉ có 5 câu và sai thì mất tim. Phần mềm hiểu “5 câu” là số câu đúng cần có: nếu có câu sai, trận đấu hỏi thêm câu mới (ưu tiên câu chưa gặp, rồi đến câu đã trả lời sai) cho đến khi trùm hết máu hoặc người chơi hết 3 tim. Điều kiện bắt đầu vẫn là có ≥5 câu hợp lệ.

### Phiên bản 0.7.0 (09/12/2026)
- Game `dinh-toan`: giới thiệu → bản đồ 5 vùng đất → chặng (3 câu, 60 giây/câu, 10 điểm/câu, qua chặng khi đúng ≥2/3; 0/2/3 sao) → kết quả → màn hoàn thành hành trình.
- Mã: `src/core/dinhtoan.ts` (luật, chọn câu, lưu), `src/games/dinh-toan/` (giao diện, hình SVG, âm thanh), `src/pages/teacher-dinhtoan.tsx` (giáo viên chọn nội dung).
- Dữ liệu game nằm trong IndexedDB (khóa `math-adventure.dinhtoan.v1`), có trong tệp sao lưu (trường `dinhToan`, tùy chọn: bản sao lưu cũ không có trường này sẽ không xóa thành tích game).
- Sửa lỗi thật: nhập JSON và biểu mẫu tạo câu trước đây chỉ nhận 4 mức (thiếu “Thông hiểu”). Nay nhận đủ 5 mức. (Ghi chú ở phiên bản 0.5.0 trước đây nói đã có 5 mức là chưa chính xác.)
- Cần có câu hỏi **đã duyệt** ở cả 5 mức cho nội dung đã chọn thì mới chơi hết 5 chặng. Ngân hàng sẵn có (Bài 25) chưa có câu mức “Thông hiểu”.

### Phiên bản 0.6.0 (09/12/2026)
- Đa khối lớp, nhập JSON theo lựa chọn, thiết lập chương trình, sao lưu/khôi phục, cài đặt hệ thống (xem lịch sử).

### Phiên bản 0.5.0 (08/12/2026)
- Chọn 5/10/20 câu mỗi lượt, cơ cấu 3-1-1, 5-3-2, 10-6-4, không lặp câu, giữ đề khi tải lại.

## Lịch sử phiên bản
| Phiên bản | Ngày | Nội dung |
|---|---|---|
| 0.1.0 | 03/12/2026 | Giai đoạn 1: khung ứng dụng, mục lục Toán 4 |
| 0.2.0–0.2.1 | 03–04/12/2026 | Trò chơi Chinh phục phép tính, âm thanh hồi hộp |
| 0.3.0 | 07/12/2026 | Tích hợp 24 câu Bài 25, 5 mức độ, khu vực giáo viên |
| 0.4.0 | 07/12/2026 | Quản lý ngân hàng câu hỏi: nhập, tạo, sửa, duyệt, lọc, xuất |
| 0.5.0 | 08/12/2026 | Chọn 5/10/20 câu, tự chia cơ cấu, đề ngẫu nhiên không lặp, giữ đề khi tải lại |
| 0.6.0 | 09/12/2026 | Đa khối lớp: chương trình học riêng từng lớp/bộ sách, nhập JSON theo lựa chọn, thiết lập chương trình, sao lưu/khôi phục, cài đặt hệ thống |
| 0.6.1 | 09/12/2026 | Giai đoạn 1 online/offline: trạng thái đối chiếu mục lục, siết kiểm tra JSON, sửa đồng hồ/thoát, cảnh báo rời trang |
| 0.6.2 | 09/12/2026 | Giai đoạn 2: chuyển lưu trữ sang IndexedDB, migration có đối chiếu, không xóa dữ liệu cũ |
| 0.7.0 | 09/12/2026 | Game Chinh phục đỉnh Toán học (5 vùng đất, 15 câu), thiết lập nội dung cho game ở khu vực giáo viên, sửa lỗi nhập/tạo câu mức “Thông hiểu” |
| 0.8.0 | 10/12/2026 | Game Giải cứu vương quốc (4 vùng, 12 màn, trận trùm 5 câu), nội dung do giáo viên chọn, lưu/sao lưu/khôi phục dữ liệu game |
| 0.9.0 | 11/12/2026 | Game Thám tử Toán học (10 vụ án, 5 câu hỏi + 5 chứng cứ + 3 kết luận mỗi vụ), nội dung do giáo viên chọn, lưu/sao lưu/khôi phục dữ liệu game |

## Lỗi đã biết, chưa sửa
- Game Thám tử Toán học mới chỉ thử trên Chromium/Linux (giả lập các cỡ màn hình); chưa thử trên Windows, Android, trình duyệt khác hay điện thoại thật. Mã giao diện (.tsx) không được kiểm tra kiểu tĩnh (thiếu gói kiểu của React trong môi trường), chỉ được kiểm tra bằng build và kiểm thử trình duyệt. Hình thám tử, cảnh vụ án là hình SVG tự vẽ đơn giản. Nội dung 10 vụ án (cốt truyện, chứng cứ, kết luận) do phần mềm soạn, cần giáo viên đọc duyệt.
- Game Giải cứu vương quốc mới chỉ thử trên Chromium/Linux (giả lập điện thoại, máy tính bảng); chưa thử trên Windows, Android hay trình duyệt khác. Hình nhân vật/quái vật là hình SVG tự vẽ, đơn giản.
- Ba mảnh pha lê chỉ hiển thị trên bản đồ, màn kết quả và màn chiến thắng; chưa có hoạt cảnh riêng khi nhận từng mảnh.
- Game Đỉnh Toán học mới chỉ thử trên Chromium/Linux (giả lập điện thoại, máy tính bảng); chưa thử trên Windows, Android hay trình duyệt khác.
- Game Đỉnh Toán học: nếu thầy/cô sửa hoặc xóa câu hỏi giữa lúc học sinh đang chơi dở, lượt dở không khôi phục được và sẽ được báo rõ (không ghi kết quả).
- Bấm Quay lại của trình duyệt giữa lượt không có hộp cảnh báo (lượt được lưu, có nút Tiếp tục).
- Bộ kiểm tra dữ liệu mới chặn lỗi cấu trúc và trùng lặp; chưa bắt được lỗi nội dung toán (đáp án sai, lời giải không khớp, phương án tương đương).
- Hình minh họa lưu trong IndexedDB; dung lượng lớn hơn localStorage nhưng vẫn do trình duyệt giới hạn.
- Khu vực giáo viên chưa có mật khẩu; dữ liệu nằm trong trình duyệt của máy đang dùng, cần sao lưu định kỳ.
- Phần giao diện (TSX) chưa được kiểm tra kiểu do thiếu `@types/react`.
- Mục lục chưa được giáo viên đối chiếu; Bài 41 nên là "Nhân, chia với 10, 100, 1 000,…".
