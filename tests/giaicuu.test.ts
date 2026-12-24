import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { applyImport, approve, effective, emptyState, parseImport } from '../src/core/bankStore';
import { addProgram, addTopic, addLesson } from '../src/core/programs';
import { DIFFICULTIES, type Curriculum, type Program, type Question } from '../src/core/types';
import { BOSS_BADGE, BOSS_LEVELS, GC, TOTAL_LEVELS, ZONES, badgesEarned, bossExtra, bossNeedsMore, bossPool, bossUnlocked, bossWon, commitRun, crystals, emptyGiaiCuu, levelBest, levelDone, levelUnlocked, migrateGiaiCuu, pickN, runCorrect, saveRun, scopeKey, setScope, startRun, starsFor, stepRun, totals, zoneDone, zonePool, zoneUnlocked, type GiaiCuuState, type Run } from '../src/core/giaicuu';
import type { Scope } from '../src/core/dinhtoan';

const c4 = { ...(curriculumJson as Curriculum), builtin: true, subject: 'Toán' } as Program;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c4) }], c4).questions;
const AT = '2026-12-10T09:00:00.000Z';
const rng = (seed = 11) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const items = (tag: string, n: number) => ({ questions: Array.from({ length: n }, (_, i) => ({ id: `${tag}-${i}`, difficulty: DIFFICULTIES[i % 5], question: `Hỏi ${tag} ${i}?`, options: ['A', 'B', 'C', 'D'].map((id, k) => ({ id, text: `${tag}${i}${k}` })), correctAnswer: 'B', explanation: 'Vì B.', hint: 'h' })) });

/** Lớp 5 và lớp 6 (giả, chỉ để thử), mỗi lớp 1 bài, mỗi mức 8 câu; duyệt `perLevel` câu mỗi mức. */
function world(perLevel = 8) {
  let reg: Program[] = [c4]; const scopes: Scope[] = []; let st = emptyState();
  for (const g of [5, 6]) {
    const a = addProgram(reg, { grade: g, bookName: `Thử ${g}` }); if (!a.ok) throw 0; reg = a.programs;
    const t = addTopic(reg, a.id!, { semester: 1, title: `CĐ${g}` }); if (!t.ok) throw 0; reg = t.programs;
    const l = addLesson(reg, t.id!, { title: `Bài${g}` }); if (!l.ok) throw 0; reg = l.programs;
    const p = reg.find((x) => x.grade === g)!; const tp = p.topics[0];
    st = applyImport(st, parseImport(JSON.stringify(items(`g${g}`, 40)), { program: p, semester: 1 as const, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId }, effective(builtin, st), AT));
    scopes.push({ grade: g, bookId: p.bookId, semester: 1, topicId: tp.topicId, lessonId: tp.lessons[0].lessonId });
  }
  const all = effective(builtin, st); const ids: string[] = [];
  for (const g of [5, 6]) for (const d of DIFFICULTIES) ids.push(...all.filter((q) => q.grade === g && q.difficulty === d).slice(0, perLevel).map((q) => q.questionId));
  st = approve(st, all, ids, AT).state;
  return { reg, scopes, questions: effective(builtin, st) };
}
const key = 'k';
const lvRun = (n: number, id = 'r' + n) => startRun('level', n, key, ['q1', 'q2', 'q3'], id, AT);
/** Trả lời lần lượt theo mẫu đúng/sai (đáp án đúng luôn là B) rồi bấm tiếp tục. */
const play = (run: Run, pattern: boolean[], bossExtraIds: string[] = []) => {
  let r = run;
  for (const ok of pattern) {
    if (r.phase === 'done') break;
    r = stepRun(r, { type: 'answer', choice: ok ? 'B' : 'A', correctAnswer: 'B' });
    r = stepRun(r, { type: 'next', extraId: bossNeedsMore(r) ? bossExtraIds.shift() : undefined });
  }
  return r;
};
const win = (st: GiaiCuuState, n: number, pattern = [true, true, true], id = `w${n}-${Math.random()}`) => commitRun(st, play(lvRun(n, id), pattern));

