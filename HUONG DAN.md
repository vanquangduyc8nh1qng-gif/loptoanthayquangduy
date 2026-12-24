> Hướng dẫn hiện hành cho bản web 0.9.2: xem [README.md](README.md), [BAN_GIAO_ADMIN.md](BAN_GIAO_ADMIN.md) và [DONG_BO_NGAN_HANG.md](DONG_BO_NGAN_HANG.md). Phần dưới là hướng dẫn lịch sử của bản tĩnh; mô tả chỉ lưu trong trình duyệt và thiếu kiểm tra kiểu không còn phản ánh đầy đủ bản Vercel hiện nay.

# Math Adventure – phiên bản 0.9.1

## Xem thử (không cần cài gì)
1. Giải nén tệp zip.
2. Mở thư mục `math-adventure`, rồi mở thư mục `dist`.
3. Nhấp đúp vào `index.html`. Trang sẽ mở bằng trình duyệt.

## Mở mã nguồn trong VS Code
Chọn File > Open Folder, rồi chọn thư mục `math-adventure`.
Chỉ xem thì chưa cần làm gì thêm.

## Chạy kiểm thử và đóng gói lại (khi đã cài Node.js bản LTS)
Trong VS Code chọn Terminal > New Terminal, gõ lần lượt:

    npm install
    npm test
    npm run build

## Chạy thử cần kiểm tra
- Trang chủ > Khu vực giáo viên > Bài 25: xem 30 câu, bấm “Chạy thử tất cả 30 câu”.
- Bắt đầu phiêu lưu > Lớp 4 > Học kỳ 1 > Chủ đề 5 > Bài 25 > chọn một trò chơi.
- Nút Quay lại hoạt động ở mọi trang.
- Đối chiếu tên chủ đề và tên bài với sách.

## Câu hỏi
- `src/data/questions/toan4-mau.json`: 6 câu cũ của Bài 25, đang ở trạng thái Approved (giữ nguyên).
- `src/data/questions/toan4-b25-24cau.json`: 24 câu Bài 25 của giáo viên, giữ nguyên bản gốc, trạng thái Reviewed.
  Phần mềm tự chuyển sang cấu trúc nội bộ khi chạy (`src/core/bank.ts`), không sửa nội dung.
- Chỉ câu Approved vào lượt chơi của học sinh. Câu Reviewed xem và chạy thử tại Trang chủ > Khu vực giáo viên.
- Mức độ hỗ trợ: Nhận biết, Cơ bản, Thông hiểu, Vận dụng, Vận dụng cao.

## Khác với kế hoạch ban đầu
Do máy làm việc không tải được thư viện, bản này đóng gói bằng esbuild thay cho Vite,
dùng CSS thường thay cho Tailwind, tự viết phần chuyển trang thay cho React Router,
và kiểm thử bằng công cụ có sẵn của Node thay cho Vitest.
Thiếu bộ khai báo kiểu của React nên phần giao diện chưa được kiểm tra kiểu.

## Hướng dẫn sử dụng Khu vực giáo viên (v0.4.0)
Mở tệp HTML bằng Chrome > Trang chủ > Khu vực giáo viên.

Nhập một bộ đề:
1. Chọn "Nhập ngân hàng đề".
2. Bấm "Chọn tệp JSON" hoặc dán nội dung JSON vào ô lớn. Có nút "Tải tệp mẫu" để xem dạng chuẩn.
3. Bấm "Kiểm tra dữ liệu" (xem lỗi) hoặc "Xem trước" (xem các câu sẽ nhập).
4. Bấm "Nhập vào ngân hàng", đọc bảng kiểm tra, rồi bấm "Xác nhận nhập ngân hàng". Mọi câu vào ở trạng thái Chờ duyệt.

Tạo câu hỏi: "Tạo câu hỏi mới", điền biểu mẫu, bấm "Lưu câu hỏi". Sau khi lưu, bài học và mức độ được giữ lại để nhập tiếp.

Kiểm tra và duyệt:
1. "Quản lý ngân hàng câu hỏi": lọc theo bài, mức độ, trạng thái hoặc tìm theo chữ.
2. Bấm "Xem chi tiết" hoặc "Chạy thử" để xem câu như học sinh (không đổi trạng thái).
3. Bấm "Duyệt" rồi xác nhận. Muốn duyệt nhiều câu: tích chọn (hoặc "Chọn tất cả câu chờ duyệt"), bấm "Duyệt các câu đã chọn", xác nhận.
4. Chỉ câu "Đã duyệt" xuất hiện trong trò chơi của học sinh. "Thu hồi duyệt" hoặc "Từ chối" sẽ đưa câu ra khỏi lượt chơi mới.
5. Sửa nội dung hoặc đáp án của câu đã duyệt thì câu về Chờ duyệt để duyệt lại.

