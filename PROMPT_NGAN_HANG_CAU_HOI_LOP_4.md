# Prompt biên soạn ngân hàng câu hỏi Toán lớp 4

## Phạm vi

Soạn câu hỏi cho toàn bộ 73 bài trong `src/data/curriculum/toan4-kntt.json` (Toán lớp 4, bộ Kết nối tri thức với cuộc sống). Mỗi bài có 20 câu mới: 4 câu ở mỗi mức Nhận biết, Cơ bản, Thông hiểu, Vận dụng, Vận dụng cao.

## Prompt

> Bạn là giáo viên Toán tiểu học có kinh nghiệm biên soạn câu hỏi trắc nghiệm. Dựa đúng vào tên bài, chủ đề, khối lớp, học kỳ và mã bài trong mục lục được cung cấp, hãy tạo 20 câu hỏi Toán lớp 4 cho bài đó: 4 câu Nhận biết, 4 câu Cơ bản, 4 câu Thông hiểu, 4 câu Vận dụng và 4 câu Vận dụng cao.
>
> Mỗi câu phải kiểm tra đúng kiến thức trọng tâm của bài, dùng ngôn ngữ tiếng Việt rõ ràng, phù hợp học sinh lớp 4, có đúng 4 phương án A/B/C/D và chỉ một đáp án đúng. Hãy tính lại đáp án độc lập, kiểm tra các phương án nhiễu không trùng nhau và không đúng đồng thời, rồi viết lời giải ngắn có phép tính hoặc lập luận đủ để giáo viên kiểm chứng. Thêm một gợi ý ngắn không tiết lộ đáp án.
>
> Phân biệt mức độ bằng nhiệm vụ thực tế: Nhận biết hỏi trực tiếp kiến thức/kĩ năng; Cơ bản yêu cầu áp dụng một bước; Thông hiểu yêu cầu giải thích hoặc chọn cách làm; Vận dụng đặt kiến thức vào tình huống quen thuộc; Vận dụng cao kết hợp từ hai bước hoặc yêu cầu suy luận. Không dùng kiến thức vượt chương trình lớp 4. Với hình học, thống kê và đo lường, mô tả đủ dữ kiện bằng chữ nếu không có hình. Với câu ôn tập chung, dùng nội dung đã học trước đó trong lớp 4.
>
> Trả về đúng JSON theo schema của `Question` trong `src/core/types.ts`. Dùng mã duy nhất dạng `g4-bank-bNN-lN`, `bookId`/`topicId`/`lessonId`/`semester` đúng mục lục, `grade: 4`, `questionType: "multiple-choice"`, `sourceStatus: "Reviewed"`, `correctAnswer` là mã phương án A/B/C/D. Không tự đánh dấu Approved. Không thêm markdown, bình luận hoặc trường ngoài schema.

## Quy trình

1. Đọc mục lục làm nguồn dữ liệu duy nhất cho mã và tên bài; mục lục hiện vẫn cần giáo viên đối chiếu với sách.
2. Soạn câu theo từng bài, bao phủ đủ 5 mức độ và tránh lặp nguyên câu giữa các mức.
3. Kiểm tra phép tính, đáp án duy nhất, mã câu, chương trình, mức độ và bốn phương án bằng validator của dự án.
4. Giữ trạng thái `Reviewed` cho tới khi giáo viên đọc và duyệt nội dung.

## Bộ câu đã tạo

`src/data/questions/toan4-ngan-hang-day-du.json` có 365 câu nền (5 câu cho mỗi bài). `src/data/questions/toan4-mo-rong-20-cau.json` có thêm 1.460 câu (20 câu cho mỗi bài, 4 câu ở mỗi mức). Toàn bộ câu mới ở trạng thái chờ giáo viên duyệt, chưa được đưa vào lượt chơi học sinh.