test('cấu trúc: 4 vùng, mỗi vùng 3 màn, 12 màn, trùm 5 câu/5 máu/3 tim, 45 giây', () => {
  assert.equal(ZONES.length, 4); assert.equal(GC.levelsPerZone, 3); assert.equal(TOTAL_LEVELS, 12);
  assert.equal(GC.questionsPerLevel, 3); assert.equal(GC.bossQuestions, 5); assert.equal(GC.bossHp, 5); assert.equal(GC.hearts, 3); assert.equal(GC.secondsPerQuestion, 45);
  assert.deepEqual(ZONES.map((z) => z.name), ['Cổng thành thất thủ', 'Khu rừng ma thuật', 'Núi lửa Hắc Ám', 'Lâu đài Bóng Đêm']);
  assert.deepEqual(ZONES.map((z) => z.levels), [['Nhận biết'], ['Cơ bản'], ['Thông hiểu', 'Vận dụng'], ['Vận dụng', 'Vận dụng cao']]);
  assert.deepEqual([...BOSS_LEVELS], ['Vận dụng', 'Vận dụng cao']);
});

test('luật màn: bắt đầu 3 tim; đúng không mất tim; sai/hết giờ mất đúng 1 tim', () => {
  let r = lvRun(1); assert.equal(r.hearts, 3); assert.equal(r.remainingMs, 45000);
  r = stepRun(r, { type: 'answer', choice: 'B', correctAnswer: 'B' }); assert.equal(r.hearts, 3);
  r = stepRun(stepRun(r, { type: 'next' }), { type: 'answer', choice: 'C', correctAnswer: 'B' }); assert.equal(r.hearts, 2);
  r = stepRun(stepRun(r, { type: 'next' }), { type: 'tick', elapsedMs: 45000, correctAnswer: 'B' });
  assert.equal(r.hearts, 1); assert.equal(r.answers[2].timedOut, true); assert.equal(r.phase, 'feedback');
});
test('luật màn: không trả lời được sau hết giờ, không tính hai lần (bấm đúng lúc hết giờ)', () => {
  let r = lvRun(1);
  r = stepRun(r, { type: 'tick', elapsedMs: 45000, correctAnswer: 'B' });
  const after = stepRun(r, { type: 'answer', choice: 'B', correctAnswer: 'B' });
  assert.equal(after, r); assert.equal(r.hearts, 2); assert.equal(r.answers.length, 1);
  const r2 = stepRun(lvRun(1), { type: 'answer', choice: 'B', correctAnswer: 'B' });
  const t = stepRun(r2, { type: 'tick', elapsedMs: 99999, correctAnswer: 'B' });
  assert.equal(t, r2); assert.equal(t.answers.length, 1);
  const dbl = stepRun(r2, { type: 'answer', choice: 'A', correctAnswer: 'B' }); assert.equal(dbl, r2);
  assert.equal(stepRun(lvRun(1), { type: 'answer', choice: 'Z', correctAnswer: 'B' }).answers.length, 0);
});
test('luật màn: tạm dừng chặn trả lời và đồng hồ; tiếp tục giữ thời gian còn lại', () => {
  let r = stepRun(lvRun(1), { type: 'tick', elapsedMs: 10000, correctAnswer: 'B' });
  r = stepRun(r, { type: 'pause' }); const p = r;
  assert.equal(stepRun(p, { type: 'answer', choice: 'B', correctAnswer: 'B' }), p); assert.equal(stepRun(p, { type: 'tick', elapsedMs: 99999, correctAnswer: 'B' }), p);
  r = stepRun(p, { type: 'resume' }); assert.equal(r.remainingMs, 35000); assert.equal(r.index, 0);
});
test('thắng màn: đúng 3 → 3 sao 3 tim; 2 đúng → 2 sao 2 tim; 1 đúng 2 sai → vẫn qua, 1 sao 1 tim; sai 3 → thất bại 0 sao', () => {
  const cases: [boolean[], boolean, number, number][] = [[[true, true, true], true, 3, 3], [[true, false, true], true, 2, 2], [[false, true, false], true, 1, 1], [[false, false, true], true, 1, 1], [[false, false, false], false, 0, 0]];
  for (const [pat, won, stars, hearts] of cases) {
    const r = play(lvRun(1), pat); assert.equal(r.phase, 'done'); assert.equal(r.outcome, won ? 'won' : 'lost');
    assert.equal(r.hearts, hearts); assert.equal(starsFor(runCorrect(r), won), stars);
    const st = commitRun(emptyGiaiCuu(), r); assert.equal(levelDone(st, key, 1), won); assert.equal(levelBest(st, key, 1)!.bestStars, stars);
  }
  assert.equal(play(lvRun(1), [false, false, false]).answers.length, 3);
});
test('thất bại có hết tim trước khi xong: kết thúc màn ngay sau tim cuối', () => {
  const r = play(lvRun(1), [false, false, false, true]); assert.equal(r.answers.length, 3); assert.equal(r.outcome, 'lost');
});

