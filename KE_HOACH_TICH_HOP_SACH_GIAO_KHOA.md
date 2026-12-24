# Kế hoạch tích hợp thư viện sách cho Lớp Toán Thầy Quang Duy

## Mục tiêu đề xuất

Phạm vi toàn bộ sản phẩm là Toán lớp 3–9 (tiểu học và THCS), theo xác nhận của người dùng. Thư viện và bộ lọc cần thiết kế cho đủ bảy khối lớp ngay từ đầu. Toán 4 Kết nối tri thức là bộ nội dung đã khảo sát trước để thử luồng đọc sách; không đại diện cho phạm vi của toàn website.

Học sinh đi theo một luồng: Chọn lớp → Chọn bài học → Đọc sách → Luyện tập → Chơi game. Giáo viên quản lý sách, liên kết bài và câu hỏi trong khu vực đã có đăng nhập.

Tài liệu này là kế hoạch khảo sát, chưa thay đổi ứng dụng hoặc deploy tính năng thư viện.

## Kết quả khảo sát

- Trang chủ phân loại sách theo lớp, môn và bộ sách: https://giaokhoaonline.com/
- Đã đọc trang hai tập Toán 4, thấy mục lục, số trang và liên kết PDF:
  - https://giaokhoaonline.com/toan-lop-4-tap-1-ket-noi-tri-thuc/
  - https://giaokhoaonline.com/toan-lop-4-tap-2-ket-noi-tri-thuc/
- Đối chiếu được 73 số bài với 73 bài của chương trình đang dùng trong project. Có sáu khác biệt tên/cách diễn đạt và một khác biệt mã ký tự HTML; cần đối chiếu lại với sách trước khi đổi tên trong ứng dụng. Ghép theo lớp + bộ sách + số bài, không chỉ theo chuỗi tên.
- Ví dụ liên kết: g4-b01 → tập 1/trang SGK 6; g4-b25 → tập 1/trang SGK 86; g4-b38 → tập 2/trang SGK 4; g4-b73 → tập 2/trang SGK 116.
- HTML hiện dùng Real3D FlipBook. Chưa thấy tài liệu API tích hợp trong các trang đã kiểm tra.
- Hai PDF trả HTTP 200 khi HEAD và HTTP 206 khi yêu cầu một byte; kích thước lần lượt 20.701.417 và 18.876.972 byte. Chưa tải toàn bộ để đối chiếu số trang thực tế.
- HTML/PDF được kiểm tra chưa có X-Frame-Options hoặc CSP cấm nhúng; điều này chưa chứng minh toàn bộ trình đọc sẽ chạy đúng trong iframe.
- Yêu cầu PDF kèm Origin của website lớp toán không nhận Access-Control-Allow-Origin. Trình đọc PDF.js khác nguồn chưa thể mặc định tải trực tiếp được.
- Trang nguồn có lời giới thiệu sách nhằm hỗ trợ tự học và dẫn người dùng tới nguồn chính thức. Chưa thấy giấy phép cho phép đăng lại trọn sách trong phần đã khảo sát. Cần làm rõ quyền sử dụng trước khi sao chép PDF về hạ tầng của lớp hoặc đưa nguyên nội dung vào ngân hàng.

## So sánh phương án

| Phương án | Trải nghiệm | Điều kiện | Đề xuất |
|---|---|---|---|
| Thư viện riêng, nút mở trang sách nguồn | Mở tab sách, tab game vẫn giữ | Link hoạt động, ghi rõ nguồn | Làm bản đầu |
| Nhúng nguyên trang nguồn | Có thể đọc trong web lớp | Phải kiểm tra iframe, điện thoại, cookie và nội dung thừa | Chỉ dùng nếu thử nghiệm thực tế phù hợp |
| Trình đọc riêng trong web | Mục lục, phóng to, nhớ trang, học và chơi liền mạch | Nguồn sách được phép dùng và cách tải PDF tương thích | Mục tiêu bản tiếp theo |

## Các giai đoạn

### 1. Thư viện Toán lớp 3–9

- Thêm mục Sách giáo khoa trên trang chủ.
- Hiển thị khối lớp 3, 4, 5, 6, 7, 8, 9; lọc theo lớp/bộ sách, thể hiện tên sách và nguồn. Chỉ đánh dấu có sách với các đầu sách đã được kiểm tra; khối còn thiếu ghi đang bổ sung.
- Hai tập Toán 4 là dữ liệu kiểm chứng luồng đầu tiên; tiếp tục khảo sát và bổ sung đầu sách cho các khối lớp còn lại.
- Nút mở trang sách nguồn; luôn có đường quay lại bài học.
- Đồng bộ danh mục sách bằng kho dùng chung đang có; chỉ giáo viên được chỉnh sửa.
- Thêm chế độ ẩn sách hoặc đánh dấu liên kết đang lỗi.

