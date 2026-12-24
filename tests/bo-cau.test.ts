import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import { builtinQuestions } from '../src/core/builtins';
import { effective, emptyState, importPack } from '../src/core/bankStore';
import type { Curriculum, Question } from '../src/core/types';

const c = curriculumJson as Curriculum;
const list = JSON.parse(readFileSync('public/bo-cau/toan4.json', 'utf8')) as Question[];
const so = (s: string) => { const m = s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/^(\d+)(?:\/(\d+))?(?!.*[;,])(?!.* và )/); return m ? Number(m[1]) / Number(m[2] ?? 1) : null; };

test('bộ câu lớp 4: đủ 73 bài, đủ mức độ, không lặp', () => {
  const bai = c.topics.flatMap((t) => t.lessons.map((l) => l.lessonId));
  for (const id of bai) {
    const muc = ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'].map((d) => list.filter((q) => q.lessonId === id && q.difficulty === d).length);
    assert.deepEqual(muc, [3, 3, 2, 2, 2], id);
  }
  assert.equal(new Set(list.map((q) => q.question + q.options.map((o) => o.text).sort())).size, list.length);
});

test('bộ câu lớp 4: phương án khác nhau cả về giá trị, chữ nghĩa sạch', () => {
  for (const q of list) {
    const gt = q.options.map((o) => so(o.text)).filter((x) => x !== null);
    if (!/bằng phân số|Quy đồng|tối giản|Phân số ban đầu/.test(q.question)) assert.equal(new Set(gt).size, gt.length, `${q.questionId}: ${q.question} ${q.options.map((o) => o.text)}`);
    assert.ok(q.hint, q.questionId);
    assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|null|\$\{|−\d+ |\d\.\d/, q.questionId);
  }
  const vt = ['A', 'B', 'C', 'D'].map((x) => list.filter((q) => q.correctAnswer === x).length);
  assert.ok(Math.min(...vt) > list.length * 0.2, `đáp án dồn về một chữ: ${vt}`);
});

test('nạp bộ câu: mọi câu chờ duyệt, nạp lại không nhân đôi', () => {
  const r = importPack(emptyState(), list, c, builtinQuestions);
  assert.deepEqual([r.added, r.skipped, r.errors.length], [list.length, 0, 0]);
  assert.ok(r.state.added.every((q) => q.sourceStatus === 'Reviewed'));
  assert.equal(importPack(r.state, list, c, effective(builtinQuestions, r.state)).added, 0);
});