test('thành tích tốt nhất: ưu tiên sao, rồi số câu đúng/tim; chơi lại không giảm; thua không ghi đè; không cộng dồn', () => {
  let st = win(emptyGiaiCuu(), 1, [true, false, true]);
  assert.equal(levelBest(st, key, 1)!.bestStars, 2);
  st = win(st, 1, [true, true, true]); assert.equal(levelBest(st, key, 1)!.bestStars, 3); assert.equal(levelBest(st, key, 1)!.bestHearts, 3);
  st = win(st, 1, [true, false, true]); assert.equal(levelBest(st, key, 1)!.bestStars, 3, 'thấp hơn không ghi đè');
  st = win(st, 1, [false, false, false]); const b = levelBest(st, key, 1)!;
  assert.equal(b.bestStars, 3); assert.equal(b.completed, true); assert.equal(b.plays, 4); assert.equal(totals(st, key).stars, 3);
});
test('mỗi lượt chỉ ghi một lần (runId), bấm ghi hai lần không nhân đôi', () => {
  const r = play(lvRun(1, 'same'), [true, true, true]); let st = commitRun(emptyGiaiCuu(), r);
  st = commitRun(st, r); st = commitRun(st, r);
  assert.equal(st.history.length, 1); assert.equal(levelBest(st, key, 1)!.plays, 1);
  assert.equal(commitRun(emptyGiaiCuu(), lvRun(1)).history.length, 0, 'lượt chưa xong không được ghi');
});