Kết quả: học sinh trên mọi máy truy cập cùng một thư viện, giáo viên đổi link tại một nơi.

### 2. Gắn sách với 73 bài trong game

- Lưu ánh xạ lessonId, bookId, volume, printedPage và viewerPage khi đã xác nhận.
- Chèn nút Đọc sách và Luyện tập ở trang bài học.
- Khi mở trang nguồn chỉ hiển thị trang SGK cần đọc; không hứa nhảy trang nếu trình đọc nguồn không hỗ trợ deep link đã kiểm chứng.
- Khi có trình đọc riêng, dùng viewerPage để mở đúng trang; không mặc định trang PDF bằng trang in.
- Giữ nguyên trạng thái và lượt chơi dở khi học sinh quay lại.

Kết quả: mỗi bài có tài liệu tương ứng, không phải tìm sách lại từ đầu.

### 3. Trình đọc tích hợp

- Chốt nguồn PDF được phép sử dụng, từ nhà xuất bản/chủ sở hữu hoặc tệp giáo viên có quyền sử dụng.
- Kiểm tra CORS và khả năng đọc từng đoạn. Nếu cần lưu tệp được phép sử dụng trên kho riêng, đặt tại Blob; không nhét PDF vào file HTML game.
- Dùng thư viện đọc PDF đã có sẵn, tải khi người dùng mở sách.
- Desktop: mục lục bên trái, trang sách ở giữa, nút luyện tập bên cạnh. Điện thoại: một trang sách, nút chuyển trang/phóng to đủ lớn.
- Lưu trang đọc gần nhất trên thiết bị. Nếu muốn đồng bộ dấu trang theo từng học sinh thì cần thêm danh tính/tài khoản học sinh, vì hiện chưa có hệ thống đó.
- Có nút mở nguồn bên ngoài khi trình đọc không tải được.

Kết quả: đọc sách và học trong cùng giao diện, không tải cả hai tập khi mở trang chủ.

### 4. Học liệu của thầy

- Cho giáo viên gắn tóm tắt kiến thức tự biên soạn, ghi chú và câu hỏi tương ứng từng bài.
- Câu hỏi mới vẫn qua quy trình chờ duyệt → đã duyệt hiện có.
- Có thể thêm cơ chế ghi nhận thời gian đọc đang hoạt động và phần thưởng. Không coi thời gian mở tab đơn thuần là đã học xong.
- Sau khi ổn định Toán 4, mở rộng lớp/bộ sách theo danh mục thầy chọn.

## Tác động tới mã nguồn

- Mở rộng mô hình dữ liệu sách và tham chiếu từ bài học; có giá trị mặc định để ngân hàng cũ vẫn đọc được.
- Thêm tuyến trang thư viện/trình đọc và các nút tại trang bài học.
- Mở rộng cloudModel, cloudSync và API bank để đồng bộ danh mục/liên kết, kiểm tra URL và xung đột chỉnh sửa. Không cho API học sinh chỉnh sách hoặc xem học liệu chưa xuất bản.
- Giao diện quản lý sách nằm trong bản giáo viên được máy chủ bảo vệ.
- Kiểm soát các URL được nhúng; không dựng một proxy mở có thể tải URL tùy ý.
- Giữ thiết kế và font của Lớp Toán Thầy Quang Duy cho giao diện mới; ghi nguồn rõ cho sách bên ngoài.

## Tiêu chí nghiệm thu

- Danh mục sách giáo viên chỉnh sửa được và máy học sinh mới nhìn thấy.
- Đối chiếu đủ 73 bài; kiểm tra riêng điểm chuyển tập và chênh lệch số trang PDF/trang in.
- Thử link hỏng, mất mạng và nguồn chặn nhúng; học sinh vẫn quay lại bài/game được.
- Học sinh không có quyền sửa danh mục; phiên hết hạn không được ghi dữ liệu.
- Kiểm tra trình đọc trên máy tính và điện thoại thực tế trước khi công bố khả năng đọc ngay trong web.
- Trang chủ không tải trước gần 40 MB sách.
- Kiểm tra game, đồng bộ câu hỏi và đăng nhập không bị ảnh hưởng; deploy bản thử trước khi đưa lên link chính.

## Phạm vi nên làm đầu tiên

Giai đoạn 1 và 2: khung thư viện đủ lớp 3–9, quản lý trong khu giáo viên và đồng bộ cho học sinh. Dùng hai tập Toán 4 Kết nối tri thức cùng 73 bài đã khảo sát để kiểm chứng cách liên kết; sau đó điền danh mục và ánh xạ các lớp 3, 5, 6, 7, 8, 9. Giai đoạn 3 triển khai khi đã chốt nguồn sách và quyền sử dụng phù hợp.
