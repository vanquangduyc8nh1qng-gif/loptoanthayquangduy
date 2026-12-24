import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { applyImport, approve, effective, emptyState, parseImport } from '../src/core/bankStore';
import { addProgram, addTopic, addLesson } from '../src/core/programs';
import { DT, STAGES, commitRun, emptyDinhToan, isCompleted, isUnlocked, journeyComplete, migrateDinhToan, pickQuestions, questionProblem, scopeKey, setScope, stageBest, stagePool, startRun, stepRun, totals, describeScope, type Run, type Scope } from '../src/core/dinhtoan';
import { MemoryDocStore } from '../src/core/docstore';
import { initPersistence } from '../src/core/persist';
import { createKV } from '../src/core/kv';
import type { Curriculum, Program, Question } from '../src/core/types';

const c4 = { ...(curriculumJson as Curriculum), builtin: true, subject: 'Toán' } as Program;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c4) }], c4).questions;
const AT = '2026-12-09T09:00:00.000Z';
const lv = (i: number) => STAGES[i % 5].level;
const items = (tag: string, n: number) => ({ questions: Array.from({ length: n }, (_, i) => ({ id: `${tag}-${i}`, difficulty: lv(i), question: `Hỏi ${tag} ${i}?`, options: ['A', 'B', 'C', 'D'].map((id, k) => ({ id, text: `${tag}${i}${k}` })), correctAnswer: 'B', explanation: 'Vì B.', hint: 'h' })) });
const rng = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** Dữ liệu thử: lớp 5 và lớp 6 (giả, chỉ để kiểm thử) mỗi lớp có 1 bài; 25 câu/bài (5 mỗi mức), đã duyệt toàn bộ. */
function world(perLevelApproved = 5) {
  let reg: Program[] = [c4]; const scopes: Scope[] = []; let st = emptyState();
  for (const g of [5, 6]) {
    const a = addProgram(reg, { grade: g, bookName: `Thử ${g}` }); if (!a.ok) throw 0; reg = a.programs;
    const t = addTopic(reg, a.id!, { semester: 1, title: `CĐ${g}` }); if (!t.ok) throw 0; reg = t.programs;
    const l = addLesson(reg, t.id!, { title: `Bài${g}` }); if (!l.ok) throw 0; reg = l.programs;
    const p = reg.find((x) => x.grade === g)!; const tp = p.topics[0];
    const target = { program: p, semester: 1 as const, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId };
    st = applyImport(st, parseImport(JSON.stringify(items(`g${g}`, 25)), target, effective(builtin, st), AT));
    scopes.push({ grade: g, bookId: p.bookId, semester: 1, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId });
  }
  const all = effective(builtin, st);
  const ids = STAGES.flatMap((s) => all.filter((q) => q.grade >= 5 && q.difficulty === s.level).slice(0, 0).map((q) => q.questionId));
  void ids;
  const pick = all.filter((q) => q.grade >= 5);
  const approveIds: string[] = [];
  for (const g of [5, 6]) for (const s of STAGES) approveIds.push(...pick.filter((q) => q.grade === g && q.difficulty === s.level).slice(0, perLevelApproved).map((q) => q.questionId));
  st = approve(st, all, approveIds, AT).state;
  return { reg, scopes, questions: effective(builtin, st) };
}
const play = (run: Run, correctAnswers: Record<string, string>, pattern: boolean[]) => {
  let r = run;
  pattern.forEach((ok, i) => { const qid = r.questionIds[i]; const right = correctAnswers[qid]; r = stepRun(r, { type: 'answer', choice: ok ? right : right === 'A' ? 'B' : 'A', correctAnswer: right }); r = stepRun(r, { type: 'next' }); });
  return r;
};