test('mở khóa: màn và vùng tuần tự; vùng sau mở khi xong cả 3 màn vùng trước; thua không mở', () => {
  let st = emptyGiaiCuu();
  assert.equal(levelUnlocked(st, key, 1), true); assert.equal(levelUnlocked(st, key, 2), false); assert.equal(zoneUnlocked(st, key, 2), false);
  st = win(st, 1); assert.equal(levelUnlocked(st, key, 2), true); assert.equal(levelUnlocked(st, key, 3), false);
  st = win(st, 2, [false, false, false]); assert.equal(levelUnlocked(st, key, 3), false, 'thua màn 2 không mở màn 3');
  st = win(st, 2, [false, true, false]); st = win(st, 3, [true, true, true]);
  assert.equal(zoneDone(st, key, 1), true); assert.equal(zoneUnlocked(st, key, 2), true); assert.equal(zoneUnlocked(st, key, 3), false);
  assert.equal(levelUnlocked(st, key, 5), false, 'không nhảy cóc');
});
test('pha lê: chỉ khi xong đủ 3 màn của vùng; xong vùng 1-3 đủ 3 mảnh; mở trùm khi đủ 12 màn', () => {
  let st = emptyGiaiCuu();
  st = win(st, 1); st = win(st, 2); assert.equal(crystals(st, key), 0, 'mới 2/3 màn: chưa có mảnh');
  st = win(st, 3); assert.equal(crystals(st, key), 1);
  for (let n = 4; n <= 9; n++) st = win(st, n);
  assert.equal(crystals(st, key), 3); assert.equal(bossUnlocked(st, key), false);
  for (let n = 10; n <= 11; n++) st = win(st, n);
  assert.equal(bossUnlocked(st, key), false); st = win(st, 12); assert.equal(bossUnlocked(st, key), true);
  assert.deepEqual(badgesEarned(st, key), ZONES.map((z) => z.badge));
  assert.deepEqual(st.progress[key].badges, ZONES.map((z) => z.badge));
});
test('chơi lại màn đã qua không khóa lại màn/vùng đã mở, không mất pha lê/huy hiệu', () => {
  let st = emptyGiaiCuu(); for (let n = 1; n <= 3; n++) st = win(st, n);
  st = win(st, 1, [false, false, false]); st = win(st, 3, [false, false, false]);
  assert.equal(zoneUnlocked(st, key, 2), true); assert.equal(crystals(st, key), 1); assert.ok(st.progress[key].badges.includes(ZONES[0].badge));
});

const bossRun = (id = 'b1') => startRun('boss', 0, key, ['b1', 'b2', 'b3', 'b4', 'b5'], id, AT);
test('trùm: 5 máu, 3 tim; đúng giảm 1 máu; sai/hết giờ mất 1 tim; 5 đúng → thắng', () => {
  const r0 = bossRun(); assert.equal(r0.hp, 5); assert.equal(r0.hearts, 3);
  let r = stepRun(r0, { type: 'answer', choice: 'B', correctAnswer: 'B' }); assert.equal(r.hp, 4); assert.equal(r.hearts, 3);
  r = stepRun(stepRun(r, { type: 'next' }), { type: 'answer', choice: 'A', correctAnswer: 'B' }); assert.equal(r.hp, 4); assert.equal(r.hearts, 2);
  const w = play(bossRun(), [true, true, true, true, true]); assert.equal(w.outcome, 'won'); assert.equal(w.hp, 0); assert.equal(w.hearts, 3); assert.equal(w.answers.length, 5);
});
test('trùm: có sai thì tiếp tục câu bổ sung cho đến khi trùm hết máu hoặc người chơi hết tim', () => {
  let r = play(bossRun(), [true, false, true, true, true]);
  assert.equal(r.phase, 'feedback'); assert.equal(r.hp, 1);
  assert.ok(bossNeedsMore(r)); assert.equal(stepRun(r, { type: 'next' }), r, 'chưa có câu bổ sung thì chưa chuyển');
  assert.equal(stepRun(r, { type: 'next', extraId: 'b3' }), r, 'câu đã trả lời đúng không được hỏi lại');
  r = stepRun(r, { type: 'next', extraId: 'b2' }); assert.equal(r.questionIds.length, 6); assert.equal(r.index, 5); assert.equal(r.remainingMs, 45000);
  r = stepRun(r, { type: 'answer', choice: 'B', correctAnswer: 'B' }); r = stepRun(r, { type: 'next' });
  assert.equal(r.outcome, 'won'); assert.equal(r.hearts, 2);
  const lost = play(bossRun(), [false, false, true, false], ['b1', 'b2']); assert.equal(lost.outcome, 'lost'); assert.equal(lost.hearts, 0); assert.ok(lost.hp > 0);
});
test('bossExtra: ưu tiên câu chưa gặp; hết thì chọn câu đã trả lời sai; không chọn câu đã đúng', () => {
  const { reg, scopes, questions } = world(); const pool = bossPool(questions, reg, scopes[0]).valid;
  const ids = pool.slice(0, 5).map((q) => q.questionId);
  let r = startRun('boss', 0, key, ids, 'x', AT); r = play(r, [false]);
  const e = bossExtra(pool, r, rng()); assert.ok(e && !ids.includes(e));
  const only = pool.slice(0, 5); const r2 = play(startRun('boss', 0, key, ids, 'y', AT), [false]);
  assert.equal(bossExtra(only, r2, rng()), ids[0]);
  const r3 = play(startRun('boss', 0, key, ids, 'z', AT), [true]); assert.notEqual(bossExtra(only, r3, rng()), ids[0]);
});
test('trùm: thua không mất pha lê, thành tích, màn; thắng được huy hiệu; chơi lại trùm bắt đầu 5 máu 3 tim', () => {
  let st = emptyGiaiCuu(); for (let n = 1; n <= 12; n++) st = win(st, n);
  const star = totals(st, key).stars;
  const lost = commitRun(st, play(bossRun('L1'), [false, false, false, false], ['b1', 'b2', 'b3'])); assert.equal(lost.history.at(-1)!.won, false);
  assert.equal(crystals(lost, key), 3); assert.equal(totals(lost, key).completed, 12); assert.equal(totals(lost, key).stars, star); assert.equal(bossWon(lost, key), false);
  const again = bossRun('L2'); assert.equal(again.hp, 5); assert.equal(again.hearts, 3);
  const won = commitRun(lost, play(again, [true, true, true, true, true])); assert.equal(bossWon(won, key), true); assert.ok(won.progress[key].badges.includes(BOSS_BADGE));
  const after = commitRun(won, play(bossRun('L3'), [false, false, false, false], ['b1', 'b2', 'b3'])); assert.equal(bossWon(after, key), true, 'thua sau khi thắng không thu hồi');
  assert.equal(commitRun(after, play(bossRun('L3'), [true, true, true, true, true])).history.length, after.history.length, 'trùng runId không ghi lại');
});

