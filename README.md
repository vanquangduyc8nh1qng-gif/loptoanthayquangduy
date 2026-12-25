# Lớp Toán Thầy Quang Duy

Trang học Toán lớp 3 đến lớp 9: bài học, luyện tập, đề ôn học kì, đề thầy giao và trò chơi Đấu Trí.

- Trang học sinh: https://loptoanthayquangduy.vercel.app
- Góc giáo viên: https://loptoanthayquangduy.vercel.app/giao-vien

## Có gì trong trang

| Mục | Dùng để |
| --- | --- |
| Bài học | 64 bài, mỗi lớp 9 bài (lớp 8 có 10) chia theo học kì: kiến thức cần nhớ, ví dụ mẫu, luyện tập ba mức (10 câu một lượt, số mới mỗi lần) |
| Kiểm tra | Đề thầy giao (nộp bài, máy chủ chấm) và đề ôn học kì 20 câu, 30 phút |
| Đấu Trí | Trò chạy đua trả lời câu hỏi, đua với máy hoặc với bạn ở máy khác; hạ quái được hạt đậu |
| Vườn đậu | Hạt đậu kiếm từ Đấu Trí và làm bài: cây lớn dần, đổi đồ cho bạn Đậu, sổ săn quái |
| Sổ điểm | Điểm các lượt đã làm và danh sách câu sai để làm lại, lưu trên máy của em |
| Góc giáo viên | Mã vào lớp, tài khoản học sinh, tải đề từ Word, bảng điểm từng đề |

Lời bài học tự biên soạn theo mạch kiến thức của sách Kết nối tri thức. Trang chỉ đặt đường dẫn tới sách trên giaokhoaonline.com, không chép nội dung sách.

## Chạy và kiểm tra

Cần Node.js 22 trở lên.

```sh
npm ci
npx tsc --noEmit
npm test            # nội dung bài học, chấm điểm, bộ đọc đề
npm run test:auth   # đăng nhập, mã vào lớp, nộp bài
npm run build
```

## Mã nguồn

| Đường dẫn | Chức năng |
| --- | --- |
| `src/noi-dung/` | Lời 64 bài học. Thứ tự bài phải khớp `CHU_DE` trong `public/dau-tri/cauhoi.js` |
| `src/hoc-sinh/` | Trang học sinh |
| `src/giao-vien/` | Góc giáo viên |
| `src/chung/` | Phần dùng chung: kí hiệu toán, hình vẽ, chấm điểm, đọc tệp Word, giao diện |
| `api/`, `server/` | Đăng nhập, tài khoản học sinh, đề, bài nộp |
| `middleware.js` | Cổng vào: chưa đăng nhập và nhập mã thì không tải được gì |
| `public/dau-tri/` | Trò Đấu Trí, bản đã đóng gói, không sửa tay |

`src/chung/docDe.js` và `src/chung/mayRaDe.js` được chép tự động từ Đấu Trí mỗi lần build, nên câu hỏi luyện tập và câu hỏi trong trò luôn giống nhau.

Sửa bài học thì chạy `npm test`: bài kiểm tính lại đáp số 64 ví dụ mẫu và mọi phép tính bằng số trong lời giảng. Đổi đề của ví dụ thì phải đổi cả phép tính trong `tests/noi-dung.test.ts`.

## Dữ liệu

Nằm trong Vercel Blob (private), không nằm trong Git:

- `hoc-sinh/v2/lop.json`: mã vào lớp và tài khoản học sinh (mật khẩu chỉ lưu bản băm scrypt), tối đa 600 tài khoản.
- `dau-tri/v1/de.json`: đề thầy giao, tối đa 40 đề.
- `vuon-dau/v1/lop.json`: hạt đậu của từng em. Máy của em tự đếm hạt (luật ở `src/chung/vuon.js`) rồi gửi lên chừng mỗi ngày một lần, cả lớp tối đa 40 lượt ghi một ngày; chưa gửi được thì hạt vẫn nằm trên máy.
- `bai-nop/v1/lop.json`: bài đã nộp, xóa đề thì xóa theo. Mỗi em chỉ tính lần nộp đầu, giáo viên bấm "Cho làm lại" thì em nộp lại được.

Đề kiểm tra: đáp án và lời giải nằm lại ở máy chủ, trình duyệt của học sinh chỉ nhận câu hỏi; nộp bài thì nhận điểm và biết câu nào sai. Thầy bấm "Công bố đáp án" thì các em mới xem được đáp án và chơi đề đó trong Đấu Trí, đồng thời đề không nhận bài lấy điểm nữa. Đáp án các bài luyện tập và đề ôn học kì thì vẫn ở trình duyệt, vì các bài đó không nộp cho thầy.

Kho Vercel Blob gói miễn phí giới hạn số lượt đọc và ghi mỗi tháng. Vì vậy trang dùng lại bản vừa đọc trong 30 giây và gộp các bài nộp cùng lúc vào một lượt ghi; em có thể thấy đề mới chậm tối đa nửa phút.

## Triển khai

`vercel.json` có sẵn cấu hình. Các biến đặt trên Vercel, không ghi vào Git:

| Biến | Ý nghĩa |
| --- | --- |
| `TEACHER_USERNAME` | Tên đăng nhập giáo viên |
| `TEACHER_PASSWORD_HASH` | Scrypt dạng `salt:hex`, khóa 64 byte |
| `TEACHER_SESSION_SECRET` | Khóa ký phiên, ít nhất 32 kí tự |
| `BLOB_READ_WRITE_TOKEN` | Do kho Vercel Blob cấp |

Ghi công phông chữ: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
