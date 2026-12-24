# Ngân hàng câu hỏi dùng chung

Website: https://loptoanthayquangduy.vercel.app

Khu giáo viên: https://loptoanthayquangduy.vercel.app/giao-vien#/giao-vien

## Cách sử dụng

1. Đăng nhập khu giáo viên.
2. Thêm hoặc sửa câu hỏi. Câu mới và câu sửa nội dung cần được duyệt lại.
3. Duyệt các câu muốn học sinh chơi.
4. Chờ trạng thái “Đã đồng bộ” ở đầu trang trước khi đóng trang.

Học sinh tự kiểm tra cập nhật mỗi 30 giây khi trang đang mở, khi quay lại cửa sổ hoặc khi đổi màn hình. Tải lại trang sẽ lấy ngân hàng mới trước khi bắt đầu. Lượt chơi đang dở giữ bộ câu hỏi đã chọn để kết quả không thay đổi giữa chừng.

## Dữ liệu được chia sẻ

- Toàn bộ ngân hàng câu hỏi dành cho giáo viên; học sinh chỉ được API gửi câu đã duyệt.
- Chương trình, chủ đề và bài học.
- Phạm vi nội dung giáo viên chọn cho ba game phiêu lưu.

Tiến độ, điểm, lịch sử và âm thanh vẫn thuộc từng thiết bị.

## Bản nháp và mạng

Khi mất mạng, thay đổi được giữ trong bản nháp trình duyệt; trạng thái sẽ báo chưa đồng bộ. Khi có mạng lại, hệ thống tự thử gửi. Có nút “Thử đồng bộ” để gửi lại ngay.

Nếu hai máy sửa cùng một câu từ một bản cũ, máy lưu sau nhận thông báo xung đột; bản nháp được giữ, không tự ghi đè bản đã lưu. Có thể xuất bản sao lưu để đối chiếu nội dung.

Lần đầu mở khu giáo viên ở trình duyệt cũ, các thay đổi cục bộ sẽ được đối chiếu và gửi lên kho chung nếu không xung đột. Những bản nháp chưa được lưu qua nút Lưu câu hỏi không nằm trong dữ liệu chuyển.

## Triển khai và kiểm tra

Ngân hàng nằm trong kho Vercel Blob private, độc lập với lần deploy. Máy chủ xác thực phiên giáo viên và kiểm tra dữ liệu trước mỗi lần ghi; ghi có điều kiện theo ETag để tránh ghi đè thay đổi đồng thời. Việc đổi mật khẩu cần cập nhật TEACHER_PASSWORD_HASH và đổi TEACHER_SESSION_SECRET trên Vercel rồi deploy để thu hồi phiên cũ.

Mã quản lý và dữ liệu bí mật không đặt trong thư mục dist. Các tệp .private và .teacher-build được loại khỏi source upload; phần server cần dùng được tạo trong bước build.

Kiểm tra: npm test, npm run test:auth, npx tsc --noEmit.
