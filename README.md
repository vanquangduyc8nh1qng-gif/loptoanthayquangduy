# Lớp Toán Thầy Quang Duy

Website học và luyện Toán qua trò chơi dành cho **lớp 3 đến lớp 9**, gồm tiểu học và THCS. Lớp 4 là phần nội dung được phát triển trước; các lớp còn lại cần được bổ sung chương trình và câu hỏi đã kiểm tra.

- Website: https://loptoanthayquangduy.vercel.app
- Kho mã nguồn: https://github.com/vanquangduyc8nh1qng-gif/loptoanthayquangduy
- Khu giáo viên: https://loptoanthayquangduy.vercel.app/giao-vien#/giao-vien
- Hướng dẫn bàn giao cho người phát triển tiếp: [BAN_GIAO_ADMIN.md](BAN_GIAO_ADMIN.md)
- Hướng dẫn dữ liệu dùng chung: [DONG_BO_NGAN_HANG.md](DONG_BO_NGAN_HANG.md)

## Cài đặt và kiểm tra

Cần Node.js 22 và npm. Người được cấp quyền GitHub có thể tải mã:

```sh
git clone https://github.com/vanquangduyc8nh1qng-gif/loptoanthayquangduy.git
cd loptoanthayquangduy
```

Mở thư mục dự án trong VS Code, rồi chạy:

```sh
npm ci
npx tsc --noEmit
npm test
npm run test:auth
```

Trên PowerShell, nếu máy chặn `npm.ps1`/`npx.ps1`, dùng `npm.cmd` và `npx.cmd`.

```sh
npm run build
```

Build tạo trang học sinh trong `dist/` và phần giáo viên/API đã biên dịch trong `.teacher-build/`. Chỉ mở `dist/index.html` cho phép xem bản học sinh tĩnh; đăng nhập giáo viên và ngân hàng dùng chung cần máy chủ Vercel cùng các biến môi trường.

## Kiến trúc

React + TypeScript, đóng gói bằng esbuild; chuyển trang bằng hash URL. API Vercel xác thực giáo viên bằng cookie phiên và lưu ngân hàng trong Vercel Blob private.

| Đường dẫn | Chức năng |
| --- | --- |
| `src/app/` | Khởi động, điều hướng, CSS và bố cục chung |
| `src/pages/` | Trang học sinh và các trang quản lý giáo viên |
| `src/games/` | Các trò chơi |
| `src/core/` | Luật chơi, kiểm tra dữ liệu, lưu trữ và đồng bộ |
| `src/data/` | Chương trình và câu hỏi ban đầu trong mã nguồn |
| `api/` | Đăng nhập giáo viên và API ngân hàng |
| `server/` | Xác thực và xử lý dữ liệu phía máy chủ |
| `scripts/build.mjs` | Tạo hai bản HTML và mô-đun máy chủ |
| `tests/` | Kiểm thử nghiệp vụ, đồng bộ và đăng nhập |

## Triển khai

Vercel đọc cấu hình từ `vercel.json`: cài bằng `npm ci`, build bằng `npm run build`, phục vụ `dist` cùng các API. Cấu hình các biến sau trực tiếp trên Vercel:

| Biến | Ý nghĩa |
| --- | --- |
| `TEACHER_USERNAME` | Tên đăng nhập giáo viên |
| `TEACHER_PASSWORD_HASH` | Scrypt dạng `salt:hex` với khóa 64 byte; không phải mật khẩu thô |
| `TEACHER_SESSION_SECRET` | Khóa ký phiên ngẫu nhiên, ít nhất 32 ký tự |
| `BLOB_READ_WRITE_TOKEN` | Token do kho Vercel Blob private được kết nối cấp |

Không đặt các giá trị này trong GitHub, JavaScript trình duyệt hay tệp chia sẻ công khai. Không thêm tiền tố công khai cho các biến bí mật.

Ngân hàng đang chạy nằm trong Blob `question-bank/v1/content.json`, **không nằm trong Git**. Clone kho mã không tự mang theo các câu hỏi được giáo viên thêm trên web. Khi bàn giao, cần giữ quyền truy cập đúng dự án/kho Blob hoặc xuất và chuyển dữ liệu riêng theo [hướng dẫn bàn giao](BAN_GIAO_ADMIN.md).

## Nội dung và bản quyền

Chỉ câu hỏi đã duyệt được API ngân hàng gửi cho học sinh. Các tệp nguồn vẫn chứa dữ liệu khởi tạo, bao gồm câu chờ duyệt để giáo viên kiểm tra; không xem việc có trong Git là đã duyệt toán học.

Thư viện sách giáo khoa mới ở giai đoạn kế hoạch: [KE_HOACH_TICH_HOP_SACH_GIAO_KHOA.md](KE_HOACH_TICH_HOP_SACH_GIAO_KHOA.md). Chỉ tích hợp nội dung được phép sử dụng.

Ghi công font chữ và hướng thiết kế: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Kho mã không tự cấp thêm giấy phép cho tài liệu của bên thứ ba.

## Tài khoản học sinh và mã vào lớp

Học sinh tự đăng ký tại `/dang-ky`, đăng nhập, rồi gõ đúng mã vào lớp do giáo viên đặt mới xem được bài học và chơi các trò. Mỗi tài khoản chỉ phải nhập mã một lần, đổi mã thì mọi em nhập lại. Quên mật khẩu: em bấm **Quên mật khẩu** để báo, giáo viên cấp mật khẩu mới ở Góc giáo viên → **Học sinh** (không gửi email).