test('câu hỏi: đúng vùng, đúng mức, chỉ Approved; thiếu câu báo số lượng; không lấy mức khác', () => {
  const { reg, scopes, questions } = world(8); const s = scopes[0];
  const levelsIn = (zi: number) => new Set(zonePool(questions, reg, s, ZONES[zi]).valid.map((q) => q.difficulty));
  assert.deepEqual([...levelsIn(0)], ['Nhận biết']); assert.deepEqual([...levelsIn(1)], ['Cơ bản']);
  assert.deepEqual([...levelsIn(2)].sort(), ['Thông hiểu', 'Vận dụng']); assert.deepEqual([...levelsIn(3)].sort(), ['Vận dụng', 'Vận dụng cao']);
  assert.equal(zonePool(questions, reg, s, ZONES[2]).valid.length, 16); assert.equal(bossPool(questions, reg, s).valid.length, 16);
  assert.ok(zonePool(questions, reg, s, ZONES[0]).valid.every((q) => q.sourceStatus === 'Approved' && q.grade === 5 && q.lessonId === s.lessonId));
  const sparse = world(2); // mỗi mức 2 câu đã duyệt
  assert.equal(zonePool(sparse.questions, sparse.reg, sparse.scopes[0], ZONES[0]).missing, 1);
  assert.equal(zonePool(sparse.questions, sparse.reg, sparse.scopes[0], ZONES[2]).missing, 0, 'vùng 3 gộp hai mức: 4 câu');
  assert.equal(bossPool(sparse.questions, sparse.reg, sparse.scopes[0]).missing, 1, 'trùm cần 5 nhưng chỉ có 4');
  const none = world(0); assert.equal(zonePool(none.questions, none.reg, none.scopes[0], ZONES[1]).valid.length, 0);
});
test('câu hỏi: lớp/bộ sách khác không lẫn vào; câu không hợp lệ bị loại và báo lỗi', () => {
  const { reg, scopes, questions } = world(8);
  const g5 = zonePool(questions, reg, scopes[0], ZONES[0]).valid, g6 = zonePool(questions, reg, scopes[1], ZONES[0]).valid;
  assert.ok(g5.every((q) => q.grade === 5) && g6.every((q) => q.grade === 6));
  assert.equal(new Set([...g5, ...g6].map((q) => q.questionId)).size, g5.length + g6.length);
  const bad = questions.map((q) => (q.grade === 5 && q.difficulty === 'Nhận biết' && q.questionId.endsWith('-0') ? { ...q, explanation: '' } : q));
  const p = zonePool(bad, reg, scopes[0], ZONES[0]); assert.ok(p.invalid.length >= 1 && /giải thích/i.test(p.invalid[0].reason)); assert.equal(p.valid.length, 7);
});
test('chọn câu: 3 câu không trùng, tránh lượt trước khi còn đủ câu khác, ít câu thì dùng lại nhưng vẫn không trùng trong màn', () => {
  const { reg, scopes, questions } = world(8); const pool = zonePool(questions, reg, scopes[0], ZONES[0]).valid;
  const a = pickN(pool, 3, rng(1)); assert.equal(new Set(a.map((q) => q.questionId)).size, 3);
  const b = pickN(pool, 3, rng(2), a.map((q) => q.questionId)); assert.ok(b.every((q) => !a.some((x) => x.questionId === q.questionId)));
  const small = pool.slice(0, 4); const c = pickN(small, 3, rng(3), small.slice(0, 3).map((q) => q.questionId)); assert.equal(new Set(c.map((q) => q.questionId)).size, 3);
  assert.deepEqual(pickN(pool.slice(0, 2), 3, rng()), []);
  assert.equal(pickN(pool, 5, rng()).length, 5);
});

