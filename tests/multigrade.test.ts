import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { addProgram, addTopic, addLesson, updateProgram, updateLesson, deleteLesson, deleteProgram, parseProgramImport, playableQuestions, checkRegistry, findLessonIn, programsOfGrade, gradeReady, type Registry } from '../src/core/programs';
import { applyImport, emptyState, effective, parseImport, approve } from '../src/core/bankStore';
import { makeBackup, parseBackup, stateFromQuestions, writeAll, emptyHistory, migrateSettings, addHistory } from '../src/core/appData';
import { createKV } from '../src/core/kv';
import type { Curriculum, Program, Question } from '../src/core/types';

const c4 = { ...(curriculumJson as Curriculum), builtin: true, subject: 'Toán' } as Program;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c4) }], c4).questions;
const AT = '2026-12-09T01:00:00.000Z';
class Mem { m = new Map<string, string>(); fail = false;
  getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { if (this.fail) throw new Error('đầy'); this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }

// DỮ LIỆU GIẢ CHỈ DÙNG ĐỂ KIỂM THỬ, không phải nội dung sách giáo khoa.
function setup(grades: number[]): Registry {
  let reg: Registry = [c4];
  for (const g of grades) {
    const a = addProgram(reg, { grade: g, bookName: `Sách thử lớp ${g}` }); assert.ok(a.ok); reg = a.programs;
    const t = addTopic(reg, `${g}:${a.id!.split(':')[1]}`, { semester: 1, title: `Chủ đề thử ${g}` }); assert.ok(t.ok); reg = t.programs;
    const l = addLesson(reg, t.id!, { title: `Bài thử ${g}` }); assert.ok(l.ok); reg = l.programs;
  }
  return reg;
}
const target = (reg: Registry, g: number) => {
  const p = programsOfGrade(reg, g, true)[0]; const t = p.topics[0];
  return { program: p, semester: t.semester, topicId: t.topicId, lessonId: t.lessons[0].lessonId };
};
const qjson = (n: number, extra: Record<string, unknown> = {}, tag = '') => qj(n, extra, tag);
const qj = (n: number, extra: Record<string, unknown> = {}, tag = '') => JSON.stringify({ questions: Array.from({ length: n }, (_, i) => ({
  id: `x${tag.trim()}${i}`, difficulty: 'Cơ bản', question: `Hỏi thử ${tag}${i} cộng ${i}?`,
  options: ['A', 'B', 'C', 'D'].map((id, k) => ({ id, text: String(i + k) })), correctAnswer: 'A', explanation: 'Giải thích.', hint: 'Gợi ý.' })), ...extra });

test('mã bài học duy nhất, không dùng chung giữa các lớp', () => {
  const reg = setup([3, 5, 6, 7, 8, 9]);
  assert.deepEqual(checkRegistry(reg), []);
  const ids = reg.flatMap((p) => p.topics.flatMap((t) => t.lessons.map((l) => l.lessonId)));
  assert.equal(new Set(ids).size, ids.length);
  const last = ids[ids.length - 1]; assert.ok(findLessonIn(reg, last)!.program.grade === 9);
});
test('lớp chưa thiết lập thì chưa sẵn sàng; lớp 4 có dữ liệu', () => {
  const reg = setup([5]);
  assert.equal(gradeReady(reg, 5), true); assert.equal(gradeReady(reg, 6), false); assert.equal(gradeReady(reg, 4), true);
});
test('thêm nhiều bộ sách cho một lớp; ẩn bộ sách không mất câu hỏi', () => {
  let reg = setup([5]);
  const a = addProgram(reg, { grade: 5, bookName: 'Sách khác' }); assert.ok(a.ok); reg = a.programs;
  assert.equal(programsOfGrade(reg, 5).length, 2);
  const key = `5:${reg.find((p) => p.bookName === 'Sách thử lớp 5')!.bookId}`;
  const h = updateProgram(reg, key, { hidden: true }, builtin); assert.ok(h.ok);
  assert.equal(programsOfGrade(h.programs, 5).length, 1);
  assert.equal(builtin.length, 30);
});
test('không xóa bài/bộ sách đang có câu hỏi; xóa được khi trống', () => {
  assert.equal(deleteLesson([c4], 'g4-b25', builtin).ok, false);
  assert.equal(deleteProgram([c4], '4:' + c4.bookId, builtin).ok, false);
  const reg = setup([6]); const l = programsOfGrade(reg, 6)[0].topics[0].lessons[0];
  assert.equal(deleteLesson(reg, l.lessonId, builtin).ok, true);
});
test('đổi mã bài bị chặn khi đã có câu hỏi', () => {
  assert.equal(updateLesson([c4], 'g4-b25', { id: 'g4-b99' }, builtin).ok, false);
});
test('nhập mục lục JSON cho lớp 7, 8, 9 (dữ liệu thử)', () => {
  let reg: Registry = [c4];
  for (const g of [7, 8, 9]) {
    const r = parseProgramImport(JSON.stringify({ grade: g, bookName: `Thử ${g}`, topics: [{ semester: 1, title: 'A', lessons: [{ title: 'a1' }, { title: 'a2' }] }, { semester: 2, title: 'B', lessons: [{ title: 'b1' }] }] }), reg);
    assert.ok(r.programs, JSON.stringify(r)); assert.equal(r.summary!.lessons, 3); reg = r.programs!;
  }
  assert.deepEqual(checkRegistry(reg), []);
  assert.match(parseProgramImport('{"grade":5', reg).fatal!, /JSON/);
});
test('nhập câu hỏi theo lớp 5, 6, 8; mỗi lớp vào đúng bài, bản cũ không mất', () => {
  const reg = setup([5, 6, 8]); let st = emptyState();
  for (const g of [5, 6, 8]) {
    const r = parseImport(qjson(3, {}, 'lop' + g + ' '), target(reg, g), effective(builtin, st), AT);
    assert.equal(r.counts.valid, 3, JSON.stringify(r.items.map((i) => i.errors))); st = applyImport(st, r);
    assert.ok(st.added.filter((q) => q.grade === g).every((q) => q.lessonId === target(reg, g).lessonId && q.sourceStatus === 'Reviewed'));
  }
  assert.equal(effective(builtin, st).length, 30 + 9);
});
test('sai mã bài / sai lớp / sai sách / sai học kỳ bị từ chối, không tự chuyển', () => {
  const reg = setup([5, 6]); const t5 = target(reg, 5);
  const bad = (extra: Record<string, unknown>) => parseImport(qjson(1, extra), t5, builtin, AT);
  const t6 = target(reg, 6);
  assert.ok(bad({ curriculum: { lessonId: t6.lessonId } }).headerErrors.length || bad({ curriculum: { lessonId: t6.lessonId } }).counts.valid === 0);
  assert.ok(bad({ curriculum: { grade: 6 } }).headerErrors.length > 0);
  assert.ok(bad({ curriculum: { bookId: 'khac' } }).headerErrors.length > 0);
  assert.ok(bad({ curriculum: { semester: 2 } }).headerErrors.length > 0);
});
test('thiếu đáp án / thiếu phương án / trùng mã trong tệp báo lỗi từng câu', () => {
  const reg = setup([5]); const t = target(reg, 5);
  const d = JSON.parse(qjson(3)); delete d.questions[0].correctAnswer; d.questions[1].options = d.questions[1].options.slice(0, 3); d.questions[2].id = 'x0';
  const r = parseImport(JSON.stringify(d), t, builtin, AT);
  assert.equal(r.counts.invalid, 2); assert.ok(r.items[0].errors.length && r.items[1].errors.length);
});
test('chỉ câu Approved của đúng bài mới vào trò chơi; không lẫn lớp', () => {
  const reg = setup([5, 6]); let st = emptyState();
  for (const g of [5, 6]) st = applyImport(st, parseImport(qjson(4, {}, 'lop' + g + ' '), target(reg, g), effective(builtin, st), AT));
  let all = effective(builtin, st);
  const t5 = target(reg, 5), t6 = target(reg, 6);
  assert.equal(playableQuestions(all, reg, t5.lessonId).length, 0);
  const ids5 = all.filter((q) => q.lessonId === t5.lessonId).slice(0, 2).map((q) => q.questionId);
  st = approve(st, all, ids5, AT).state; all = effective(builtin, st);
  const p5 = playableQuestions(all, reg, t5.lessonId);
  assert.equal(p5.length, 2); assert.ok(p5.every((q) => q.grade === 5 && q.lessonId === t5.lessonId));
  assert.equal(playableQuestions(all, reg, t6.lessonId).length, 0);
  assert.equal(playableQuestions(all, reg, 'g4-b25').length, 6);
});
test('chương trình bị ẩn thì không có câu chơi, câu hỏi vẫn còn', () => {
  const r = updateProgram([c4], `4:${c4.bookId}`, { hidden: true }, builtin); assert.ok(r.ok);
  assert.equal(playableQuestions(builtin, r.programs, 'g4-b25').length, 0); assert.equal(builtin.length, 30);
});
test('sao lưu → khôi phục: đủ chương trình, câu hỏi, lịch sử', () => {
  const reg = setup([5]); let st = emptyState();
  st = applyImport(st, parseImport(qjson(3), target(reg, 5), builtin, AT));
  const qs = effective(builtin, st);
  const h = addHistory(emptyHistory(), { at: AT, lessonId: 'g4-b25', grade: 4, bookId: c4.bookId, count: 5, correct: 4, wrong: 1, score: 400 });
  const text = JSON.stringify(makeBackup({ version: 't', at: AT, programs: reg, questions: qs, history: h }));
  const rep = parseBackup(text);
  assert.deepEqual(rep.errors, []); assert.equal(rep.counts!.questions, 33); assert.equal(rep.counts!.history, 1);
  const back = effective(builtin, stateFromQuestions(builtin, rep.backup!.questions));
  assert.deepEqual(back, qs);
});
test('tệp sao lưu hỏng bị từ chối trước khi khôi phục', () => {
  assert.ok(parseBackup('{x').fatal); assert.ok(parseBackup('{"app":"khac"}').fatal);
  const reg = setup([5]); const b = makeBackup({ version: 't', at: AT, programs: reg, questions: [{ ...builtin[0], lessonId: 'khong-co' }], history: emptyHistory() });
  const rep = parseBackup(JSON.stringify(b)); assert.ok(rep.errors.length > 0);
});
test('ghi nhiều kho: lỗi giữa chừng thì trả về như cũ', () => {
  const m = new Mem(); m.setItem('a', '"1"'); m.setItem('b', '"2"');
  let n = 0; const s = { getItem: (k: string) => m.getItem(k), removeItem: (k: string) => m.removeItem(k), setItem: (k: string, v: string) => { if (++n === 2 && v === '"Y"') throw new Error('đầy'); m.setItem(k, v); } };
  const r = writeAll(s, [['a', 'X'], ['b', 'Y']]); assert.equal(r.ok, false);
  assert.equal(m.getItem('a'), '"1"'); assert.equal(m.getItem('b'), '"2"');
});
test('kho riêng: lưu chương trình rồi nạp lại còn nguyên; lưu lỗi không đổi gì', () => {
  const m = new Mem(); const mk = () => createKV('k', () => ({ schema: 1 as const, programs: null as Program[] | null }), (r: any) => (r && Array.isArray(r.programs) ? r : { schema: 1 as const, programs: null }), m as any);
  const a = mk(); const reg = setup([5]); assert.ok(a.set({ schema: 1, programs: reg }).ok);
  assert.equal(mk().get().programs!.length, reg.length);
  m.fail = true; assert.equal(a.set({ schema: 1, programs: [] }).ok, false); assert.equal(a.get().programs!.length, reg.length);
});
test('cài đặt cũ/thiếu được nâng cấp an toàn', () => {
  assert.equal(migrateSettings(null).defaultCount, 10); assert.equal(migrateSettings({ defaultCount: 5 }).defaultCount, 5);
});

test('v0.6 Phần VII: chương trình mới mặc định Chưa đối chiếu; sửa mục lục đã xác minh thì tự về Chưa đối chiếu và có cảnh báo', () => {
  const a = addProgram([c4], { grade: 5, bookName: 'Thử' }); assert.ok(a.ok); assert.equal(a.programs.find((p) => p.grade === 5)!.verified, false);
  const t = addTopic(a.programs, a.id!, { semester: 1, title: 'A' }); assert.ok(t.ok && !t.warning);
  const l = addLesson(t.programs, t.id!, { title: 'a' }); assert.ok(l.ok);
  const v = updateProgram(l.programs, a.id!, { verified: true }, []); assert.ok(v.ok); assert.equal(v.programs.find((p) => p.grade === 5)!.verified, true);
  const hidden = updateLesson(v.programs, l.id!, { hidden: true }, []); assert.ok(hidden.ok && !hidden.warning); assert.equal(hidden.programs.find((p) => p.grade === 5)!.verified, true);
  const edit = updateLesson(v.programs, l.id!, { title: 'đổi tên' }, []); assert.ok(edit.ok); assert.ok(edit.warning);
  assert.equal(edit.programs.find((p) => p.grade === 5)!.verified, false);
  const add = addLesson(v.programs, t.id!, { title: 'b' }); assert.ok(add.ok && add.warning);
});
test('v0.6 Phần VII: JSON sai kiểu dữ liệu bị chặn', () => {
  const reg = setup([5]); const t = target(reg, 5);
  const d = JSON.parse(qjson(4, {}, 'k')); d.questions[0].question = 123; d.questions[1].id = 'có dấu cách'; d.questions[2].semester = 3; d.questions[3].grade = 'năm';
  const r = parseImport(JSON.stringify(d), t, builtin, AT);
  assert.equal(r.counts.valid, 0); assert.equal(r.counts.invalid, 4);
});
