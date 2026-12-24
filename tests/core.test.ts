import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import questionsJson from '../src/data/questions/toan4-mau.json';
import { officialQuestions, validateQuestions } from '../src/core/validate';
import { parseRoute } from '../src/app/routes';
import type { Curriculum, Question } from '../src/core/types';

const c = curriculumJson as Curriculum;
const qs = questionsJson as Question[];
const copy = () => structuredClone(qs);

test('mục lục có 13 chủ đề, 73 bài đánh số liên tục', () => {
  assert.equal(c.topics.length, 13);
  assert.deepEqual(c.topics.flatMap((t) => t.lessons.map((l) => l.number)), Array.from({ length: 73 }, (_, i) => i + 1));
  assert.equal(c.verified, false);
});
test('câu hỏi mẫu đúng cấu trúc, câu Approved có ghi người duyệt', () => {
  assert.deepEqual(validateQuestions(qs, c), []);
  assert.ok(qs.every((q) => q.sourceStatus === 'Approved' && q.reviewedBy && q.reviewedAt));
});
test('đáp án của từng câu khớp với phép tính độc lập', () => {
  // Dò mọi cặp số thỏa điều kiện thay vì dùng lại công thức trong lời giải.
  const pair = (sum: number, diff: number) => {
    for (let small = 0; small <= sum; small++) if (sum - small - small === diff) return [sum - small, small];
    throw new Error('không có cặp số');
  };
  const answer = (id: number) => { const q = qs[id]; return q.options.find((o) => o.id === q.correctAnswer)!.text; };
  assert.equal(answer(0), String(pair(50, 10)[0]));
  assert.equal(answer(1), String(pair(100, 20)[1]));
  assert.equal((96 - 14) / 2, pair(96, 14)[1]);
  assert.equal(answer(2), '(96 − 14) : 2');
  assert.equal(answer(3), `${pair(35, 3)[0]} bạn`);
  assert.equal(answer(4), `${pair(120, 16)[1]} l`);
  const [dai, rong] = pair(64 / 2, 8);
  assert.equal(answer(5), `${dai * rong} cm²`);
});
test('bộ kiểm tra từ chối dữ liệu sai', () => {
  const bad = (change: (q: any) => void) => { const d = copy(); change(d[0]); return validateQuestions(d, c).length > 0; };
  assert.ok(bad((q) => { q.correctAnswer = 'E'; }));
  assert.ok(bad((q) => { q.options.pop(); }));
  assert.ok(bad((q) => { q.options[1].text = q.options[0].text; }));
  assert.ok(bad((q) => { q.lessonId = 'g4-b01'; }));
  assert.ok(bad((q) => { q.semester = 2; }));
  assert.ok(bad((q) => { q.explanation = ' '; }));
  assert.ok(bad((q) => { q.questionId = qs[1].questionId; }));
  assert.ok(bad((q) => { q.sourceStatus = 'OK'; }));
  assert.ok(validateQuestions({}, c).length > 0);
  assert.ok(validateQuestions([null], c).length > 0);
});
test('chỉ câu Approved được vào trò chơi', () => {
  const d = copy().map((q) => ({ ...q, sourceStatus: 'Draft' as Question['sourceStatus'] }));
  assert.equal(officialQuestions(d, 'g4-b25').length, 0);
  d[0].sourceStatus = 'Reviewed'; d[1].sourceStatus = 'Approved';
  assert.deepEqual(officialQuestions(d, 'g4-b25').map((q) => q.questionId), [d[1].questionId]);
});
test('đường dẫn đúng và sai', () => {
  assert.equal(parseRoute('', [c]).page, 'home');
  assert.equal(parseRoute('#/lop/4', [c]).page, 'books');
  assert.equal(parseRoute('#/lop/4/' + c.bookId + '/hoc-ky/1', [c]).page, 'topics');
  assert.equal(parseRoute('#/chu-de/g4-cd05', [c]).page, 'lessons');
  assert.equal(parseRoute('#/choi/g4-b25/phep-tinh', [c]).page, 'play');
  for (const h of ['#/lop/15', '#/lop/5/x', '#/hoc-ky/3', '#/bai/g4-b99', '#/choi/g4-b25/abc', '#/lop/4/x'])
    assert.equal(parseRoute(h, [c]).page, 'notFound', h);
});

test('trang Trò chơi có đường dẫn riêng; mỗi trò có trang riêng đều mở đúng chỗ', async () => {
  const { GAMES } = await import('../src/core/games');
  assert.equal(parseRoute('#/tro-choi', []).page, 'gamesHome');
  assert.equal(parseRoute('#/tro-choi/x', []).page, 'notFound');
  for (const g of GAMES) if (g.href?.startsWith('#')) assert.notEqual(parseRoute(g.href, []).page, 'notFound', g.id);
  assert.equal(GAMES.find((g) => g.id === 'dau-tri')?.href, '/dau-tri');
});