Sao lưu: mở mục "Xuất ngân hàng ra tệp JSON", chọn phạm vi, bấm "Tải tệp JSON". Nên làm sau mỗi lần nhập nhiều câu.

Lưu ý quan trọng: dữ liệu giáo viên nhập được lưu trong trình duyệt Chrome của máy đang dùng, theo vị trí tệp HTML.
Đổi trình duyệt, đổi máy, hoặc xóa dữ liệu duyệt web sẽ làm mất; vì vậy hãy xuất tệp sao lưu.

## Chọn số câu cho mỗi lượt chơi (v0.5.0)
Dùng cho cả giáo viên tổ chức trên lớp và học sinh tự chơi ở nhà.
1. Chọn bài > Chinh phục phép tính.
2. Chọn 5, 10 hoặc 20 câu. Phần mềm tự chia đề: 5 câu = 3 cơ bản + 1 trung bình + 1 khó; 10 câu = 5 + 3 + 2; 20 câu = 10 + 6 + 4.
   (Cơ bản = Nhận biết + Cơ bản; Trung bình = Thông hiểu + Vận dụng; Khó = Vận dụng cao.)
3. Bấm "Bắt đầu chơi". Đề chọn ngẫu nhiên từ các câu đã duyệt, không lặp câu trong lượt.
4. Chơi hết số câu đã chọn, phần mềm tự kết thúc và hiện số câu đúng, số câu sai, điểm.
5. Tổ chức nhiều đội trên cùng máy: bấm "Chơi lại" cho đội kế tiếp. Các lượt trong cùng buổi (cùng thẻ trình duyệt) không trùng câu khi ngân hàng còn đủ. Bấm "Bắt đầu buổi mới" để tính lại từ đầu.
6. Nếu ngân hàng thiếu câu ở một nhóm, phần mềm báo nhóm thiếu, số có và số cần, và không cho bắt đầu. Khi đó giáo viên cần nhập thêm và duyệt thêm câu hỏi.
7. Nếu lỡ tải lại trang giữa lượt, quay lại màn chọn sẽ có nút "Tiếp tục lượt chơi" (giữ nguyên bộ câu hỏi, đang tạm dừng) hoặc "Bỏ lượt này".
Thời gian mỗi câu cố định 60 giây; không còn mục chọn thời gian.

## Thiết lập nhiều khối lớp và nhập câu hỏi (v0.6.0)
**Bước 1. Thiết lập chương trình học** (Khu vực giáo viên > Thiết lập chương trình học)
1. Ở mục "Thêm bộ sách", chọn khối lớp, gõ tên bộ sách, bấm "Thêm bộ sách".
2. Bấm "Mở và chỉnh sửa", thêm chủ đề (chọn học kỳ), mở chủ đề, thêm bài học. Có thể ghi nội dung kiến thức của từng bài.
3. Hoặc dùng "Nhập mục lục từ JSON" nếu đã có sẵn mục lục. Bấm "Kiểm tra mục lục" rồi "Xác nhận nhập mục lục".
4. "Ẩn / ngừng sử dụng" giúp học sinh không thấy chương trình đó nhưng không mất câu hỏi. Bài/bộ sách đã có câu hỏi thì không xóa được và không đổi mã được.
5. Phần mềm không tự điền mục lục sách giáo khoa. Tích "Đã đối chiếu mục lục với sách giáo khoa" khi thầy/cô đã kiểm tra.

**Bước 2. Nhập câu hỏi** (Nhập ngân hàng câu hỏi)
1. Chọn lần lượt Khối lớp, Bộ sách, Học kỳ, Chủ đề, Bài học, rồi chọn "Dán nội dung JSON" hoặc "Tải tệp JSON".
2. Bấm "Kiểm tra dữ liệu" hoặc "Xem trước". Phần mềm báo số câu hợp lệ, lỗi, trùng mã, trùng nội dung và lỗi từng câu.
3. Nếu tệp ghi khối lớp, bộ sách, học kỳ, chủ đề hoặc bài khác với lựa chọn, phần mềm báo lỗi và không nhập, không tự chuyển sang bài khác.
4. Bấm "Xác nhận nhập ngân hàng". Lần nhập là nguyên khối: có lỗi hệ thống thì không nhập gì. Mọi câu nhập vào đều là "Chờ duyệt"; chỉ thầy/cô duyệt mới đưa được vào trò chơi.
Phần mềm không kiểm tra đáp án toán đúng hay sai; thầy/cô cần đọc kỹ trước khi duyệt.

