# Bàn giao quản trị và phát triển

## Phạm vi

Website Lớp Toán Thầy Quang Duy phục vụ **lớp 3–9**. Giữ đăng nhập máy chủ, ngân hàng câu hỏi dùng chung và trạng thái duyệt câu hỏi khi sửa giao diện hoặc bổ sung chức năng. Đọc `AGENTS.md` trước khi dùng trợ lý lập trình.

## Ba quyền riêng biệt

1. **GitHub:** quyền sửa mã nguồn. Chủ kho mời đúng tài khoản tại Settings → Collaborators → Add people. Kho công khai cho phép mọi người xem/tải mã, nhưng chỉ người được cấp quyền mới được đẩy thay đổi vào kho gốc. Thông tin tài khoản người nhận cần được chủ dự án xác nhận; công khai kho không thay thế bước mời.
2. **Vercel:** quyền triển khai, tên miền, cấu hình môi trường và kho Blob. Chủ dự án cấp quyền Vercel phù hợp hoặc thực hiện quy trình chuyển dự án được Vercel hỗ trợ. Giữ nguyên dự án hiện tại nếu chưa chủ động chuyển hạ tầng. Không tạo kho Blob trống rồi trỏ website đang chạy vào đó.
3. **Khu giáo viên:** quyền sửa chương trình, câu hỏi, duyệt câu và chọn phạm vi trò chơi. Hiện dùng một tài khoản giáo viên dùng chung, chưa có hệ thống nhiều tài khoản/phân vai. Chủ dự án gửi thông tin đăng nhập riêng, không ghi vào repo hoặc issue.

GitHub không tự cấp quyền Vercel hay quyền đăng nhập khu giáo viên. Push GitHub chỉ tự triển khai nếu đã kết nối Git của kho này với dự án Vercel.

## Trước khi chỉnh sửa

- Clone kho, chạy `npm ci`, `npx tsc --noEmit`, `npm test`, `npm run test:auth`.
- Giáo viên chờ trạng thái “Đã đồng bộ”, rồi xuất bản sao lưu toàn bộ từ khu giáo viên. Giữ tệp này ở nơi riêng tư ngoài Git.
- Chủ dự án giữ quyền và bản sao dữ liệu Blob hiện tại. Thay đổi trên web sau lần clone vẫn nằm trong kho dùng chung, không tự ghi ngược vào `src/data/`.
- Tạo nhánh cho từng thay đổi. Xem `PROJECT_STATUS.md` như lịch sử phát triển; các mục cũ về bản tĩnh/offline không mô tả đầy đủ hệ thống hiện tại. `README.md` và `DONG_BO_NGAN_HANG.md` mô tả cách vận hành hiện nay.

## Luồng phát triển đề xuất

```sh
git switch -c feat/ten-thay-doi
npm ci
# Chỉnh sửa mã nguồn
npx tsc --noEmit
npm test
npm run test:auth
git add <cac-tep-da-kiem-tra>
git commit -m "Mo ta thay doi"
git push -u origin feat/ten-thay-doi
```

Tạo pull request để chủ dự án xem và hợp nhất. Nếu đã kết nối Vercel Git, kiểm tra bản Preview trước khi đưa lên Production. Preview muốn kiểm tra đăng nhập/đồng bộ cần cấu hình môi trường tương ứng; dùng **kho Blob kiểm thử riêng** để tránh thử nghiệm làm thay đổi câu hỏi thật.

Nếu chưa kết nối Git, người có quyền Vercel có thể triển khai từ thư mục dự án:

```sh
npx vercel login
npx vercel link
npx vercel deploy
# Sau khi kiểm tra bản Preview và chọn đúng dự án:
npx vercel deploy --prod
```

Khi `vercel link`, chọn dự án hiện có `loptoanthayduy` trong scope đang sở hữu website. Thư mục `.vercel/` không được đưa vào Git; máy mới cần liên kết lại. Tên dự án Vercel có thể khác tên miền công khai `loptoanthayquangduy.vercel.app`.

## Đổi thông tin đăng nhập

Đổi `TEACHER_USERNAME` nếu cần. Tạo `TEACHER_PASSWORD_HASH` bằng scrypt với salt ngẫu nhiên và đầu ra 64 byte, theo logic `api/teacher.js`; đặt qua Vercel Environment Variables. Đồng thời tạo mới `TEACHER_SESSION_SECRET` để vô hiệu phiên cũ, sau đó deploy lại. Không đưa mật khẩu hoặc giá trị hash/secret thật vào Git.

Giữ `Referrer-Policy: same-origin` tại API giáo viên: đây là phần đã sửa để form đăng nhập gửi Origin hợp lệ. Giữ kiểm tra Origin, cookie HttpOnly/Secure/SameSite và kiểm tra phiên phía máy chủ.

## Checklist nghiệm thu

- Trang chủ hiển thị lớp 3–9, trạng thái từng lớp đúng dữ liệu thực tế.
- Học sinh chơi được với câu đã duyệt; câu nháp không được API ngân hàng trả về cho học sinh.
- Đăng nhập/đăng xuất giáo viên hoạt động trên tên miền chính; truy cập API sửa câu khi chưa đăng nhập bị từ chối.
- Thử thêm/sửa một câu kiểm thử trong môi trường kiểm thử, duyệt và đối chiếu ở trình duyệt khác; dọn dữ liệu kiểm thử sau đó.
- Ngân hàng thật vẫn còn sau deploy; điểm/lịch sử học sinh thuộc từng thiết bị như trước.
- Chuyển mật khẩu/khóa qua kênh riêng và xác nhận người nhận có đủ quyền GitHub, Vercel và dữ liệu. Không gửi khóa trong issue hoặc pull request.