test('lưu trữ: migrate giữ dữ liệu hợp lệ, loại dữ liệu hỏng, lượt dở sai cấu trúc bị bỏ', () => {
  const run = play(lvRun(1), [true]); run.phase = 'asking'; run.index = 1;
  let st: GiaiCuuState = { ...emptyGiaiCuu(), scope: { grade: 4, bookId: 'kntt', lessonId: 'g4-b25' } };
  st = win(st, 1); st = saveRun(st, run);
  const back = migrateGiaiCuu(JSON.parse(JSON.stringify(st))); assert.deepEqual(back, { ...st, scopeSetAt: undefined });
  assert.equal(migrateGiaiCuu(null).scope, null); assert.equal(migrateGiaiCuu({ schema: 2 }).history.length, 0);
  assert.equal(migrateGiaiCuu({ ...st, inProgress: { ...run, questionIds: ['x'] } }).inProgress, null);
  assert.equal(migrateGiaiCuu({ ...st, inProgress: { ...run, index: 9 } }).inProgress, null);
  assert.equal(migrateGiaiCuu({ ...st, progress: { k: { levels: { '99': { bestStars: 1, bestCorrect: 1, bestHearts: 1 }, '1': { bestStars: 'x' } } } } }).progress.k.levels['1'], undefined);
});
test('lưu trữ: đổi phạm vi bỏ lượt dở nhưng giữ thành tích; thành tích tách theo phạm vi', () => {
  const s1: Scope = { grade: 4, bookId: 'kntt', lessonId: 'g4-b25' }, s2: Scope = { grade: 5, bookId: 'x' };
  let st = setScope(emptyGiaiCuu(), s1, AT); st = commitRun(st, play(startRun('level', 1, scopeKey(s1), ['a', 'b', 'c'], 'p1', AT), [true, true, true]));
  st = saveRun(st, lvRun(2)); st = setScope(st, s2, AT);
  assert.equal(st.inProgress, null); assert.equal(totals(st, scopeKey(s1)).completed, 1); assert.equal(totals(st, scopeKey(s2)).completed, 0);
  assert.equal(setScope(st, s2, AT), st);
});
