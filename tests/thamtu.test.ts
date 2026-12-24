import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { applyImport, approve, effective, emptyState, parseImport } from '../src/core/bankStore';
import { addProgram, addTopic, addLesson } from '../src/core/programs';
import { DIFFICULTIES, type Curriculum, type Program, type Question } from '../src/core/types';
import type { Scope } from '../src/core/dinhtoan';
import { BADGES, TT, caseBest, caseStatus, commitRun, emptyThamTu, isBetter, matchSlots, migrateThamTu, newBadges, readiness, runProblem, saveRun, setScope, slotPools, startRun, starsFor, stepRun, totals, validateCase, validateCaseSet, type CaseData, type Run, type ThamTuState } from '../src/core/thamtu';
import { CASES } from '../src/core/thamtu-cases';

const c4 = { ...(curriculumJson as Curriculum), builtin: true, subject: 'Toán' } as Program;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c4) }], c4).questions;
const AT = '2026-12-10T09:00:00.000Z';
const rng = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const items = (tag: string, n: number) => ({ questions: Array.from({ length: n }, (_, i) => ({ id: `${tag}-${i}`, difficulty: DIFFICULTIES[i % 5], question: `Hỏi ${tag} ${i}?`, options: ['A', 'B', 'C', 'D'].map((id, k) => ({ id, text: `${tag}${i}${k}` })), correctAnswer: 'B', explanation: 'Vì B.', hint: 'h' })) });
/** Fixture riêng cho kiểm thử (lớp 5 giả) – không có trong bản bàn giao. */
function world(perLevel = 8) {
  let reg: Program[] = [c4]; let st = emptyState();
  const a = addProgram(reg, { grade: 5, bookName: 'Thử 5' }); if (!a.ok) throw 0; reg = a.programs;
  const t = addTopic(reg, a.id!, { semester: 1, title: 'CĐ' }); if (!t.ok) throw 0; reg = t.programs;
  const l = addLesson(reg, t.id!, { title: 'Bài' }); if (!l.ok) throw 0; reg = l.programs;
  const p = reg.find((x) => x.grade === 5)!; const tp = p.topics[0];
  st = applyImport(st, parseImport(JSON.stringify(items('g5', 60)), { program: p, semester: 1 as const, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId }, effective(builtin, st), AT));
  const all = effective(builtin, st); const ids: string[] = [];
  for (const d of DIFFICULTIES) ids.push(...all.filter((q) => q.grade === 5 && q.difficulty === d).slice(0, perLevel).map((q) => q.questionId));
  st = approve(st, all, ids, AT).state;
  return { reg, scope: { grade: 5, bookId: p.bookId, semester: 1, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId } as Scope, questions: effective(builtin, st) };
}
const W = world();
const KEY = 'k';
const case1 = CASES[0];
function newRun(c: CaseData = case1, id = 'r1', qs = W.questions): Run {
  const pools = slotPools(qs, W.reg, W.scope, c); const m = matchSlots(pools.map((p) => p.valid), rng(3));
  assert.equal(m.size, 5);
  return startRun(c, m.assigned.map((id) => qs.find((q) => q.questionId === id)!), KEY, id, AT);
}
/** Chơi hết 5 câu theo mẫu đúng/sai (đáp án đúng luôn B), kèm bấm tiếp tục hai lần mỗi câu. */
function answers(r: Run, pattern: boolean[]): Run {
  for (const ok of pattern) {
    r = stepRun(r, { type: 'answer', choice: ok ? r.questions[r.index].correctAnswer : r.questions[r.index].options.find((o) => o.id !== r.questions[r.index].correctAnswer)!.id, at: AT });
    r = stepRun(r, { type: 'next' }); r = stepRun(r, { type: 'next' });
  }
  return r;
}
const wrongCon = (r: Run) => r.caseData.conclusions.filter((c) => !c.correct);
const finish = (pattern: boolean[], firstOk: boolean, id = 'r1', c = case1): Run => {
  let r = answers(newRun(c, id), pattern);
  if (!firstOk) { r = stepRun(r, { type: 'conclude', conclusionId: wrongCon(r)[0].id, at: AT }); r = stepRun(r, { type: 'retry' }); }
  return stepRun(r, { type: 'conclude', conclusionId: r.caseData.correctConclusionId, at: AT });
};

