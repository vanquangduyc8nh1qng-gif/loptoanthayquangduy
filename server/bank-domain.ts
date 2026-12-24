import { builtinPrograms, builtinQuestions } from '../src/core/builtins';
import { mergeContent, type CloudDocument, type ContentPatch, type SharedContent } from '../src/core/cloudModel';
import { checkRegistry } from '../src/core/programs';
import { validateDetailed } from '../src/core/validate';
import { describeScope } from '../src/core/dinhtoan';
import { DIFFICULTIES } from '../src/core/types';

export const seedDocument = (): CloudDocument => ({ schema: 1, revision: 0, updatedAt: '', questions: builtinQuestions, programs: builtinPrograms, scopes: { dt: null, gc: null, tt: null } });
export function checkContent(content: SharedContent): string[] {
  if (!content || !Array.isArray(content.questions) || !Array.isArray(content.programs) || !content.scopes) return ['Dữ liệu ngân hàng không hợp lệ.'];
  if (content.questions.length > 20000 || content.programs.length > 50) return ['Ngân hàng vượt giới hạn số câu/chương trình.'];
  const errors = checkRegistry(content.programs);
  if (errors.length) return errors.slice(0, 8);
  const ids = new Set<string>();
  for (const q of content.questions) {
    if (!q || typeof q.questionId !== 'string') return ['Câu hỏi thiếu mã.'];
    if (ids.has(q.questionId)) return [`Trùng mã câu hỏi: ${q.questionId}`];
    ids.add(q.questionId);
    const program = content.programs.find((p) => p.bookId === q.bookId && p.grade === q.grade);
    if (!program) return [`Câu ${q.questionId}: không tìm thấy chương trình học.`];
    const problems = validateDetailed(q, program, { levels: DIFFICULTIES });
    const issues = [...problems.structure, ...problems.program, ...problems.content];
    if (!['Draft', 'Reviewed', 'Approved', 'Rejected'].includes(q.sourceStatus)) issues.push('Trạng thái không hợp lệ.');
    if (q.image && !/^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(q.image)) issues.push('Ảnh phải dùng HTTPS hoặc dữ liệu ảnh hợp lệ.');
    if (issues.length) return issues.slice(0, 8).map((e) => `Câu ${q.questionId}: ${e}`);
  }
  for (const id of ['dt', 'gc', 'tt'] as const) if (content.scopes[id] && !describeScope(content.programs, content.scopes[id]!).ok) return ['Phạm vi trò chơi không hợp lệ.'];
  return [];
}
export function applyPatch(current: CloudDocument, patch: ContentPatch) {
  if (!patch || !Array.isArray(patch.questions) || patch.questions.length > 20000 || patch.questions.some((q) => !q || typeof q.id !== 'string' || !Object.hasOwn(q, 'before') || !Object.hasOwn(q, 'after') || (q.after && q.after.questionId !== q.id))) return { status: 400, error: 'Thay đổi không hợp lệ.' };
  const merged = mergeContent(current, patch);
  if (merged.conflicts.length) return { status: 409, error: `Nội dung đã được sửa trên máy khác: ${merged.conflicts.slice(0, 5).join(', ')}. Bản nháp trên máy này vẫn được giữ.`, conflicts: merged.conflicts };
  const errors = checkContent(merged.content);
  if (errors.length) return { status: 400, error: errors.join(' ') };
  return { status: 200, document: { ...merged.content, schema: 1 as const, revision: current.revision + 1, updatedAt: new Date().toISOString() } };
}
export const publicDocument = (doc: CloudDocument): CloudDocument => ({ ...doc, questions: doc.questions.filter((q) => q.sourceStatus === 'Approved').map(({ reviewedBy: _reviewedBy, rejectReason: _reason, ...q }) => q) });