- `middleware.js` chặn mọi đường dẫn trên Vercel, trừ các trang đăng nhập/đăng ký/quên mật khẩu/nhập mã, khu giáo viên, biểu tượng và ảnh của Đấu Trí. Thêm trang công khai thì sửa `matcher` ở đây.
- `server/hoc-sinh.js`: các trang của học sinh và quản lý của giáo viên. `server/hs-phien.js`: phiên (cookie ký bằng `TEACHER_SESSION_SECRET`, hạn 30 ngày, quá 30 phút thì hỏi lại kho nên khóa tài khoản hoặc đổi mã có hiệu lực chậm nhất chừng đó khi em tải trang hoặc bấm chơi).
- Dữ liệu nằm trong Blob riêng `hoc-sinh/v2/lop.json`, mật khẩu học sinh chỉ lưu bản băm scrypt. Không chép tệp này hay ghi mã vào lớp vào Git vì kho GitHub đang công khai.
- Tối đa 600 tài khoản; khi đầy thì tự bỏ các tài khoản quá một ngày chưa từng nhập đúng mã.
- Đừng đặt mã trùng mật khẩu giáo viên; trang Học sinh sẽ cảnh báo nếu trùng.

## Giao diện và điều hướng

- Thanh trên cùng, thanh dưới (điện thoại), đường dẫn "đang ở đâu" và dải chọn lớp nằm trong `src/components/nav.tsx`. Lúc đang trả lời câu hỏi, thanh dưới được ẩn để học sinh không bấm nhầm.
- Hình minh họa SVG nằm trong `src/components/art.tsx`. Màu sắc và kiểu chữ nằm ở phần cuối `src/app/styles.css`.
- Trang `#/tro-choi` liệt kê mọi trò trong `src/core/games.ts`. Thẻ chỉ ghi "Chơi ngay" khi trò thật sự đủ câu hỏi đã duyệt.

## Trò Đấu Trí

Trang tĩnh trong `public/dau-tri/`, mở tại `/dau-tri`. `scripts/build.mjs` chép `public/` vào `dist/`. Trò này có bộ câu hỏi riêng (ôn thi học kỳ 1, học kỳ 2 hoặc cả năm, lớp 3 đến 9), không dùng ngân hàng câu hỏi của trang. Trò chỉ tải đề giáo viên đã đăng từ `/api/de`, không gửi bài làm đi đâu; điểm và cài đặt lưu trong trình duyệt (khóa bắt đầu bằng `dautri`). Thư mục này là bản đã đóng gói, không sửa tay. Trò chỉ chạy khi trang được mở qua máy chủ web; mở thẳng tệp `dist/index.html` thì liên kết và ảnh bìa của Đấu Trí không hoạt động.

### Đề của giáo viên cho Đấu Trí

Góc giáo viên → **Nạp đề cho game Đấu Trí**: tải tệp Word (.docx), .txt hoặc dán đề, xem trước, chọn lớp rồi đăng. Tệp mẫu: `public/mau/de-mau.docx` (sinh bằng `scripts/tao-de-mau-word.mjs`). Cũng có thể làm ngay trong trò: bấm **Đề của thầy cô** → chọn tệp → **Đăng cho cả lớp** (hỏi tài khoản giáo viên nếu chưa đăng nhập); bấm **Dùng đề này** thì chỉ máy đó chơi. Học sinh chọn **Đề của thầy cô** trong trò, hoặc mở đường dẫn `/dau-tri?de=<mã đề>`.

- `api/de.js`: học sinh đã đăng nhập và nhập mã thì đọc được, ghi thì phải đăng nhập giáo viên. Lưu ở tệp Blob riêng `dau-tri/v1/de.json`, tối đa 40 đề, mỗi đề 200 câu. Luật kiểm nằm trong `server/de-domain.ts`.
- `src/core/dauTriDe.js` là bản chép tự động của `public/dau-tri/bode.js` mỗi lần build, để trang và trò hiểu đề giống nhau.
- `src/core/docx.ts` đọc tệp Word ngay trên trình duyệt: đánh số tự động, phân số, số mũ, căn; đáp án gạch chân hoặc tô đỏ được hiểu là đáp án đúng. Không lấy được hình vẽ.
- Đáp án của đề nằm trong dữ liệu gửi cho trò, học sinh rành kỹ thuật có thể xem được. Dùng để ôn tập, không dùng làm đề thi lấy điểm.

## Bộ câu soạn sẵn lớp 4

`public/bo-cau/toan4.json` có 876 câu cho 73 bài (mỗi bài 12 câu, đủ 5 mức độ), sinh từ `scripts/tao-bo-cau-lop4.mjs`. Đáp án đã được một bộ giải khác tính lại độc lập, nhưng giáo viên vẫn là người duyệt.

Cách dùng: Góc giáo viên → Nhập ngân hàng câu hỏi → **Nạp bộ câu lớp 4** (câu vào ở trạng thái Chờ duyệt, bấm lại không bị nhân đôi) → Quản lý ngân hàng → **Chỉ xem bộ câu soạn sẵn lớp 4 đang chờ duyệt** → xem rồi duyệt. Sau đó chọn nội dung cho Giải cứu vương quốc và Thám tử Toán học.

Muốn sửa dạng câu: sửa script, chạy `node scripts/tao-bo-cau-lop4.mjs`, tính lại đáp án độc lập, rồi `npm test`. Câu đã nạp vào ngân hàng không tự đổi theo tệp.
