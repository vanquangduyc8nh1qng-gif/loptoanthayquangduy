import { DIFFICULTIES, type Curriculum, type Question } from './types';

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

export interface RuleOptions { levels?: readonly string[] }
/** Ba loại lỗi: cấu trúc dữ liệu, thông tin chương trình học, nội dung câu hỏi. */
export interface Problems { structure: string[]; program: string[]; content: string[] }

export function validateDetailed(raw: unknown, curriculum: Curriculum, opt: RuleOptions = {}): Problems {
  const out: Problems = { structure: [], program: [], content: [] };
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) { out.structure.push('không phải một câu hỏi.'); return out; }
  const q = raw as Record<string, unknown>;
  const need: [string, string, keyof Problems][] = [['questionId', 'mã câu hỏi', 'structure'], ['bookId', 'bộ sách', 'program'], ['topicId', 'chủ đề', 'program'],
    ['lessonId', 'bài học', 'program'], ['knowledgePoint', 'kiến thức trọng tâm', 'structure'], ['question', 'nội dung câu hỏi', 'content'],
    ['correctAnswer', 'đáp án đúng', 'content'], ['explanation', 'lời giải', 'content']];
  for (const [f, label, kind] of need) if (!isText(q[f])) out[kind].push(`thiếu ${label} (${f}).`);
  for (const f of ['questionId', 'question', 'explanation', 'hint', 'knowledgePoint', 'correctAnswer', 'bookId', 'topicId', 'lessonId'] as const)
    if (q[f] !== undefined && typeof q[f] !== 'string') out.structure.push(`${f} phải là chữ, không phải ${Array.isArray(q[f]) ? 'danh sách' : typeof q[f]}.`);
  if (typeof q.questionId === 'string' && q.questionId.trim() && !/^[A-Za-z0-9._-]{1,80}$/.test(q.questionId)) out.structure.push('mã câu hỏi chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang, gạch dưới (tối đa 80 ký tự).');
  if (q.grade !== undefined && !Number.isInteger(q.grade)) out.structure.push('khối lớp phải là số nguyên.');
  if (q.semester !== undefined && q.semester !== 1 && q.semester !== 2) out.structure.push('học kỳ phải là số 1 hoặc 2.');
  if (typeof q.question === 'string' && q.question.length > 3000) out.content.push('nội dung câu hỏi quá dài (tối đa 3000 ký tự).');
  if (q.grade !== curriculum.grade) out.program.push(`khối lớp không khớp (cần lớp ${curriculum.grade}).`);
  if (isText(q.bookId) && q.bookId !== curriculum.bookId) out.program.push(`bộ sách không khớp (cần "${curriculum.bookId}").`);
  const topic = curriculum.topics.find((t) => t.topicId === q.topicId);
  if (isText(q.topicId) && !topic) out.program.push(`mã chủ đề "${q.topicId}" không tồn tại trong chương trình này.`);
  else if (topic) {
    if (topic.semester !== q.semester) out.program.push('học kỳ không khớp chủ đề.');
    if (isText(q.lessonId) && !topic.lessons.some((l) => l.lessonId === q.lessonId)) out.program.push(`bài học "${q.lessonId}" không thuộc chủ đề ${q.topicId}.`);
  }
  const levels = opt.levels ?? DIFFICULTIES;
  if (!levels.includes(q.difficulty as string)) out.content.push(`mức độ "${String(q.difficulty ?? '')}" không hợp lệ (chỉ nhận: ${levels.join(', ')}).`);
  if (q.questionType !== 'multiple-choice') out.structure.push(`dạng câu hỏi "${String(q.questionType ?? '')}" chưa được hỗ trợ (hiện chỉ có trắc nghiệm 4 phương án).`);
  if (!['Draft', 'Reviewed', 'Approved', 'Rejected'].includes(q.sourceStatus as string)) out.structure.push('trạng thái kiểm duyệt không hợp lệ.');
  if (q.hint !== undefined && typeof q.hint !== 'string') out.structure.push('gợi ý phải là chữ.');
  if (q.image !== undefined && !(typeof q.image === 'string' && q.image.startsWith('data:image/'))) out.structure.push('hình ảnh không hợp lệ.');
  const opts = q.options;
  if (!Array.isArray(opts) || opts.length !== 4 || !opts.every((o) => o && isText(o.id) && isText(o.text))) {
    out.structure.push('trắc nghiệm phải có đúng 4 phương án A, B, C, D, mỗi phương án có nội dung.');
  } else {
    if (opts.map((o) => o.id).sort().join('') !== 'ABCD') out.structure.push('mã các phương án phải là A, B, C, D.');
    if (new Set(opts.map((o) => o.text.trim())).size !== 4) out.content.push('có phương án trùng nội dung.');
    if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer as string)) out.content.push(`đáp án đúng "${String(q.correctAnswer ?? '')}" phải là A, B, C hoặc D.`);
    else if (!opts.some((o) => o.id === q.correctAnswer)) out.content.push('đáp án không nằm trong các phương án.');
  }
  return out;
}

/** Lỗi của một câu hỏi (không kiểm tra trùng). Danh sách rỗng nghĩa là hợp lệ. */
export function validateOne(raw: unknown, curriculum: Curriculum, opt: RuleOptions = {}): string[] {
  const p = validateDetailed(raw, curriculum, opt);
  return [...p.structure, ...p.program, ...p.content];
}

/** Trả về danh sách lỗi; danh sách rỗng nghĩa là dữ liệu hợp lệ. */
export function validateQuestions(input: unknown, curriculum: Curriculum): string[] {
  if (!Array.isArray(input)) return ['Dữ liệu phải là một danh sách câu hỏi.'];
  const errors: string[] = [];
  const seen = new Set<string>();
  input.forEach((raw, index) => {
    const at = `Câu thứ ${index + 1}`;
    errors.push(...validateOne(raw, curriculum).map((e) => `${at}: ${e}`));
    const id = (raw as Record<string, unknown> | null)?.questionId;
    if (isText(id)) {
      if (seen.has(id)) errors.push(`${at}: trùng mã ${id}.`);
      seen.add(id);
    }
  });
  return errors;
}

/** Chỉ câu đã được giáo viên chấp thuận mới được vào trò chơi chính thức. */
export const officialQuestions = (all: Question[], lessonId: string) =>
  all.filter((q) => q.lessonId === lessonId && q.sourceStatus === 'Approved');
