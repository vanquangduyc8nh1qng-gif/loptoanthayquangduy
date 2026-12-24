export const DIFFICULTIES = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type SourceStatus = 'Draft' | 'Reviewed' | 'Approved' | 'Rejected';
/** Tên hiển thị cho giáo viên; Reviewed là trạng thái "Chờ duyệt". */
export const STATUS_LABEL: Record<SourceStatus, string> = { Draft: 'Nháp', Reviewed: 'Chờ duyệt', Approved: 'Đã duyệt', Rejected: 'Bị từ chối' };
/** Bốn mức độ dùng khi nhập hoặc tạo câu hỏi mới. */
export const ENTRY_LEVELS = ['Nhận biết', 'Cơ bản', 'Vận dụng', 'Vận dụng cao'] as const;
export type Semester = 1 | 2;

export interface Lesson { lessonId: string; number: number; title: string; hidden?: boolean; knowledgePoints?: string[] }
export interface Topic { topicId: string; number: number; semester: Semester; title: string; lessons: Lesson[]; hidden?: boolean }
/** Một chương trình = một bộ sách của một khối lớp. Mỗi khối lớp có chương trình riêng, mã chủ đề và mã bài học không trùng nhau. */
export interface Curriculum { bookId: string; bookName: string; grade: number; verified: boolean; topics: Topic[]; subject?: string; hidden?: boolean; builtin?: boolean }
export type Program = Curriculum;
/** Các khối lớp luôn hiển thị; khối nào chưa có chương trình sẽ ghi "Chưa thiết lập". */
export const DEFAULT_GRADES = [3, 4, 5, 6, 7, 8, 9];

export interface Option { id: string; text: string }
export interface Question {
  questionId: string; bookId: string; grade: number; semester: Semester;
  topicId: string; lessonId: string; knowledgePoint: string;
  difficulty: Difficulty; questionType: 'multiple-choice';
  question: string; options: Option[]; correctAnswer: string;
  explanation: string; hint?: string; sourceStatus: SourceStatus;
  reviewedBy?: string; reviewedAt?: string;
  image?: string; rejectReason?: string; createdAt?: string; updatedAt?: string;
}