**Sao lưu và khôi phục** (Sao lưu và khôi phục)
- "Tải tệp sao lưu toàn bộ" gồm chương trình, câu hỏi, lịch sử. Nên làm sau mỗi lần nhập nhiều câu và cất ra USB.
- Khôi phục: chọn tệp, xem bảng so sánh "Hiện tại" và "Trong tệp sao lưu", tích xác nhận rồi bấm "Khôi phục dữ liệu". Tệp hỏng sẽ bị từ chối. Nên tải bản sao lưu hiện tại trước.
- Dữ liệu nằm trong trình duyệt của máy đang dùng. Đổi máy hoặc đổi tệp HTML sang thư mục khác cần khôi phục từ tệp sao lưu.

## Cấu trúc hệ thống (v0.6.0)
- `src/data/curriculum/`: mục lục có sẵn (Toán 4). `src/data/questions/`: câu hỏi có sẵn. Hai phần này tách riêng nhau.
- `src/core/programs.ts`: quy tắc chương trình học (lớp, bộ sách, học kỳ, chủ đề, bài). `validate.ts`: kiểm tra câu hỏi. `bankStore.ts`: nhập, duyệt, sửa, xuất. `appData.ts`: lịch sử, cài đặt, sao lưu/khôi phục. `config.ts`: số câu, thời gian, điểm. `games.ts`: danh sách trò chơi (trò chơi không phụ thuộc lớp nào).
- Bốn kho lưu riêng trong trình duyệt: ngân hàng câu hỏi, chương trình học, lịch sử luyện tập, cài đặt.
- `src/pages/`: màn hình học sinh (`pages.tsx`) và giáo viên (`teacher*.tsx`). `src/games/`: trò chơi.
- Thêm khối lớp/bộ sách mới: làm trong giao diện, không cần sửa mã. Thêm trò chơi mới: thêm vào `games.ts` và `src/games/`, nhận danh sách câu hỏi của bài đã chọn.

## Nơi lưu dữ liệu (v0.6.2)
- Từ v0.6.2 dữ liệu lưu trong IndexedDB của trình duyệt (bền hơn và rộng hơn nơi lưu cũ). Lần đầu mở bản mới, phần mềm tự chuyển dữ liệu từ bản cũ, đối chiếu từng câu hỏi rồi mới báo thành công. Dữ liệu cũ không bị xóa.
- Xem kết quả ở: Khu vực giáo viên > Cài đặt hệ thống > mục "Nơi lưu trữ".
- Nếu thấy thông báo đỏ về chuyển dữ liệu hoặc "chưa được lưu an toàn": đừng đóng trang, vào "Sao lưu và khôi phục" tải bản sao lưu, rồi báo lại cho em.
- Vẫn nên sao lưu định kỳ. Dữ liệu gắn với trình duyệt và máy đang dùng.


## Game Chinh phục đỉnh Toán học (v0.7.0)
**Thầy/cô chuẩn bị (làm một lần):**
1. Vào Khu vực giáo viên → thẻ “Game Chinh phục đỉnh Toán học”.
2. Chọn lớp và bộ sách (bắt buộc); chọn thêm học kỳ, chủ đề, bài nếu muốn thu hẹp. Bảng bên dưới cho biết mỗi chặng đã có bao nhiêu câu **đã duyệt** (cần 3 câu/chặng).
3. Bấm “Lưu nội dung cho game”. Học sinh chỉ chơi được nội dung này.
4. Nếu chặng nào thiếu câu: nhập thêm câu hỏi (nhớ ghi đúng mức độ) rồi duyệt. Mức độ theo chặng: 1 Nhận biết, 2 Cơ bản, 3 Thông hiểu, 4 Vận dụng, 5 Vận dụng cao.

**Học sinh chơi:** vào một bài → chọn “Chinh phục đỉnh Toán học” → Bắt đầu hành trình → chọn vùng đất đang mở. Mỗi chặng 3 câu, 60 giây/câu; đúng được 10 điểm; đúng ít nhất 2/3 câu thì qua chặng (2 câu: 2 sao, 3 câu: 3 sao). Chơi lại không giới hạn, chỉ lưu kết quả tốt nhất.
Nếu thoát giữa chừng hoặc tải lại trang, lượt chơi dở được giữ để tiếp tục hoặc bỏ; lượt dở không tính kết quả.


