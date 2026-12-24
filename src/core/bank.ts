import type { Curriculum, Question } from './types';
import { validateQuestions } from './validate';

/** Tệp câu hỏi theo bài do giáo viên soạn (đặt tên trường khác với dữ liệu nội bộ). */
export interface LessonFile {
  grade: number; textbook: string; lessonId: string; lessonName: string;
  questions: { id: string; difficulty: string; question: string; options: { id: string; text: string }[];
    correctAnswer: string; explanation: string; hint?: string; status: string }[];
}

/** Chuyển tệp theo bài sang cấu trúc nội bộ; không sửa nội dung, mức độ hay trạng thái. */
export function convertLessonFile(file: LessonFile, c: Curriculum): Question[] {
  const topic = c.topics.find((t) => t.lessons.some((l) => l.lessonId === file.lessonId));
  return file.questions.map((q) => ({
    questionId: q.id, bookId: c.bookId, grade: file.grade, semester: topic?.semester as 1 | 2,
    topicId: topic?.topicId ?? '', lessonId: file.lessonId, knowledgePoint: file.lessonName,
    difficulty: q.difficulty as Question['difficulty'], questionType: 'multiple-choice' as const,
    question: q.question, options: q.options, correctAnswer: q.correctAnswer,
    explanation: q.explanation, hint: q.hint, sourceStatus: q.status as Question['sourceStatus'],
  }));
}

/** Ghép nhiều nguồn; nguồn lỗi bị loại riêng, các nguồn còn lại vẫn dùng được. */
export function loadBank(sources: { name: string; questions: Question[] }[], c: Curriculum) {
  const questions: Question[] = []; const errors: string[] = [];
  const ids = new Set<string>();
  for (const src of sources) {
    const errs = validateQuestions(src.questions, c);
    const dup = Array.isArray(src.questions) ? src.questions.filter((q) => ids.has(q.questionId)).map((q) => `trùng mã ${q.questionId} với nguồn khác.`) : [];
    if (errs.length || dup.length) { errors.push(...[...errs, ...dup].map((e) => `${src.name}: ${e}`)); continue; }
    src.questions.forEach((q) => ids.add(q.questionId));
    questions.push(...src.questions);
  }
  return { questions, errors };
}
