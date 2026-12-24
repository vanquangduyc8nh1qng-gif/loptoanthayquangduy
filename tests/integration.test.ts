import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { createSession } from '../src/core/session';
import { officialQuestions } from '../src/core/validate';
import { parseRoute } from '../src/app/routes';
import type { Curriculum, Question } from '../src/core/types';

const c = curriculumJson as Curriculum;
const file = b25Json as LessonFile;
const converted = convertLessonFile(file, c);
const old = oldJson as Question[];
const bank = loadBank([{ name: 'cu', questions: old }, { name: 'moi', questions: converted }], c);

test('đủ 24 câu mới, mã q01..q24, đúng thứ tự', () => {
  assert.equal(converted.length, 24);
  assert.deepEqual(converted.map((q) => q.questionId), Array.from({ length: 24 }, (_, i) => `g4-b25-q${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(bank.errors, []);
});
test('Bài 25 có 30 câu, không trùng mã, 6 câu cũ giữ nguyên', () => {
  const all = bank.questions.filter((q) => q.lessonId === 'g4-b25');
  assert.equal(all.length, 30);
  assert.equal(new Set(all.map((q) => q.questionId)).size, 30);
  assert.deepEqual(bank.questions.slice(0, 6), old);
});
test('nội dung câu mới được giữ nguyên từng chữ so với tệp nguồn', () => {
  converted.forEach((q, i) => {
    const s = file.questions[i];
    assert.equal(q.question, s.question); assert.deepEqual(q.options, s.options);
    assert.equal(q.correctAnswer, s.correctAnswer); assert.equal(q.explanation, s.explanation);
    assert.equal(q.hint, s.hint); assert.equal(q.difficulty, s.difficulty); assert.equal(q.sourceStatus, s.status);
    assert.equal(q.lessonId, 'g4-b25'); assert.equal(q.topicId, 'g4-cd05'); assert.equal(q.options.length, 4);
  });
});
test('nhận diện đủ 4 mức độ: 6 Nhận biết, 6 Cơ bản, 6 Vận dụng, 6 Vận dụng cao', () => {
  const n = (d: string) => converted.filter((q) => q.difficulty === d).length;
  assert.deepEqual(['Nhận biết', 'Cơ bản', 'Vận dụng', 'Vận dụng cao'].map(n), [6, 6, 6, 6]);
});
test('câu mới giữ trạng thái Reviewed, không vào lượt chơi chính thức', () => {
  assert.ok(converted.every((q) => q.sourceStatus === 'Reviewed' && !q.reviewedBy && !q.reviewedAt));
  assert.equal(officialQuestions(bank.questions, 'g4-b25').length, 6);
  assert.equal(officialQuestions(bank.questions, 'g4-b01').length, 0);
});
test('đáp án đúng khớp phép tính độc lập (dò số)', () => {
  const opt = (i: number, id: string) => converted[i].options.find((o) => o.id === id)!.text;
  const right = (i: number) => opt(i, converted[i].correctAnswer);
  const big = (sum: number, d: number) => (sum + d) / 2, small = (sum: number, d: number) => (sum - d) / 2;
  assert.equal(right(3), '36'); assert.equal(right(6), String(small(70, 18)));
  assert.equal(right(7), String(big(95, 15))); assert.equal(right(8), `${big(128, 36)} và ${small(128, 36)}`);
  assert.equal(right(9), `${big(40, 4)} học sinh`); assert.equal(right(10), String(63 - 15));
  assert.equal(right(11), `${small(90, 24)} và ${big(90, 24)}`); assert.equal(right(12), `${big(26, 4)} tuổi`);
  assert.equal(right(13), `${big(36, 8)} học sinh`); assert.equal(right(14), `${big(84, 12)} quyển`);
  assert.equal(right(15), `${big(54 / 2, 5) * small(54 / 2, 5)} cm²`); assert.equal(right(16), String(small(150, 26)));
  assert.equal(right(17), `${small(96, 18)} lít`); assert.equal(right(18), String(big(120, 8)));
  assert.equal(right(19), `${small(72 / 2, 6)} cm`); assert.equal(right(20), String(big(84, 2)));
  assert.equal(right(22), `${big(76, 12)} quả`); assert.equal(right(23), String(big(200, 20)));
});
test('lượt chơi thử xếp từ mức dễ đến khó, đủ 30 câu', () => {
  const s = createSession(bank.questions.filter((q) => q.lessonId === 'g4-b25'), 30, 60, () => 0.5);
  assert.equal(s.questions.length, 30);
  const order = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
  const idx = s.questions.map((q) => order.indexOf(q.difficulty));
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b));
});
test('một nguồn lỗi không làm mất nguồn còn lại; mã trùng bị loại', () => {
  const broken = structuredClone(converted); broken[0].correctAnswer = 'Z';
  const r = loadBank([{ name: 'cu', questions: old }, { name: 'moi', questions: broken }], c);
  assert.equal(r.questions.length, 6); assert.ok(r.errors.length > 0);
  const dup = loadBank([{ name: 'cu', questions: old }, { name: 'cu2', questions: old }], c);
  assert.equal(dup.questions.length, 6); assert.ok(dup.errors.length > 0);
});
test('tệp nguồn của giáo viên giữ nguyên, đường dẫn khu vực giáo viên hợp lệ', () => {
  assert.ok(readFileSync('src/data/questions/toan4-b25-24cau.json', 'utf8').includes('"g4-b25-q24"'));
  assert.deepEqual(parseRoute('#/giao-vien/bai/g4-b25', [c]), { page: 'teacherLesson', lessonId: 'g4-b25' });
  assert.deepEqual(parseRoute('#/giao-vien/thu/g4-b25', [c]), { page: 'teacherTry', lessonId: 'g4-b25' });
  assert.equal(parseRoute('#/giao-vien/thu/xxx', [c]).page, 'notFound');
});