## Game Giải cứu vương quốc (v0.8.0)
**Thầy/cô chuẩn bị (làm một lần):**
1. Vào Khu vực giáo viên → thẻ “Game Giải cứu vương quốc”.
2. Chọn lớp và bộ sách (bắt buộc); chọn thêm học kỳ, chủ đề, bài nếu muốn thu hẹp. Bảng bên dưới cho biết mỗi vùng và trận trùm đã có bao nhiêu câu **đã duyệt**.
3. Bấm “Lưu nội dung cho game”. Học sinh chỉ chơi được nội dung này.
4. Số câu đã duyệt cần có (đúng nội dung đã chọn): vùng 1 cần 3 câu mức Nhận biết; vùng 2 cần 3 câu Cơ bản; vùng 3 cần 3 câu gộp Thông hiểu + Vận dụng; vùng 4 cần 3 câu gộp Vận dụng + Vận dụng cao; trận trùm cần 5 câu gộp Vận dụng + Vận dụng cao. Nên có nhiều hơn để mỗi lượt chơi có câu khác nhau.

**Học sinh chơi:** vào một bài → chọn “Giải cứu vương quốc” → Bắt đầu hành trình. Mỗi màn có 3 thử thách (chiến đấu, vượt chướng ngại, giải cứu), mỗi câu 45 giây, có 3 trái tim. Trả lời sai hoặc hết giờ mất 1 tim; còn ít nhất 1 tim sau 3 câu là hoàn thành màn (3 câu đúng được 3 sao, 2 câu đúng 2 sao, 1 câu đúng 1 sao). Xong cả 3 màn của một vùng thì nhận một mảnh pha lê (vùng 1 đến 3) và mở vùng kế tiếp. Xong 12 màn thì mở trận trùm cuối: đúng thì trùm mất 1 máu (5 máu), sai thì mất 1 tim. Thua màn hay thua trùm chỉ phải chơi lại đúng màn đó, không mất gì đã có.
Nếu thoát giữa chừng hoặc tải lại trang, lượt chơi dở được giữ để tiếp tục hoặc bỏ; lượt dở không tính kết quả.


## Game Thám tử Toán học (v0.9.0)
**Thầy/cô chuẩn bị (làm một lần):**
1. Vào Khu vực giáo viên → thẻ “Game Thám tử Toán học”.
2. Chọn lớp và bộ sách (bắt buộc), chọn thêm học kỳ, chủ đề, bài nếu muốn thu hẹp. Bảng bên dưới cho biết từng vụ án đã đủ câu hỏi đã duyệt chưa và vị trí nào còn thiếu.
3. Bấm “Lưu nội dung cho game”.
4. Mỗi vụ án cần 5 câu **đã duyệt, khác nhau**, ở các mức độ: vụ 1–3 (dễ) từ Nhận biết đến Vận dụng; vụ 4–7 (chuẩn) từ Nhận biết/Cơ bản đến Vận dụng; vụ 8–10 (khó) từ Cơ bản/Thông hiểu đến Vận dụng cao. Để chơi trọn 10 vụ nên có ít nhất vài câu mỗi mức độ (Nhận biết, Cơ bản, Thông hiểu, Vận dụng, Vận dụng cao) trong nội dung đã chọn; càng nhiều câu thì lượt chơi lại càng có câu mới.
5. Phần mềm không tự tạo câu hỏi; câu hỏi nhập và duyệt như thường lệ.

**Học sinh chơi:** vào một bài → chọn “Thám tử Toán học” → Bắt đầu → chọn vụ án đã mở → “Bắt đầu điều tra”. Mỗi vụ có 5 câu hỏi, không giới hạn thời gian, không mất tim. Chọn đáp án là khóa ngay (không đổi được). Đúng hay sai đều nhận một chứng cứ sau khi xem phần giải thích. Đủ 5 chứng cứ thì chọn 1 trong 3 kết luận; chọn sai vẫn chọn lại được cho đến khi đúng, nhưng sao chỉ tính theo kết luận lần đầu.
Sao: kết luận lần đầu đúng thì 5 câu đúng = 3 sao, 3–4 câu = 2 sao, 1–2 câu = 1 sao, 0 câu = 0 sao; kết luận lần đầu sai thì 0 sao. Chỉ cần phá xong vụ trước (không cần sao) là mở vụ sau. Chơi lại không làm mất thành tích tốt nhất. Có 5 huy hiệu trong mục “Huy hiệu”.
Nếu thoát giữa chừng hoặc tải lại trang, lượt đang dở được giữ để tiếp tục; lượt dở không tính kết quả.

## Âm thanh (v0.9.1)
- Bốn game có nhạc nền riêng (không lời, tự sáng tác, không cần Internet). Nút "Tắt âm thanh/Bật âm thanh" vẫn ở chỗ cũ trong từng game và dùng chung một trạng thái.
- Trình duyệt chỉ cho phát tiếng sau lần bấm/chạm đầu tiên; trước đó game vẫn chơi bình thường.
- Nghe thử riêng: mở tệp "Nghe thu am thanh v0.9.1.html" (chạy ngay, không cần cài gì), hoặc nghe các tệp .wav trong gói "Mau am thanh v0.9.1".