test('dữ liệu: đúng 10 vụ án, mỗi vụ 5 slot + 5 chứng cứ + 3 kết luận (đúng 1), đều hợp lệ và khác nhau', () => {
  assert.equal(CASES.length, 10);
  const rep = validateCaseSet(CASES); assert.deepEqual(rep.problems, []); assert.deepEqual(rep.missingOrders, []); assert.equal(rep.valid.length, 10);
  for (const c of CASES) { assert.equal(c.questionSlots.length, 5); assert.equal(c.clues.length, 5); assert.equal(c.conclusions.length, 3); assert.equal(c.conclusions.filter((x) => x.correct).length, 1); }
  assert.equal(new Set(CASES.map((c) => c.story)).size, 10); assert.equal(new Set(CASES.map((c) => c.clues[0].text)).size, 10); assert.equal(new Set(CASES.map((c) => c.title)).size, 10);
  const ids = CASES.flatMap((c) => [c.caseId, ...c.clues.map((x) => x.clueId), ...c.questionSlots.map((x) => x.slotId), ...c.conclusions.map((x) => x.id)]); assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(CASES.map((c) => c.title), ['Chiếc hộp biến mất', 'Dãy số bí ẩn', 'Dấu chân trong đêm', 'Mật mã cánh cửa', 'Bức tranh bị đánh cắp', 'Phòng thí nghiệm bí mật', 'Bản đồ kho báu', 'Ba nghi phạm', 'Căn phòng không lối thoát', 'Bí mật thành phố Tri Thức']);
});
test('validator: từ chối dữ liệu sai và báo rõ nguyên nhân (O7)', () => {
  const bad = (f: (c: CaseData) => void) => { const c = JSON.parse(JSON.stringify(case1)) as CaseData; f(c); return validateCase(c); };
  assert.ok(bad((c) => { c.caseId = ''; }).some((x) => /caseId/.test(x)));
  assert.ok(bad((c) => { c.questionSlots.pop(); }).some((x) => /5 vị trí/.test(x)));
  assert.ok(bad((c) => { c.clues.pop(); }).some((x) => /5 chứng cứ/.test(x)));
  assert.ok(bad((c) => { c.clues[1].clueId = c.clues[0].clueId; }).some((x) => /trùng/.test(x)));
  assert.ok(bad((c) => { c.questionSlots[0].clueId = 'khong-co'; }).some((x) => /liên kết/.test(x)));
  assert.ok(bad((c) => { c.conclusions.pop(); }).some((x) => /3 phương án/.test(x)));
  assert.ok(bad((c) => { c.conclusions[0].correct = true; }).some((x) => /nhiều hơn một/.test(x)));
  assert.ok(bad((c) => { c.conclusions.forEach((k) => { k.correct = false; }); }).some((x) => /không có kết luận đúng/.test(x)));
  assert.ok(bad((c) => { c.story = ''; }).some((x) => /story/.test(x)));
  assert.ok(validateCase(null).length > 0 && validateCase('x').length > 0 && validateCase({}).length > 0);
  const dupSet = validateCaseSet([CASES[0], CASES[0], CASES[1]]); assert.equal(dupSet.valid.length, 2); assert.ok(dupSet.problems[0].problems.some((x) => /trùng mã/.test(x)));
  const partial = validateCaseSet([...CASES.slice(0, 4), { ...CASES[4], clues: [] } as CaseData, ...CASES.slice(5)]); assert.equal(partial.valid.length, 9); assert.deepEqual(partial.missingOrders, [5]); assert.equal(partial.problems[0].caseId, CASES[4].caseId);
  assert.deepEqual(validateCaseSet([]).missingOrders.length, 10);
});
test('tính sao: tất cả các trường hợp (O3)', () => {
  for (const [c, want] of [[0, 0], [1, 1], [2, 1], [3, 2], [4, 2], [5, 3]] as const) assert.equal(starsFor(c, true), want, `${c} câu đúng`);
  for (let c = 0; c <= 5; c++) assert.equal(starsFor(c, false), 0);
});
test('luật câu hỏi: giữ đáp án đầu, bấm lặp không ghi thêm, chứng cứ chỉ sau phản hồi và chỉ một lần (O1)', () => {
  let r = newRun(); const q = r.questions[0]; const bad = q.options.find((o) => o.id !== q.correctAnswer)!.id;
  r = stepRun(r, { type: 'answer', choice: bad, at: AT }); const after = r;
  assert.equal(r.state, 'feedback'); assert.equal(r.answers[0].correct, false); assert.equal(r.cluesGot.length, 0, 'chưa có chứng cứ trước khi xem phản hồi');
  assert.equal(stepRun(r, { type: 'answer', choice: q.correctAnswer, at: AT }), after, 'không đổi đáp án');
  r = stepRun(r, { type: 'next' }); assert.equal(r.state, 'evidence'); assert.deepEqual(r.cluesGot, [q.clueId], 'sai vẫn nhận chứng cứ');
  const ev = r; r = stepRun(r, { type: 'next' }); assert.equal(r.index, 1); assert.equal(r.state, 'asking');
  assert.equal(stepRun(ev, { type: 'answer', choice: 'A', at: AT }), ev, 'không trả lời ở bước chứng cứ');
  let x = r; x = stepRun(x, { type: 'next' }); assert.equal(x, r, 'bấm tiếp tục khi đang hỏi không có tác dụng');
  assert.equal(stepRun(r, { type: 'answer', choice: 'Z', at: AT }), r, 'đáp án không tồn tại bị bỏ qua');
  assert.equal(stepRun(r, { type: 'conclude', conclusionId: r.caseData.correctConclusionId, at: AT }), r, 'không kết luận khi chưa đủ 5 câu');
  const r2 = stepRun(stepRun(newRun(), { type: 'answer', choice: newRun().questions[0].correctAnswer, at: AT }), { type: 'next' }); assert.equal(stepRun(r2, { type: 'next' }).index, 1);
  assert.equal(stepRun(stepRun(r2, { type: 'next' }), { type: 'next' }).index, 1, 'bấm tiếp tục nhiều lần chỉ chuyển một lần');
});
test('tạm dừng: không trả lời được khi tạm dừng; tiếp tục trở lại đúng trạng thái', () => {
  let r = newRun(); r = stepRun(r, { type: 'pause' }); const p = r;
  assert.equal(stepRun(r, { type: 'answer', choice: 'A', at: AT }), p); assert.equal(stepRun(r, { type: 'next' }), p);
  r = stepRun(r, { type: 'resume' }); assert.equal(r.paused, false); assert.equal(r.state, 'asking');
});
test('kết luận: đúng ngay lần đầu; sai rồi đúng; sai nhiều lần rồi đúng; không đổi kết quả lần đầu (O2)', () => {
  const ok = finish([true, true, true, true, true], true); assert.equal(ok.state, 'completed'); assert.equal(ok.result!.stars, 3); assert.equal(ok.result!.firstConclusionCorrect, true);
  const late = finish([true, true, true, true, true], false); assert.equal(late.state, 'completed'); assert.equal(late.result!.stars, 0); assert.equal(late.result!.firstConclusionCorrect, false); assert.equal(late.result!.attempts, 2); assert.equal(late.cluesGot.length, 5, 'không mất chứng cứ');
  let r = answers(newRun(), [true, true, true, true, true]); const [w1, w2] = wrongCon(r);
  r = stepRun(r, { type: 'conclude', conclusionId: w1.id, at: AT }); assert.equal(r.state, 'deductionFeedback');
  assert.equal(stepRun(r, { type: 'conclude', conclusionId: r.caseData.correctConclusionId, at: AT }), r, 'phải xem phản hồi và chọn lại');
  r = stepRun(r, { type: 'retry' }); assert.equal(stepRun(r, { type: 'conclude', conclusionId: w1.id, at: AT }), r, 'không chọn lại cùng phương án sai');
  r = stepRun(r, { type: 'conclude', conclusionId: w2.id, at: AT }); r = stepRun(r, { type: 'retry' });
  r = stepRun(r, { type: 'conclude', conclusionId: r.caseData.correctConclusionId, at: AT }); assert.equal(r.state, 'completed'); assert.equal(r.result!.attempts, 3); assert.equal(r.result!.stars, 0);
  assert.equal(stepRun(r, { type: 'conclude', conclusionId: w1.id, at: AT }), r, 'hoàn thành rồi không đổi nữa');
  assert.equal(stepRun(r, { type: 'next' }), r);
});
test('kết luận: 0 câu đúng + kết luận đúng = hoàn thành, 0 sao; 3-4 câu = 2 sao', () => {
  const z = finish([false, false, false, false, false], true); assert.equal(z.state, 'completed'); assert.equal(z.result!.stars, 0); assert.equal(z.cluesGot.length, 5);
  assert.equal(finish([true, false, true, true, false], true).result!.stars, 2);
  assert.equal(finish([true, false, false, false, false], true).result!.stars, 1);
});
test('mở khóa tuần tự chỉ cần hoàn thành, không cần sao (O4)', () => {
  let st = emptyThamTu(); const S = (id: string) => caseStatus(st, KEY, CASES, id);
  assert.equal(S(CASES[0].caseId), 'unlocked'); assert.equal(S(CASES[1].caseId), 'locked'); assert.equal(S(CASES[9].caseId), 'locked');
  st = commitRun(st, finish([false, false, false, false, false], true, 'a'));
  assert.equal(S(CASES[0].caseId), 'completed'); assert.equal(S(CASES[1].caseId), 'unlocked', '0 sao vẫn mở vụ sau'); assert.equal(S(CASES[2].caseId), 'locked', 'không mở nhầm nhiều vụ');
  st = commitRun(st, finish([true, true, true, true, true], true, 'b'));
  assert.equal(S(CASES[0].caseId), 'completed'); assert.equal(S(CASES[1].caseId), 'unlocked', 'chơi lại không khóa lại');
  assert.equal(caseStatus(st, KEY, CASES, 'khong-co'), 'locked');
  assert.equal(caseStatus(emptyThamTu(), KEY, CASES.slice(1), CASES[1].caseId), 'unlocked', 'vụ đầu tiên của bộ dữ liệu luôn mở');
});
test('hoàn thành cả 10 vụ mới là thắng toàn game; vụ 10 mở chưa đủ (O4)', () => {
  let st = emptyThamTu(); for (let i = 0; i < 9; i++) st = commitRun(st, finish([true, true, true, true, true], true, 'w' + i, CASES[i]));
  assert.equal(caseStatus(st, KEY, CASES, CASES[9].caseId), 'unlocked'); assert.equal(totals(st, KEY, CASES).allDone, false);
  st = commitRun(st, finish([true, true, true, true, true], true, 'w9', CASES[9])); assert.equal(totals(st, KEY, CASES).allDone, true); assert.equal(totals(st, KEY, CASES).completed, 10);
});
test('thành tích tốt nhất: tốt hơn/kém hơn/bằng, không cộng dồn (O5)', () => {
  let st = commitRun(emptyThamTu(), finish([true, true, true, false, false], true, 'a')); assert.equal(caseBest(st, KEY, case1.caseId)!.bestStars, 2);
  st = commitRun(st, finish([true, true, true, true, true], true, 'b')); assert.equal(caseBest(st, KEY, case1.caseId)!.bestStars, 3); assert.equal(totals(st, KEY, CASES).stars, 3, 'không cộng dồn');
  const best = caseBest(st, KEY, case1.caseId)!; st = commitRun(st, finish([true, false, false, false, false], false, 'c'));
  assert.deepEqual({ ...caseBest(st, KEY, case1.caseId)!, plays: 0 }, { ...best, plays: 0 }); assert.equal(caseBest(st, KEY, case1.caseId)!.plays, 3);
  st = commitRun(st, finish([true, true, true, true, true], true, 'd')); assert.equal(caseBest(st, KEY, case1.caseId)!.bestStars, 3); assert.equal(totals(st, KEY, CASES).stars, 3);
  assert.equal(isBetter({ stars: 1, correct: 2, firstOk: true }, { stars: 1, correct: 1, firstOk: true }), true);
  assert.equal(isBetter({ stars: 1, correct: 2, firstOk: true }, { stars: 1, correct: 2, firstOk: true }), false, 'bằng nhau giữ cũ');
  assert.equal(isBetter({ stars: 0, correct: 3, firstOk: true }, { stars: 0, correct: 3, firstOk: false }), true);
});
test('hoàn thành idempotent theo runId; lượt chưa hoàn thành không ghi thành tích', () => {
  const run = finish([true, true, true, true, true], true, 'x'); let st = commitRun(emptyThamTu(), run); const again = commitRun(st, run); assert.equal(again, st); assert.equal(st.history.length, 1);
  assert.equal(commitRun(emptyThamTu(), answers(newRun(), [true, true, true, true, true])).history.length, 0);
  assert.equal(commitRun(emptyThamTu(), { ...run, result: undefined }).history.length, 0);
});
test('huy hiệu: 5 huy hiệu, nhận một lần, không mất khi chơi lại (O5)', () => {
  assert.equal(BADGES.length, 5); let st = emptyThamTu(); const B = () => st.progress[KEY]?.badges ?? [];
  const before = st; st = commitRun(st, finish([true, true, false, false, false], true, 'a')); assert.deepEqual(B().sort(), ['mat-tinh', 'tap-su']); assert.deepEqual(newBadges(before, st, KEY).sort(), ['mat-tinh', 'tap-su']);
  st = commitRun(st, finish([true, true, true, true, true], true, 'b')); assert.ok(B().includes('suy-luan'));
  const n = B().length; st = commitRun(st, finish([false, false, false, false, false], false, 'c')); assert.equal(B().length, n); assert.deepEqual(newBadges(st, st, KEY), []);
  for (let i = 1; i < 5; i++) st = commitRun(st, finish([true, true, true, true, true], true, 'x' + i, CASES[i])); assert.ok(B().includes('xuat-sac')); assert.ok(!B().includes('huyen-thoai'));
  for (let i = 5; i < 10; i++) st = commitRun(st, finish([true, true, true, true, true], true, 'y' + i, CASES[i])); assert.ok(B().includes('huyen-thoai')); assert.equal(B().length, 5);
});
test('đưa câu hỏi từ ngân hàng: chỉ Approved, đúng phạm vi, đúng mức; thiếu thì báo; không lấp bằng mức khác', () => {
  const r = readiness(W.questions, W.reg, W.scope, case1); assert.equal(r.ready, true); assert.equal(r.missing, 0);
  const empty = readiness(W.questions, W.reg, { ...W.scope, lessonId: 'khong-co' }, case1); assert.equal(empty.ready, false); assert.equal(empty.missing, 5);
  const none = readiness([], W.reg, W.scope, case1); assert.equal(none.matched, 0); assert.equal(none.slots.every((s) => s.valid === 0), true);
  const thin = world(0).questions; assert.equal(readiness(thin, W.reg, W.scope, case1).ready, false);
  for (const s of slotPools(W.questions, W.reg, W.scope, case1)) assert.ok(s.valid.length > 0);
  const nb = W.questions.filter((q) => q.difficulty === 'Nhận biết'); const only = readiness(nb, W.reg, W.scope, CASES[0]); assert.ok(only.slots[0].valid > 0 && only.slots[2].valid === 0, 'slot 3 cần Cơ bản, không dùng Nhận biết thay thế');
  const dr = W.questions.map((q) => (q.difficulty === 'Cơ bản' ? { ...q, sourceStatus: 'Reviewed' as const } : q)); assert.equal(slotPools(dr, W.reg, W.scope, CASES[0])[2].valid.length, 0, 'Reviewed không được lấy');
  const broken = W.questions.map((q) => ({ ...q, explanation: '' })); assert.equal(readiness(broken, W.reg, W.scope, case1).slots[0].invalid.length > 0, true);
});
test('ghép câu: 5 câu khác nhau; vị trí tranh nhau cùng ít câu bị báo thiếu', () => {
  const q = (id: string) => ({ questionId: id }) as Question;
  const ok = matchSlots([[q('a')], [q('a'), q('b')], [q('b'), q('c')]], rng()); assert.equal(ok.size, 3); assert.equal(new Set(ok.assigned).size, 3);
  const bad = matchSlots([[q('a')], [q('a')], [q('b')]], rng()); assert.equal(bad.size, 2);
  const avoid = matchSlots([[q('a'), q('b')]], rng(), ['a']); assert.deepEqual(avoid.assigned, ['b'], 'ưu tiên câu mới');
  const small = world(1).questions; const rd = readiness(small, W.reg, W.scope, CASES[0]); assert.ok(rd.matched <= 5);
});
test('snapshot: lượt chơi giữ nội dung câu hỏi khi giáo viên sửa/xóa câu trong ngân hàng (O6, K2)', () => {
  const run = newRun(); const frozen = JSON.stringify(run); const id = run.questions[0].questionId;
  const edited = W.questions.map((q) => (q.questionId === id ? { ...q, question: 'ĐÃ SỬA', correctAnswer: 'D' } : q)).filter((q) => q.questionId !== run.questions[1].questionId);
  assert.ok(edited.length < W.questions.length);
  let r = JSON.parse(frozen) as Run; assert.equal(runProblem(r), null);
  assert.notEqual(r.questions[0].question, 'ĐÃ SỬA'); r = answers(r, [true, true, true, true, true]); assert.equal(r.state, 'deduction');
  assert.equal(r.answers.every((a) => a.correct), true);
  const r2 = JSON.parse(frozen) as Run; r2.caseData.title = 'khác'; assert.equal(r2.caseVersion, run.caseVersion);
});
test('khôi phục lượt chơi qua JSON ở từng trạng thái (tải lại giữa câu/sau trả lời/sau chứng cứ/ở kết luận)', () => {
  const rt = (r: Run) => { const s = JSON.parse(JSON.stringify(r)) as Run; assert.equal(runProblem(s), null); assert.deepEqual(s, r); return s; };
  let r = newRun(); rt(r);
  r = stepRun(r, { type: 'answer', choice: 'A', at: AT }); r = rt(r); assert.equal(r.state, 'feedback'); assert.equal(stepRun(r, { type: 'answer', choice: 'B', at: AT }), r, 'không tính điểm lần hai');
  r = stepRun(r, { type: 'next' }); r = rt(r); assert.equal(r.cluesGot.length, 1);
  r = answers(stepRun(r, { type: 'next' }), [true, true, true, true]); r = rt(r); assert.equal(r.state, 'deduction');
  r = stepRun(r, { type: 'conclude', conclusionId: wrongCon(r)[0].id, at: AT }); r = rt(r); assert.equal(r.state, 'deductionFeedback');
  r = rt(stepRun(r, { type: 'retry' })); r = rt({ ...r, paused: true }); assert.equal(rt(stepRun(r, { type: 'resume' })).paused, false);
  const done = rt(finish([true, true, true, true, true], false)); assert.equal(done.result!.stars, 0); assert.equal(done.tries[0].correct, false);
});
test('lượt chơi hỏng/không tương thích bị phát hiện, không tự hoàn thành (O7)', () => {
  const run = newRun(); const bad = (f: (r: Run) => void) => { const r = JSON.parse(JSON.stringify(run)) as Run; f(r); return runProblem(r); };
  assert.equal(runProblem(run), null);
  assert.ok(bad((r) => { (r as { schema: number }).schema = 2; }));
  assert.ok(bad((r) => { r.questions.pop(); })); assert.ok(bad((r) => { r.questions[0].options.pop(); })); assert.ok(bad((r) => { r.caseData.conclusions = []; }));
  assert.ok(bad((r) => { r.state = 'deduction'; })); assert.ok(bad((r) => { r.state = 'completed'; })); assert.ok(bad((r) => { (r as unknown as { state: string }).state = 'xyz'; }));
  assert.ok(bad((r) => { r.answers = [r.answers[0]]; r.state = 'feedback'; r.index = 0; r.answers = []; }));
  assert.ok(runProblem(null) && runProblem('x') && runProblem({}));
  const broken = JSON.parse(JSON.stringify(run)) as Run; broken.state = 'completed'; broken.result = { correct: 5, firstConclusionCorrect: true, stars: 3, clues: 5, attempts: 1, completedAt: AT };
  assert.equal(commitRun(emptyThamTu(), broken).history.length, 0, 'lượt hỏng không được ghi thành tích');
});
test('lưu trữ: migrate dữ liệu hỏng an toàn, không mở nhầm vụ án (O7)', () => {
  assert.deepEqual(migrateThamTu(null), emptyThamTu()); assert.deepEqual(migrateThamTu({ schema: 9 }), emptyThamTu()); assert.deepEqual(migrateThamTu('x'), emptyThamTu());
  const m = migrateThamTu({ schema: 1, scope: { grade: 'x' }, progress: { k: { cases: { 'hop-bien-mat': { bestStars: 'ba' }, 'day-so-bi-an': { completed: true, bestStars: 9, bestCorrect: 7, firstConclusionOk: true, plays: 2 }, '<bad>': { bestStars: 1, bestCorrect: 1 } }, badges: ['tap-su', 'lạ', 5] } }, history: [1, { runId: 'a', caseId: 'c', correct: 1 }] });
  assert.equal(m.scope, null); assert.equal(m.progress.k.cases['hop-bien-mat'], undefined); assert.equal(m.progress.k.cases['<bad>'], undefined);
  assert.equal(m.progress.k.cases['day-so-bi-an'].bestStars, 3); assert.equal(m.progress.k.cases['day-so-bi-an'].bestCorrect, 5); assert.deepEqual(m.progress.k.badges, ['tap-su']); assert.equal(m.history.length, 1);
  assert.equal(caseStatus(m, 'k', CASES, CASES[3].caseId), 'locked', 'dữ liệu thiếu không mở tràn các vụ sau');
  assert.equal(caseStatus(migrateThamTu({ schema: 1, progress: { k: { cases: {} } } }), 'k', CASES, CASES[1].caseId), 'locked', 'tiến trình rỗng không mở tràn');
  const full = commitRun(emptyThamTu(), finish([true, true, true, true, true], true, 'q')); assert.deepEqual(migrateThamTu(JSON.parse(JSON.stringify(full))), full);
  const withRun = saveRun(emptyThamTu(), newRun()); const back = migrateThamTu(JSON.parse(JSON.stringify(withRun))); assert.equal(back.inProgress!.runId, 'r1');
  const corrupt = migrateThamTu({ schema: 1, inProgress: { runId: 'z', schema: 1 } }); assert.ok(runProblem(corrupt.inProgress), 'lượt hỏng được giữ lại để báo lỗi, không tự hoàn thành');
});
test('đổi nội dung: bỏ lượt dở nhưng giữ thành tích; commit xóa lượt dở đúng runId', () => {
  let st: ThamTuState = commitRun(emptyThamTu(), finish([true, true, true, true, true], true, 'a'));
  st = saveRun(setScope(st, W.scope, AT), newRun(case1, 'live')); assert.equal(st.inProgress!.runId, 'live');
  assert.equal(setScope(st, W.scope, AT), st, 'cùng phạm vi thì không đổi');
  const other = setScope(st, { ...W.scope, grade: 6 }, AT); assert.equal(other.inProgress, null); assert.equal(Object.keys(other.progress).length, 1);
  const fin = commitRun(st, finish([true, true, true, true, true], true, 'live')); assert.equal(fin.inProgress, null);
  const keep = commitRun(st, finish([true, true, true, true, true], true, 'other')); assert.equal(keep.inProgress!.runId, 'live');
});
test('chơi lại tạo lượt mới; ưu tiên câu khác lượt trước', () => {
  const pools = slotPools(W.questions, W.reg, W.scope, case1).map((p) => p.valid); const first = matchSlots(pools, rng(1)).assigned as string[];
  const second = matchSlots(pools, rng(2), first).assigned as string[]; assert.equal(second.filter((id) => first.includes(id)).length, 0, 'đủ câu thì không lặp');
  assert.notEqual(newRun(case1, 'r1').runId, newRun(case1, 'r2').runId);
});