test('12.1 cấu trúc: đúng 5 vùng, 5 chặng, mỗi chặng 3 câu, tổng 15, thứ tự và mức độ đúng', () => {
  assert.equal(STAGES.length, 5); assert.equal(DT.questionsPerStage, 3); assert.equal(STAGES.length * DT.questionsPerStage, 15);
  assert.deepEqual(STAGES.map((s) => s.n), [1, 2, 3, 4, 5]);
  assert.deepEqual(STAGES.map((s) => s.name), ['Thảo nguyên tri thức', 'Khu rừng huyền bí', 'Hang động pha lê', 'Vương quốc núi lửa', 'Thiên đỉnh vinh quang']);
  assert.deepEqual(STAGES.map((s) => s.level), ['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao']);
  assert.equal(DT.secondsPerQuestion, 60);
});
test('12.2 tính điểm và sao: 0/3,1/3,2/3,3/3', () => {
  const w = world(); const q = w.questions.filter((x) => x.grade === 5 && x.difficulty === 'Nhận biết' && x.sourceStatus === 'Approved').slice(0, 3);
  const ans = Object.fromEntries(q.map((x) => [x.questionId, x.correctAnswer]));
  const table: [boolean[], number, number, boolean][] = [[[false, false, false], 0, 0, false], [[true, false, false], 10, 0, false], [[true, true, false], 20, 2, true], [[true, true, true], 30, 3, true]];
  for (const [pat, score, stars, pass] of table) {
    const r = play(startRun(1, 'k', q.map((x) => x.questionId), 'r' + score, AT), ans, pat);
    const s = commitRun(emptyDinhToan(), r); const b = stageBest(s, 'k', 1)!;
    assert.equal(b.bestScore, score); assert.equal(b.bestStars, stars); assert.equal(b.completed, pass);
  }
});
test('12.3 đồng hồ: 60 giây, dừng khi trả lời/hết giờ, không trả lời sau hết giờ, xem lời giải không trừ giờ, tạm dừng đúng', () => {
  let r = startRun(1, 'k', ['a', 'b', 'c'], 'r1', AT); assert.equal(r.remainingMs, 60000);
  r = stepRun(r, { type: 'tick', elapsedMs: 10000, correctAnswer: 'A' }); assert.equal(r.remainingMs, 50000);
  r = stepRun(r, { type: 'pause' }); r = stepRun(r, { type: 'tick', elapsedMs: 5000, correctAnswer: 'A' }); assert.equal(r.remainingMs, 50000);
  const blocked = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }); assert.equal(blocked.answers.length, 0, 'không chọn được khi tạm dừng');
  r = stepRun(r, { type: 'resume' }); r = stepRun(r, { type: 'tick', elapsedMs: 1000, correctAnswer: 'A' }); assert.equal(r.remainingMs, 49000);
  r = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }); assert.equal(r.phase, 'feedback');
  const after = stepRun(r, { type: 'tick', elapsedMs: 30000, correctAnswer: 'A' }); assert.equal(after.remainingMs, r.remainingMs, 'đồng hồ dừng sau khi trả lời');
  assert.equal(stepRun(r, { type: 'pause' }).paused, false);
  r = stepRun(r, { type: 'next' }); assert.equal(r.remainingMs, 60000, 'câu sau đủ 60 giây dù xem lời giải lâu');
  r = stepRun(r, { type: 'tick', elapsedMs: 59999, correctAnswer: 'B' }); assert.equal(r.phase, 'asking');
  r = stepRun(r, { type: 'tick', elapsedMs: 5, correctAnswer: 'B' }); assert.equal(r.phase, 'feedback'); assert.equal(r.answers[1].timedOut, true); assert.equal(r.answers[1].correct, false); assert.equal(r.answers[1].points, 0); assert.equal(r.remainingMs, 0);
  assert.equal(stepRun(r, { type: 'answer', choice: 'B', correctAnswer: 'B' }).answers.length, 2, 'không trả lời được sau hết giờ');
  assert.equal(r.remainingMs >= 0, true);
});
test('12.3 không tính thêm điểm thưởng tốc độ; không có câu thứ 4; không quay lại câu cũ', () => {
  let r = startRun(1, 'k', ['a', 'b', 'c'], 'r1', AT);
  r = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }); assert.equal(r.answers[0].points, 10);
  r = stepRun(r, { type: 'next' }); r = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }); r = stepRun(r, { type: 'next' }); r = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }); r = stepRun(r, { type: 'next' });
  assert.equal(r.phase, 'done'); assert.equal(r.answers.length, 3); assert.equal(stepRun(r, { type: 'next' }), r);
  assert.equal(stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' }), r);
});
test('12.7 bấm liên tục nhiều lần vào đáp án: chỉ ghi nhận một lần', () => {
  let r = startRun(1, 'k', ['a', 'b', 'c'], 'r1', AT);
  for (let i = 0; i < 10; i++) r = stepRun(r, { type: 'answer', choice: i % 2 ? 'B' : 'A', correctAnswer: 'A' });
  assert.equal(r.answers.length, 1); assert.equal(r.answers[0].choice, 'A');
  assert.equal(stepRun(r, { type: 'answer', choice: 'Z', correctAnswer: 'A' }).answers.length, 1);
});
test('12.7 hết giờ đúng lúc bấm: chỉ một trong hai được ghi nhận', () => {
  let r = startRun(1, 'k', ['a', 'b', 'c'], 'r1', AT);
  r = stepRun(r, { type: 'tick', elapsedMs: 60000, correctAnswer: 'A' }); r = stepRun(r, { type: 'answer', choice: 'A', correctAnswer: 'A' });
  assert.equal(r.answers.length, 1); assert.equal(r.answers[0].timedOut, true);
  let r2 = startRun(1, 'k', ['a', 'b', 'c'], 'r2', AT); r2 = stepRun(r2, { type: 'answer', choice: 'A', correctAnswer: 'A' }); r2 = stepRun(r2, { type: 'tick', elapsedMs: 60000, correctAnswer: 'A' });
  assert.equal(r2.answers.length, 1); assert.equal(r2.answers[0].correct, true);
});
test('12.7 tạm dừng ngay khi vừa chọn đáp án: không đổi kết quả đã ghi, không treo', () => {
  let r = startRun(1, 'k', ['a', 'b', 'c'], 'r1', AT); r = stepRun(r, { type: 'answer', choice: 'B', correctAnswer: 'A' }); r = stepRun(r, { type: 'pause' });
  assert.equal(r.paused, false); assert.equal(r.answers.length, 1); r = stepRun(r, { type: 'next' }); assert.equal(r.phase, 'asking');
});
test('12.4 mở khóa: chặng 1 luôn mở; chặng n+1 chỉ mở khi chặng n đạt ≥2/3; chơi lại không khóa lại', () => {
  const w = world(); const scope = w.scopes[0]; const key = scopeKey(scope); let st = emptyDinhToan();
  for (const n of [1, 2, 3, 4, 5]) assert.equal(isUnlocked(st, key, n), n === 1);
  const finish = (n: number, pat: boolean[]) => {
    const pool = stagePool(w.questions, w.reg, scope, STAGES[n - 1]).valid; const picked = pickQuestions(pool, rng(n));
    const ans = Object.fromEntries(picked.map((x) => [x.questionId, x.correctAnswer]));
    st = commitRun(st, play(startRun(n, key, picked.map((x) => x.questionId), `r-${n}-${Math.random()}`, AT), ans, pat));
  };
  finish(1, [true, false, false]); assert.equal(isUnlocked(st, key, 2), false);
  finish(1, [true, true, false]); assert.equal(isUnlocked(st, key, 2), true); assert.equal(isUnlocked(st, key, 3), false);
  finish(2, [true, true, true]); assert.equal(isUnlocked(st, key, 3), true);
  finish(1, [false, false, false]); assert.equal(isUnlocked(st, key, 2), true, 'chơi lại với kết quả kém không khóa chặng đã mở'); assert.equal(isCompleted(st, key, 1), true);
  finish(3, [true, true, false]); finish(4, [true, true, false]); assert.equal(journeyComplete(st, key), false); finish(5, [true, true, true]); assert.equal(journeyComplete(st, key), true);
  const t = totals(st, key); assert.equal(t.completed, 5); assert.equal(t.stars, 2 + 3 + 2 + 2 + 3); assert.equal(t.score, 20 + 30 + 20 + 20 + 30);
});
test('12.5 thành tích tốt nhất: không cộng dồn, thấp hơn không ghi đè (2★ → 3★ → 2★ vẫn 3★)', () => {
  const w = world(); const scope = w.scopes[0]; const key = scopeKey(scope); let st = emptyDinhToan();
  const go = (id: string, pat: boolean[]) => { const picked = pickQuestions(stagePool(w.questions, w.reg, scope, STAGES[0]).valid, rng(3)); const ans = Object.fromEntries(picked.map((x) => [x.questionId, x.correctAnswer])); st = commitRun(st, play(startRun(1, key, picked.map((x) => x.questionId), id, AT), ans, pat)); };
  go('a', [true, true, false]); assert.equal(stageBest(st, key, 1)!.bestStars, 2);
  go('b', [true, true, true]); assert.deepEqual([stageBest(st, key, 1)!.bestStars, stageBest(st, key, 1)!.bestScore, stageBest(st, key, 1)!.bestCorrect], [3, 30, 3]);
  go('c', [true, true, false]); assert.deepEqual([stageBest(st, key, 1)!.bestStars, stageBest(st, key, 1)!.bestScore], [3, 30]);
  assert.equal(stageBest(st, key, 1)!.plays, 3); assert.equal(totals(st, key).stars, 3); assert.equal(st.history.length, 3);
});
test('12.7 không ghi nhận hai lần cùng một lượt (commit lặp lại)', () => {
  const w = world(); const scope = w.scopes[0]; const key = scopeKey(scope);
  const picked = pickQuestions(stagePool(w.questions, w.reg, scope, STAGES[0]).valid, rng(1)); const ans = Object.fromEntries(picked.map((x) => [x.questionId, x.correctAnswer]));
  const run = play(startRun(1, key, picked.map((x) => x.questionId), 'same', AT), ans, [true, true, true]);
  let st = commitRun(emptyDinhToan(), run); const once = JSON.stringify(st); st = commitRun(st, run); st = commitRun(st, run); assert.equal(JSON.stringify(st), once); assert.equal(st.history.length, 1);
  assert.equal(commitRun(emptyDinhToan(), { ...run, phase: 'asking' }).history.length, 0, 'lượt chưa xong không được ghi');
});
test('12.6 ngân hàng: chỉ Approved, đúng lớp/sách/học kỳ/chủ đề/bài, đúng mức độ chặng, không trùng', () => {
  const w = world(); const [s5, s6] = w.scopes;
  for (const st of STAGES) {
    const p = stagePool(w.questions, w.reg, s5, st);
    assert.equal(p.valid.length, 5); assert.ok(p.valid.every((q) => q.sourceStatus === 'Approved' && q.grade === 5 && q.difficulty === st.level && q.lessonId === s5.lessonId && q.bookId === s5.bookId && q.semester === 1 && q.topicId === s5.topicId));
    assert.equal(new Set(p.valid.map((q) => q.questionId)).size, p.valid.length);
    const p6 = stagePool(w.questions, w.reg, s6, st); assert.ok(p6.valid.every((q) => q.grade === 6));
  }
  // phạm vi khác học kỳ / chủ đề / bài → không có câu
  assert.equal(stagePool(w.questions, w.reg, { ...s5, semester: 2 }, STAGES[0]).valid.length, 0);
  assert.equal(stagePool(w.questions, w.reg, { ...s5, topicId: 'khac' }, STAGES[0]).valid.length, 0);
  assert.equal(stagePool(w.questions, w.reg, { ...s5, lessonId: 'khac' }, STAGES[0]).valid.length, 0);
  // phạm vi rộng (cả chủ đề, hoặc cả bộ sách) vẫn không lẫn lớp khác
  const wide = stagePool(w.questions, w.reg, { grade: 5, bookId: s5.bookId }, STAGES[1]); assert.equal(wide.valid.length, 5); assert.ok(wide.valid.every((q) => q.grade === 5));
});
test('12.6 chưa duyệt (Reviewed/Draft/Rejected) không bao giờ được lấy', () => {
  const w = world(2); const s5 = w.scopes[0];
  const all = w.questions.filter((q) => q.grade === 5 && q.difficulty === 'Cơ bản');
  assert.ok(all.length >= 5 && all.filter((q) => q.sourceStatus !== 'Approved').length >= 3);
  const p = stagePool(w.questions, w.reg, s5, STAGES[1]); assert.equal(p.valid.length, 2); assert.ok(p.valid.every((q) => q.sourceStatus === 'Approved'));
  const forced = w.questions.map((q) => (q.grade === 5 && q.difficulty === 'Cơ bản' ? { ...q, sourceStatus: (['Draft', 'Reviewed', 'Rejected'] as const)[q.questionId.length % 3] } : q));
  assert.equal(stagePool(forced, w.reg, s5, STAGES[1]).valid.length, 0);
});
test('12.6/7.3 thiếu câu: báo đúng số còn thiếu; không dùng câu mức độ khác để thay', () => {
  const w = world(2); const s5 = w.scopes[0]; const p = stagePool(w.questions, w.reg, s5, STAGES[2]);
  assert.equal(p.valid.length, 2); assert.equal(p.missing, 1); assert.equal(p.needed, 3);
  assert.deepEqual(pickQuestions(p.valid, rng()), [], 'không đủ 3 câu thì không chọn');
  const none = stagePool(w.questions, w.reg, { grade: 7, bookId: 'x' }, STAGES[0]); assert.equal(none.missing, 3);
});
test('7.4 câu hỏi thiếu dữ liệu bị loại và được báo lý do', () => {
  const w = world(); const s5 = w.scopes[0];
  const bad = w.questions.map((q) => (q.grade === 5 && q.difficulty === 'Nhận biết' ? { ...q, options: q.options.slice(0, 3) } : q));
  const p = stagePool(bad, w.reg, s5, STAGES[0]); assert.equal(p.valid.length, 0); assert.equal(p.invalid.length, 5); assert.match(p.invalid[0].reason, /4 phương án/);
  const q0 = w.questions.find((q) => q.grade === 5)!;
  assert.match(questionProblem({ ...q0, explanation: ' ' })!, /lời giải/); assert.match(questionProblem({ ...q0, correctAnswer: 'E' })!, /đáp án/); assert.equal(questionProblem(q0), null);
});
test('7.3 chọn 3 câu ngẫu nhiên không trùng; tránh lặp bộ câu lượt trước khi còn đủ câu khác', () => {
  const w = world(); const pool = stagePool(w.questions, w.reg, w.scopes[0], STAGES[0]).valid;
  for (let s = 1; s < 30; s++) { const a = pickQuestions(pool, rng(s)); assert.equal(new Set(a.map((q) => q.questionId)).size, 3);
    const b = pickQuestions(pool, rng(s + 100), a.map((q) => q.questionId)); const fresh = pool.filter((q) => !a.some((x) => x.questionId === q.questionId));
    assert.ok(fresh.every((q) => b.some((x) => x.questionId === q.questionId)), 'luôn ưu tiên các câu chưa dùng ở lượt trước'); assert.equal(new Set(b.map((q) => q.questionId)).size, 3); }
  const big = world(); void big;
  const exact = pool.slice(0, 3); const again = pickQuestions(exact, rng(), exact.map((q) => q.questionId)); assert.equal(again.length, 3);
});
test('7.1 phạm vi: lưu, mô tả bằng tên, đổi phạm vi giữ thành tích cũ và bỏ lượt dở', () => {
  const w = world(); const [s5, s6] = w.scopes; let st = setScope(emptyDinhToan(), s5, AT); assert.deepEqual(st.scope, s5);
  assert.equal(describeScope(w.reg, s5).ok, true); assert.match(describeScope(w.reg, s5).text, /Lớp 5 · Thử 5 · Học kỳ 1 · Chủ đề 1\. CĐ5 · Bài 1\. Bài5/);
  const picked = pickQuestions(stagePool(w.questions, w.reg, s5, STAGES[0]).valid, rng(9)); const ans = Object.fromEntries(picked.map((x) => [x.questionId, x.correctAnswer]));
  st = commitRun(st, play(startRun(1, scopeKey(s5), picked.map((x) => x.questionId), 'x', AT), ans, [true, true, true]));
  st = { ...st, inProgress: startRun(2, scopeKey(s5), ['a', 'b', 'c'], 'y', AT) };
  st = setScope(st, s6, AT); assert.equal(st.inProgress, null); assert.equal(isUnlocked(st, scopeKey(s6), 2), false);
  st = setScope(st, s5, AT); assert.equal(isUnlocked(st, scopeKey(s5), 2), true, 'quay lại phạm vi cũ: thành tích còn nguyên');
  assert.equal(describeScope(w.reg, { grade: 9, bookId: 'x' }).ok, false);
  assert.equal(setScope(st, s5, 'khác'), st);
});
test('8 dữ liệu hỏng/thiếu được làm sạch, không làm treo; lượt dở không hợp lệ bị bỏ', () => {
  assert.deepEqual(migrateDinhToan(null), emptyDinhToan()); assert.deepEqual(migrateDinhToan({ schema: 9 }), emptyDinhToan());
  const m = migrateDinhToan({ schema: 1, scope: { grade: 'x' }, progress: { k: { '1': { bestScore: 'a' }, '9': { bestScore: 1, bestStars: 1, bestCorrect: 1 }, '2': { bestScore: 20, bestStars: 2, bestCorrect: 2, completed: true } } }, history: [1, { runId: 'r', stage: 1, correct: 2 }], inProgress: { runId: 'z' } });
  assert.equal(m.scope, null); assert.deepEqual(Object.keys(m.progress.k), ['2']); assert.equal(m.history.length, 1); assert.equal(m.inProgress, null);
  const run = startRun(3, 'k', ['a', 'b', 'c'], 'rr', AT); const ok = migrateDinhToan(JSON.parse(JSON.stringify({ ...emptyDinhToan(), inProgress: run }))); assert.deepEqual(ok.inProgress, run);
});
test('8 lưu qua kho chung (IndexedDB): tải lại không mất thành tích; ghi lỗi báo rõ, không đổi dữ liệu; không đụng lịch sử Chinh phục phép tính', async () => {
  const store = new MemoryDocStore(); const p = await initPersistence({ open: async () => store, legacy: null, builtin });
  const hist = JSON.stringify({ schema: 1, entries: [{ at: AT, lessonId: 'g4-b25', grade: 4, bookId: c4.bookId, count: 5, correct: 4, wrong: 1, score: 400 }] });
  p.storage!.setItem('math-adventure.history.v1', hist);
  const kv = createKV('math-adventure.dinhtoan.v1', emptyDinhToan, migrateDinhToan, p.storage);
  const w = world(); const key = scopeKey(w.scopes[0]); const picked = pickQuestions(stagePool(w.questions, w.reg, w.scopes[0], STAGES[0]).valid, rng(2)); const ans = Object.fromEntries(picked.map((x) => [x.questionId, x.correctAnswer]));
  assert.ok(kv.set(commitRun(setScope(kv.get(), w.scopes[0], AT), play(startRun(1, key, picked.map((x) => x.questionId), 'p1', AT), ans, [true, true, false]))).ok);
  await p.flush();
  const p2 = await initPersistence({ open: async () => store, legacy: null, builtin }); const kv2 = createKV('math-adventure.dinhtoan.v1', emptyDinhToan, migrateDinhToan, p2.storage);
  assert.equal(stageBest(kv2.get(), key, 1)!.bestStars, 2); assert.equal(p2.storage!.getItem('math-adventure.history.v1'), hist);
  store.failWrite = () => Object.assign(new Error('đầy'), { name: 'QuotaExceededError' });
  kv2.set({ ...kv2.get(), history: [] }); const f = await p2.flush(); assert.equal(f.ok, false); assert.match(p2.status().error!, /đã đầy/);
});
