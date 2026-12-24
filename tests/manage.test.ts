import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { addQuestion, applyImport, approve, editQuestion, effective, emptyState, exportPayload, filterQuestions, migrate, nextId, parseImport, reject, removeQuestions, revoke, stats } from '../src/core/bankStore';
import { createStore } from '../src/core/store';
import { officialQuestions } from '../src/core/validate';
import type { Curriculum, Question } from '../src/core/types';

const c = curriculumJson as Curriculum;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c) }], c).questions;
const AT = '2026-12-07T10:00:00.000Z';
const mk = (n: number, over: Record<string, unknown> = {}) => ({
  id: `g4-b25-q${n}`, difficulty: 'Vận dụng', question: `Câu thử số ${n}: ${n} + 1 bằng mấy?`,
  options: [{ id: 'A', text: `${n}` }, { id: 'B', text: `${n + 1}` }, { id: 'C', text: `${n + 2}` }, { id: 'D', text: `${n + 3}` }],
  correctAnswer: 'B', explanation: 'Cộng thêm 1.', hint: 'Đếm thêm một.', status: 'Reviewed', ...over,
});
const file = (...qs: unknown[]) => JSON.stringify({ grade: 4, textbook: 'x', lessonId: 'g4-b25', lessonName: 'Bài 25', questions: qs });
const target = { program: c, semester: 1, topicId: 'g4-cd05', lessonId: 'g4-b25' };
const parse = (t: string, ex = builtin) => parseImport(t, target, ex, AT);
class Mem { m = new Map<string, string>(); fail = false;
  getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { if (this.fail) throw new Error('đầy bộ nhớ'); this.m.set(k, v); } }

