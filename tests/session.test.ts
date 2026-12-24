import { test } from 'node:test';
import assert from 'node:assert/strict';
import questionsJson from '../src/data/questions/toan4-mau.json';
import { scoreAnswer } from '../src/core/scoring';
import { correctCount, createSession, reduce, totalScore, wrongQuestions, type Session } from '../src/core/session';
import type { Question } from '../src/core/types';

const qs = questionsJson as Question[];
const fresh = () => createSession(qs, qs.length, 60, () => 0.3);
const current = (s: Session) => s.questions[s.index];
const wrongId = (s: Session) => current(s).options.find((o) => o.id !== current(s).correctAnswer)!.id;

test('tính điểm', () => {
  assert.equal(scoreAnswer(true, 60000, 60000), 150);
  assert.equal(scoreAnswer(true, 30000, 60000), 125);
  assert.equal(scoreAnswer(true, 0, 60000), 100);
  assert.equal(scoreAnswer(false, 60000, 60000), 0);
});
test('tạo lượt chơi: đủ câu, không lặp, từ dễ đến khó, không sửa ngân hàng gốc', () => {
  const before = JSON.stringify(qs);
  const s = fresh();
  assert.equal(new Set(s.questions.map((q) => q.questionId)).size, 6);
  assert.deepEqual(s.questions.map((q) => q.difficulty), ['Cơ bản', 'Cơ bản', 'Thông hiểu', 'Thông hiểu', 'Vận dụng', 'Vận dụng']);
  assert.equal(JSON.stringify(qs), before);
});
test('chọn đúng được điểm, chọn lần hai bị bỏ qua', () => {
  const s = reduce(fresh(), { type: 'answer', optionId: current(fresh()).correctAnswer });
  assert.equal(totalScore(s), 150);
  assert.equal(s.phase, 'feedback');
  assert.equal(reduce(s, { type: 'answer', optionId: wrongId(s) }), s);
});
test('chọn sai không được điểm', () => {
  const s = reduce(fresh(), { type: 'answer', optionId: wrongId(fresh()) });
  assert.equal(totalScore(s), 0);
  assert.equal(wrongQuestions(s).length, 1);
});
test('hết giờ tính là sai, sau đó không trả lời được', () => {
  let s = reduce(fresh(), { type: 'tick', elapsedMs: 59999 });
  assert.equal(s.phase, 'asking');
  s = reduce(s, { type: 'tick', elapsedMs: 5 });
  assert.deepEqual([s.phase, s.remainingMs, s.answers[0].chosen, s.answers[0].points], ['feedback', 0, null, 0]);
  assert.equal(reduce(s, { type: 'answer', optionId: current(s).correctAnswer }), s);
});
test('tạm dừng thì đồng hồ đứng và không trả lời được', () => {
  const p = reduce(fresh(), { type: 'togglePause' });
  assert.equal(reduce(p, { type: 'tick', elapsedMs: 10000 }), p);
  assert.equal(reduce(p, { type: 'answer', optionId: current(p).correctAnswer }), p);
});
test('chuyển câu và đi hết lượt', () => {
  let s = fresh();
  assert.equal(reduce(s, { type: 'next' }), s);
  for (let i = 0; i < 6; i++) {
    assert.equal(s.index, i);
    assert.equal(s.remainingMs, 60000);
    s = reduce(s, { type: 'answer', optionId: i < 4 ? current(s).correctAnswer : wrongId(s) });
    s = reduce(s, { type: 'next' });
  }
  assert.deepEqual([s.phase, correctCount(s), totalScore(s), wrongQuestions(s).length], ['done', 4, 600, 2]);
});
test('chơi lại bắt đầu từ 0', () => {
  const s = fresh();
  assert.deepEqual([s.index, s.answers.length, totalScore(s)], [0, 0, 0]);
});

import { reduce as reduceS } from '../src/core/session';
test('tạm dừng nhiều lần liên tiếp: đồng hồ đứng khi dừng, chạy lại đúng khi tiếp tục', () => {
  const q = (id: string) => ({ questionId: id, difficulty: 'Cơ bản', question: 'q', options: ['A', 'B', 'C', 'D'].map((x) => ({ id: x, text: x })), correctAnswer: 'A', explanation: 'e', sourceStatus: 'Approved' }) as any;
  let s = createSession([q('1'), q('2')], 2, 60, () => 0.5);
  s = reduceS(s, { type: 'tick', elapsedMs: 1000 });
  for (let i = 0; i < 5; i++) s = reduceS(s, { type: 'togglePause' });
  assert.equal(s.paused, true); const left = s.remainingMs;
  s = reduceS(s, { type: 'tick', elapsedMs: 5000 }); assert.equal(s.remainingMs, left);
  s = reduceS(s, { type: 'togglePause' }); s = reduceS(s, { type: 'tick', elapsedMs: 1000 });
  assert.equal(s.remainingMs, left - 1000);
});
