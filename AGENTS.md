# Phạm vi sản phẩm

- Website Lớp Toán Thầy Quang Duy dạy Toán từ lớp 3 đến lớp 9. Mọi trang phải thể hiện đủ lớp 3–9.
- Trò chơi duy nhất là Đấu Trí. `public/dau-tri/` là bản đóng gói, không sửa tay.
- Lời bài học ở `src/noi-dung/`: tự biên soạn, không chép sách. Đổi bài, đổi ví dụ thì tính lại đáp số độc lập trong `tests/noi-dung.test.ts`.
- Không tự tạo số liệu (số học sinh, điểm, lời khen) để làm đẹp giao diện.
- Giữ cổng đăng nhập, mã vào lớp và Góc giáo viên khi sửa giao diện. Không ghi mã vào lớp hay mật khẩu vào Git.

## Thương hiệu Đậu
- Logo (`src/chung/logo.svg`) là chính dòng chữ "Lớp Toán Thầy Quang Duy" tạo hình bằng đậu; không ghi thêm chữ "Đậu" cạnh logo. Câu của lớp là "Trồng đậu được đậu".
- Mọi hình hạt đậu và cảnh bảng nằm ở `src/chung/hat-dau.js`; trang React và trang đăng nhập tĩnh cùng lấy từ đó. Không chép hình sang chỗ khác, không nhận chữ của người dùng vào các hàm này.
- Mỗi lớp một loại đậu, màu đặt ở `.lop-3` đến `.lop-9` trong `giao-dien.css`: `--bia` cho chữ, `--hat` cho thân hạt, `--nhat` cho nền. Đổi màu thì giữ chữ tương phản từ 4,5 trở lên.
- Đỏ chỉ dùng cho chấm bài và báo lỗi. Phép tính trên bảng phải đúng và hợp chương trình của lớp.

## Hạt đậu và Vườn đậu
- Luật tính hạt, giá đồ, danh sách quái chỉ nằm ở `src/chung/vuon.js`; trò chơi, trang lớp và máy chủ cùng dùng. Thêm quái trong Đấu Trí thì thêm ở đây và thêm ảnh `b_<mã>.webp`.
- Kho miễn phí ít lượt ghi: không gửi lên máy chủ sau mỗi trận.
- Viết "học kì, đăng kí, vật lí" như sách giáo khoa. Dấu câu phải đi liền phân số (`Toan` trong `toan.tsx`).