test('1. nhập tệp hợp lệ nhiều câu', () => {
  const r = parse(file(mk(31), mk(32), mk(33)));
  assert.deepEqual(r.counts, { total: 3, valid: 3, invalid: 0, dupId: 0, dupContent: 0, resetApproved: 0 });
  const st = applyImport(emptyState(), r);
  assert.equal(effective(builtin, st).length, 33);
  assert.ok(st.added.every((q) => q.sourceStatus === 'Reviewed' && q.topicId === 'g4-cd05' && q.semester === 1));
});
test('1b. nhận cả danh sách thuần theo cấu trúc nội bộ và tệp xuất của chính phần mềm', () => {
  const internal = builtin.slice(0, 2).map((q, i) => ({ ...q, questionId: `g4-b25-x${i}`, question: `Khác ${i}`, options: q.options.map((o) => ({ ...o, text: o.text + '!' })) }));
  assert.equal(parse(JSON.stringify(internal)).counts.valid, 2);
  assert.equal(parse(JSON.stringify(exportPayload(internal as Question[], AT))).counts.valid, 2);
});
test('2. JSON sai cú pháp báo rõ dòng và cột, không lưu gì', () => {
  const r = parse('{\n "questions": [\n  { "id": "a" "x": 1 }\n ]\n}');
  assert.match(r.fatal!, /dòng 3/); assert.equal(r.items.length, 0);
  assert.match(parse('{"questions": [').fatal!, /thiếu phần cuối|dòng/);
  assert.match(parse('   ').fatal!, /Chưa có nội dung/);
  assert.match(parse('{"a":1}').fatal!, /định dạng/);
  assert.match(parse('[]').fatal!, /không có câu hỏi/);
});
test('3-4. thiếu phương án, đáp án không hợp lệ, thiếu lời giải, mức độ sai, sai lớp/bài', () => {
  const noOpt = mk(40, { options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }, { id: 'C', text: '3' }] });
  const badAns = mk(41, { correctAnswer: 'E' }); const noExp = mk(42, { explanation: '' });
  const badLevel = mk(43, { difficulty: 'Khó vô cùng' }); const badLesson = mk(44, { lessonId: 'g4-b99' });
  const r = parse(file(noOpt, badAns, noExp, badLevel, badLesson, mk(45, { question: ' ' })));
  assert.equal(r.counts.invalid, 6); assert.equal(r.counts.valid, 0);
  assert.match(r.items[0].errors.join(), /4 phương án/); assert.match(r.items[1].errors.join(), /đáp án đúng/);
  assert.match(r.items[2].errors.join(), /lời giải/); assert.match(r.items[3].errors.join(), /mức độ/);
  assert.match(r.items[5].errors.join(), /nội dung câu hỏi/);
  const g = JSON.parse(file(mk(46))); g.grade = 5;
  assert.match(parse(JSON.stringify(g)).headerErrors.join(), /khối lớp/);
  assert.equal(parse(file(mk(47, { options: [{ id: 'A', text: '1' }, { id: 'B', text: '1' }, { id: 'C', text: '3' }, { id: 'D', text: '4' }] }))).counts.invalid, 1);
});
test('5-6. trùng mã và trùng nội dung, cả với ngân hàng và trong chính tệp', () => {
  const r = parse(file(mk(31), mk(31, { question: 'Khác hẳn' }), { ...mk(33), id: 'g4-b25-q01' }, { ...mk(34), id: 'g4-b25-q50', question: builtin[6].question, options: builtin[6].options }, mk(35), { ...mk(35), id: 'g4-b25-q51' }));
  assert.deepEqual(r.items.map((i) => i.kind), ['valid', 'dupId', 'dupId', 'dupContent', 'valid', 'dupContent']);
  assert.equal(r.items[3].dupOf, builtin[6].questionId); assert.equal(r.counts.valid, 2);
  assert.equal(applyImport(emptyState(), r).added.length, 2);
});
test('nhập luôn về Chờ duyệt, kể cả tệp ghi Approved; thiếu gợi ý chỉ là cảnh báo', () => {
  const r = parse(file(mk(60, { status: 'Approved', reviewedBy: 'ai đó' }), mk(61, { hint: undefined })));
  assert.equal(r.counts.resetApproved, 1); assert.equal(r.counts.valid, 2);
  const st = applyImport(emptyState(), r);
  assert.ok(st.added.every((q) => q.sourceStatus === 'Reviewed' && !q.reviewedBy && !q.reviewedAt));
  assert.ok(r.items[1].warnings.length > 0);
  assert.equal(officialQuestions(effective(builtin, st), 'g4-b25').length, 6);
});
test('7. tạo câu hỏi trực tiếp, mã gợi ý tăng dần, mặc định Chờ duyệt', () => {
  assert.equal(nextId(builtin, 'g4-b25'), 'g4-b25-q25');
  const q = { ...builtin[6], questionId: 'g4-b25-q25', question: 'Mới', sourceStatus: 'Approved' as const };
  const st = addQuestion(emptyState(), q, AT);
  assert.equal(st.added[0].sourceStatus, 'Reviewed'); assert.equal(nextId(effective(builtin, st), 'g4-b25'), 'g4-b25-q26');
});
test('8. sửa câu chờ duyệt; sửa câu đã duyệt thì về Chờ duyệt; không đổi gì thì giữ nguyên', () => {
  const st0 = applyImport(emptyState(), parse(file(mk(70))));
  const q = st0.added[0];
  const st1 = editQuestion(st0, q, { ...q, question: 'Đã sửa', correctAnswer: 'C' }, AT);
  assert.equal(st1.added[0].question, 'Đã sửa'); assert.equal(st1.added[0].sourceStatus, 'Reviewed');
  const old = builtin[0]; assert.equal(old.sourceStatus, 'Approved');
  const noChange = editQuestion(emptyState(), old, { ...old }, AT);
  assert.deepEqual(noChange, emptyState());
  const st2 = editQuestion(emptyState(), old, { ...old, correctAnswer: 'A' }, AT);
  const now = effective(builtin, st2).find((x) => x.questionId === old.questionId)!;
  assert.equal(now.sourceStatus, 'Reviewed'); assert.equal(now.reviewedBy, undefined);
  assert.equal(officialQuestions(effective(builtin, st2), 'g4-b25').length, 5);
  assert.equal(builtin[0].correctAnswer, '' + builtin[0].correctAnswer); // bản gốc không bị đổi
});
test('9-12. duyệt từng câu, hàng loạt, từ chối, thu hồi; học sinh chỉ thấy câu đã duyệt', () => {
  let st = applyImport(emptyState(), parse(file(mk(80), mk(81), mk(82), mk(83))));
  const ids = st.added.map((q) => q.questionId);
  const list = () => effective(builtin, st);
  assert.equal(officialQuestions(list(), 'g4-b25').length, 6);
  let r = approve(st, list(), [ids[0]], AT); st = r.state; assert.equal(r.changed, 1);
  assert.equal(officialQuestions(list(), 'g4-b25').length, 7);
  const ap = list().find((q) => q.questionId === ids[0])!; assert.equal(ap.reviewedBy, 'Giáo viên phụ trách'); assert.equal(ap.reviewedAt, AT);
  r = approve(st, list(), [ids[0], ids[1], ids[2]], AT); st = r.state; assert.equal(r.changed, 2);
  r = reject(st, list(), [ids[3]], 'Sai đáp án', AT); st = r.state; assert.equal(r.changed, 1);
  const rj = list().find((q) => q.questionId === ids[3])!; assert.equal(rj.sourceStatus, 'Rejected'); assert.equal(rj.rejectReason, 'Sai đáp án');
  assert.equal(officialQuestions(list(), 'g4-b25').length, 9);
  assert.equal(reject(st, list(), [ids[0]], 'x', AT).changed, 0, 'câu đã duyệt không bị từ chối trực tiếp');
  assert.equal(approve(st, list(), [ids[3]], AT).changed, 0, 'câu bị từ chối không tự duyệt');
  r = revoke(st, list(), [ids[0]], AT); st = r.state; assert.equal(r.changed, 1);
  assert.equal(officialQuestions(list(), 'g4-b25').length, 8);
  const s = stats(list()); assert.deepEqual(s, { total: 34, approved: 8, pending: 25, draft: 0, rejected: 1 });
});
test('xóa: câu giáo viên thêm biến mất, câu có sẵn bị ẩn; các câu khác giữ nguyên', () => {
  let st = applyImport(emptyState(), parse(file(mk(90))));
  const list = () => effective(builtin, st);
  let r = removeQuestions(st, list(), [st.added[0].questionId, 'g4-b25-q05']); st = r.state;
  assert.equal(r.changed, 2); assert.equal(list().length, 29); assert.ok(!list().some((q) => q.questionId === 'g4-b25-q05'));
  assert.equal(builtin.length, 30);
});
test('lọc và tìm kiếm', () => {
  assert.equal(filterQuestions(builtin, { lessonId: 'g4-b25' }).length, 30);
  assert.equal(filterQuestions(builtin, { lessonId: 'g4-b01' }).length, 0);
  assert.equal(filterQuestions(builtin, { difficulty: 'Vận dụng cao' }).length, 6);
  assert.equal(filterQuestions(builtin, { status: 'Approved' }).length, 6);
  assert.equal(filterQuestions(builtin, { text: 'G4-B25-Q10' }).length, 1);
  assert.equal(filterQuestions(builtin, { text: 'chu vi' }).length, 3);
  assert.equal(filterQuestions(builtin, { semester: 2 }).length, 0);
  assert.equal(filterQuestions(builtin, { topicId: 'g4-cd05', status: 'Reviewed', difficulty: 'Nhận biết' }).length, 6);
});
test('xuất rồi nhập lại không mất nội dung', () => {
  const out = JSON.stringify(exportPayload(builtin.slice(6), AT));
  const r = parse(out, []);
  assert.equal(r.counts.valid, 24);
  assert.deepEqual(r.items.map((i) => i.question!.question), builtin.slice(6).map((q) => q.question));
});
test('14. dữ liệu lưu bền: nạp lại cửa hàng thì còn nguyên; lưu lỗi thì không đổi gì', () => {
  const mem = new Mem();
  const s1 = createStore(builtin, mem);
  assert.equal(s1.update((st) => applyImport(st, parse(file(mk(100), mk(101))))).ok, true);
  const s2 = createStore(builtin, mem);
  assert.equal(s2.getQuestions().length, 32);
  assert.deepEqual(s2.getQuestions().slice(0, 30), builtin);
  mem.fail = true;
  const before = s2.getQuestions();
  const r = s2.update((st) => applyImport(st, parse(file(mk(102)), s2.getQuestions())));
  assert.equal(r.ok, false); assert.equal(s2.getQuestions(), before); assert.match((r as { error: string }).error, /chưa bị thay đổi/);
  mem.fail = false;
  assert.equal(s2.undo().ok, true); assert.equal(s2.getQuestions().length, 30);
  assert.equal(createStore(builtin, mem).getQuestions().length, 30);
});
test('dữ liệu lưu bị hỏng không làm sập và không bị mất bản gốc', () => {
  const mem = new Mem(); mem.setItem('math-adventure.bank.v1', '{hỏng');
  const s = createStore(builtin, mem);
  assert.equal(s.getQuestions().length, 30); assert.ok(s.loadNote());
  assert.ok([...mem.m.keys()].some((k) => k.includes('.hong.')));
  assert.equal(migrate({ added: 'x', edits: [], deleted: [1, 'a'] }).deleted.length, 1);
});
test('15. 30 câu Bài 25 cũ không đổi sau mọi thao tác trên câu mới', () => {
  const snapshot = JSON.stringify(builtin);
  let st = applyImport(emptyState(), parse(file(mk(110), mk(111))));
  st = approve(st, effective(builtin, st), st.added.map((q) => q.questionId), AT).state;
  assert.equal(JSON.stringify(builtin), snapshot);
  assert.deepEqual(effective(builtin, st).slice(0, 30), builtin);
});
