import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExam, checkExam, GROUPS, QUOTA } from '../src/core/exam';
import { createSession } from '../src/core/session';
import type { Question } from '../src/core/types';

const LV = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'] as const;
let n = 0;
const mk = (difficulty: Question['difficulty'], sourceStatus: Question['sourceStatus'] = 'Approved'): Question => ({
  questionId: `t${++n}`, bookId: 'kntt', grade: 4, semester: 1, topicId: 'g4-cd05', lessonId: 'g4-b25', knowledgePoint: 'x', difficulty, questionType: 'multiple-choice',
  question: `Câu ${n}`, options: ['A', 'B', 'C', 'D'].map((id) => ({ id, text: `${id}${n}` })), correctAnswer: 'A', explanation: 'e', sourceStatus,
});
const bank = (per: number, status: Question['sourceStatus'] = 'Approved') => LV.flatMap((l) => Array.from({ length: per }, () => mk(l, status)));
const group = (q: Question) => GROUPS.findIndex((g) => (g.levels as readonly string[]).includes(q.difficulty));
const shape = (qs: Question[]) => [0, 1, 2].map((g) => qs.filter((q) => group(q) === g).length);
const must = (r: ReturnType<typeof buildExam>) => { assert.ok(r.ok); return r.ok ? r.questions : []; };

test('chọn 5, 10, 20 câu: đúng số câu và cơ cấu 3-1-1, 5-3-2, 10-6-4', () => {
  const b = bank(12);
  for (const [count, want] of [[5, [3, 1, 1]], [10, [5, 3, 2]], [20, [10, 6, 4]]] as const) {
    const qs = must(buildExam(b, count)); assert.equal(qs.length, count); assert.deepEqual(shape(qs), want); assert.deepEqual(QUOTA[count], want);
  }
});
test('chỉ lấy câu Approved, không lấy Draft, Reviewed, Rejected', () => {
  const b = [...bank(4), ...bank(10, 'Reviewed'), ...bank(10, 'Draft'), ...bank(10, 'Rejected')];
  for (let i = 0; i < 30; i++) assert.ok(must(buildExam(b, 10)).every((q) => q.sourceStatus === 'Approved'));
  const r = buildExam(b, 10); assert.ok(r.ok && r.questions.every((q) => q.sourceStatus === 'Approved'));
  assert.equal(buildExam(bank(10, 'Reviewed'), 5).ok, false);
});
test('không lặp câu trong một lượt', () => {
  for (let i = 0; i < 50; i++) { const qs = must(buildExam(bank(8), 20)); assert.equal(new Set(qs.map((q) => q.questionId)).size, 20); }
  const dup = bank(3); const withDup = [...dup, ...dup];
  const qs = must(buildExam(withDup, 10)); assert.equal(new Set(qs.map((q) => q.questionId)).size, 10);
});
test('thiếu câu ở một nhóm: cảnh báo nhóm, số có và số cần; không tự giảm số câu hay đổi cơ cấu', () => {
  const b = [...Array.from({ length: 5 }, () => mk('Cơ bản')), ...Array.from({ length: 5 }, () => mk('Vận dụng')), mk('Vận dụng cao')];
  const r = buildExam(b, 10);
  assert.ok(!r.ok);
  if (!r.ok) assert.deepEqual(r.shortages, [{ group: 'Khó', levels: 'Vận dụng cao', have: 1, need: 2 }]);
  assert.deepEqual(checkExam(b, 5), []);
  const none = checkExam([], 5); assert.deepEqual(none.map((s) => [s.group, s.have, s.need]), [['Cơ bản', 0, 3], ['Trung bình', 0, 1], ['Khó', 0, 1]]);
  assert.equal(buildExam(bank(20), 7).ok, false);
});
test('nhóm Cơ bản = Nhận biết + Cơ bản; Trung bình = Thông hiểu + Vận dụng; Khó = Vận dụng cao', () => {
  const b = [mk('Nhận biết'), mk('Nhận biết'), mk('Cơ bản'), mk('Thông hiểu'), mk('Vận dụng cao')];
  const qs = must(buildExam(b, 5)); assert.deepEqual(shape(qs), [3, 1, 1]);
  assert.equal(buildExam([mk('Cơ bản'), mk('Cơ bản'), mk('Cơ bản'), mk('Vận dụng'), mk('Vận dụng cao')], 5).ok, true);
});
test('lượt sau trong cùng buổi chọn câu khác khi ngân hàng còn đủ; hết thì mới dùng lại', () => {
  const b = bank(8); const used = new Set<string>();
  const first = must(buildExam(b, 10, { used })); first.forEach((q) => used.add(q.questionId));
  const second = must(buildExam(b, 10, { used }));
  assert.equal(second.filter((q) => first.some((f) => f.questionId === q.questionId)).length, 0);
  second.forEach((q) => used.add(q.questionId));
  const small = bank(3); const u2 = new Set(must(buildExam(small, 5)).map((q) => q.questionId));
  assert.equal(must(buildExam(small, 5, { used: u2 })).length, 5);
});
test('đề được cố định và xếp từ dễ đến khó; hoàn thành đủ số câu thì kết thúc, không lấy thêm câu', async () => {
  const { reduce } = await import('../src/core/session');
  const qs = must(buildExam(bank(8), 5));
  let s = createSession(qs, qs.length, 60);
  const ids = s.questions.map((q) => q.questionId);
  assert.deepEqual([...ids].sort(), qs.map((q) => q.questionId).sort());
  const lvl = s.questions.map((q) => LV.indexOf(q.difficulty)); assert.deepEqual(lvl, [...lvl].sort((a, b) => a - b));
  for (let i = 0; i < 5; i++) { s = reduce(s, { type: 'answer', optionId: 'A' }); assert.equal(s.phase, 'feedback'); s = reduce(s, { type: 'next' }); }
  assert.equal(s.phase, 'done'); assert.equal(s.answers.length, 5); assert.deepEqual(s.questions.map((q) => q.questionId), ids);
});
