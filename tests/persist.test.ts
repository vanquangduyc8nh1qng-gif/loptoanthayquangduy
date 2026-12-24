import { test } from 'node:test';
import assert from 'node:assert/strict';
import curriculumJson from '../src/data/curriculum/toan4-kntt.json';
import oldJson from '../src/data/questions/toan4-mau.json';
import b25Json from '../src/data/questions/toan4-b25-24cau.json';
import { convertLessonFile, loadBank, type LessonFile } from '../src/core/bank';
import { applyImport, approve, effective, emptyState, parseImport } from '../src/core/bankStore';
import { BANK_KEY } from '../src/core/store';
import { CURRICULUM_KEY, HISTORY_KEY, SETTINGS_KEY } from '../src/core/appData';
import { MemoryDocStore } from '../src/core/docstore';
import { initPersistence, PREV_KEY, verifyMigration, readLegacy } from '../src/core/persist';
import { createStore } from '../src/core/store';
import type { Curriculum, Question } from '../src/core/types';

const c = curriculumJson as Curriculum;
const builtin = loadBank([{ name: 'a', questions: oldJson as Question[] }, { name: 'b', questions: convertLessonFile(b25Json as LessonFile, c) }], c).questions;
const AT = '2026-12-09T05:00:00.000Z';
class Mem { m = new Map<string, string>(); get length() { return this.m.size; } key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }

/** Dữ liệu cũ giống v0.6.1: 6 câu Approved cũ + 24 câu Reviewed là câu có sẵn; giáo viên đã duyệt 2 câu, thêm 3 câu, có lịch sử và cài đặt. */
function legacyV061() {
  const ls = new Mem();
  let st = emptyState();
  const all = effective(builtin, st);
  const rev = all.filter((q) => q.sourceStatus === 'Reviewed').slice(0, 2).map((q) => q.questionId);
  st = approve(st, all, rev, AT).state;
  const target = { program: c, semester: 1, topicId: 'g4-cd05', lessonId: 'g4-b25' };
  const text = JSON.stringify({ questions: [1, 2, 3].map((i) => ({ id: `g4-b25-z${i}`, difficulty: 'Cơ bản', question: `Câu thêm ${i}?`, options: ['A', 'B', 'C', 'D'].map((id, k) => ({ id, text: `${i}${k}` })), correctAnswer: 'A', explanation: 'x', hint: 'y' })) });
  st = applyImport(st, parseImport(text, target, effective(builtin, st), AT));
  ls.setItem(BANK_KEY, JSON.stringify(st));
  ls.setItem(HISTORY_KEY, JSON.stringify({ schema: 1, entries: [{ at: AT, lessonId: 'g4-b25', grade: 4, bookId: c.bookId, count: 5, correct: 4, wrong: 1, score: 420 }] }));
  ls.setItem(SETTINGS_KEY, JSON.stringify({ schema: 1, defaultCount: 5 }));
  ls.setItem(CURRICULUM_KEY, JSON.stringify({ schema: 1, programs: null }));
  ls.setItem(PREV_KEY, '');
  return { ls, st };
}
const boot = (store: MemoryDocStore, ls: Mem | null) => initPersistence({ open: async () => store, legacy: ls, builtin, now: () => AT });

test('Nhóm 1: có localStorage, chưa có IndexedDB → chuyển thành công, đối chiếu từng khóa và từng câu', async () => {
  const { ls, st } = legacyV061(); const store = new MemoryDocStore();
  const before = effective(builtin, st);
  const p = await boot(store, ls);
  assert.equal(p.info.state, 'migrated'); assert.equal(p.engine, 'memory');
  assert.equal(p.info.counts!.questionsEffective, 33); assert.equal(p.info.counts!.approved, 8); assert.equal(p.info.counts!.reviewed, 25);
  for (const k of [BANK_KEY, HISTORY_KEY, SETTINGS_KEY, CURRICULUM_KEY]) assert.equal(store.docs.get(k), ls.getItem(k), k);
  const after = effective(builtin, JSON.parse(p.storage!.getItem(BANK_KEY)!));
  assert.deepEqual(after.map((q) => [q.questionId, q.sourceStatus]), before.map((q) => [q.questionId, q.sourceStatus]));
  assert.deepEqual(after, before);
  assert.equal((store.meta.get('migration') as any).state, 'done');
});
test('Nhóm 1: dữ liệu cũ vẫn còn nguyên sau khi chuyển (không xóa localStorage)', async () => {
  const { ls } = legacyV061(); const snap = JSON.stringify([...ls.m]);
  await boot(new MemoryDocStore(), ls); assert.equal(JSON.stringify([...ls.m]), snap);
});
test('Nhóm 1: mở lại nhiều lần không chuyển lại, không nhân đôi dữ liệu', async () => {
  const { ls } = legacyV061(); const store = new MemoryDocStore();
  await boot(store, ls);
  const p2 = await boot(store, ls); assert.equal(p2.info.state, 'already');
  // giáo viên sửa dữ liệu mới rồi mở lại: dữ liệu mới không bị dữ liệu cũ ghi đè
  const bank = createStore(builtin, p2.storage); const r = bank.update((s) => ({ ...s, deleted: [...s.deleted, 'x-khong-co'] })); assert.ok(r.ok); await p2.flush();
  const p3 = await boot(store, ls); assert.equal(p3.info.state, 'already');
  assert.ok(JSON.parse(p3.storage!.getItem(BANK_KEY)!).deleted.includes('x-khong-co'));
  assert.equal(effective(builtin, JSON.parse(p3.storage!.getItem(BANK_KEY)!)).length, 33);
});
test('Nhóm 1: lỗi ghi khi chuyển → báo lỗi, dùng dữ liệu cũ, dữ liệu gốc nguyên vẹn, lần sau thử lại được', async () => {
  const { ls } = legacyV061(); const store = new MemoryDocStore(); const snap = JSON.stringify([...ls.m]);
  store.failWrite = () => new Error('giả lập: hết chỗ');
  const p = await boot(store, ls);
  assert.equal(p.info.state, 'failed'); assert.match(p.info.note, /vẫn nguyên vẹn/); assert.equal(p.engine, 'localstorage');
  assert.equal(JSON.stringify([...ls.m]), snap); assert.equal(store.docs.size, 0);
  assert.equal(effective(builtin, JSON.parse(p.storage!.getItem(BANK_KEY)!)).length, 33);
  store.failWrite = null; const p2 = await boot(store, ls); assert.equal(p2.info.state, 'migrated');
});
test('Nhóm 1: gián đoạn giữa chừng (đã ghi nhưng chưa đánh dấu hoàn tất) → lần mở sau hoàn tất, không mất, không nhân đôi', async () => {
  const { ls } = legacyV061(); const store = new MemoryDocStore();
  store.failWrite = (op, key) => (op === 'setMeta' && key === 'migration' ? new Error('mất điện') : null);
  const p = await boot(store, ls); assert.equal(p.info.state, 'failed');
  assert.equal((store.meta.get('migration') as any).state, 'started'); assert.ok(store.docs.size >= 4);
  store.failWrite = null; const p2 = await boot(store, ls);
  assert.equal(p2.info.state, 'migrated'); assert.equal(store.docs.size, readLegacy(ls).size);
  assert.equal(effective(builtin, JSON.parse(p2.storage!.getItem(BANK_KEY)!)).length, 33);
});
test('Nhóm 1: IndexedDB có dữ liệu khác dữ liệu cũ → không ghi đè bên nào, báo xung đột', async () => {
  const { ls } = legacyV061(); const store = new MemoryDocStore();
  store.docs.set(SETTINGS_KEY, JSON.stringify({ schema: 1, defaultCount: 20 }));
  const snapLs = JSON.stringify([...ls.m]);
  const p = await boot(store, ls);
  assert.equal(p.info.state, 'conflict'); assert.match(p.info.note, /KHÔNG ghi đè/);
  assert.equal(JSON.stringify([...ls.m]), snapLs); assert.equal(store.docs.get(SETTINGS_KEY), JSON.stringify({ schema: 1, defaultCount: 20 })); assert.equal(store.docs.size, 1);
});
test('Máy mới (không có dữ liệu cũ): khởi tạo sạch', async () => {
  const store = new MemoryDocStore(); const p = await boot(store, new Mem());
  assert.equal(p.info.state, 'fresh'); assert.equal((store.meta.get('migration') as any).state, 'done');
  assert.equal(effective(builtin, emptyState()).length, 30);
});
test('Nhóm 4: IndexedDB không mở được / bị chặn → dùng nơi lưu cũ, báo rõ, dữ liệu nguyên', async () => {
  const { ls } = legacyV061();
  const p = await initPersistence({ open: async () => { throw new Error('bị chặn'); }, legacy: ls, builtin });
  assert.equal(p.info.state, 'unavailable'); assert.equal(p.engine, 'localstorage'); assert.match(p.info.note, /giữ nguyên/);
  const none = await initPersistence({ open: async () => { throw new Error('x'); }, legacy: null, builtin });
  assert.equal(none.storage, null); assert.equal(none.engine, 'memory');
});
test('Nhóm 4: ghi thường ngày bị từ chối / hết dung lượng → báo lỗi dễ hiểu, flush báo thất bại, thử lại được', async () => {
  const store = new MemoryDocStore(); const p = await boot(store, null); const bank = createStore(builtin, p.storage);
  store.failWrite = (op) => (op === 'put' ? Object.assign(new Error('quota'), { name: 'QuotaExceededError' }) : null);
  assert.ok(bank.update((s) => ({ ...s, deleted: ['q-a'] })).ok);
  const f = await p.flush(); assert.equal(f.ok, false); assert.match((f as any).error, /đã đầy/); assert.match(p.status().error!, /đã đầy/);
  store.failWrite = null; const f2 = await p.flush(); assert.equal(f2.ok, true); assert.equal(p.status().error, null);
  assert.ok(JSON.parse(store.docs.get(BANK_KEY)!).deleted.includes('q-a'));
});
test('Nhóm 2: verifyMigration phát hiện mất câu, đổi trạng thái, đổi nội dung', () => {
  const { ls, st } = legacyV061(); const legacy = readLegacy(ls); const good = new Map(legacy);
  assert.equal(verifyMigration(legacy, good, builtin).ok, true);
  const bad1 = new Map(legacy); bad1.set(BANK_KEY, JSON.stringify({ ...st, added: st.added.slice(1) }));
  const r1 = verifyMigration(legacy, bad1, builtin); assert.equal(r1.ok, false); assert.ok(r1.errors.some((e) => /Mất câu|Số câu/.test(e)));
  const bad2 = new Map(legacy); bad2.set(BANK_KEY, JSON.stringify({ ...st, edits: {}, deleted: [] }));
  assert.equal(verifyMigration(legacy, bad2, builtin).ok, false);
  const bad3 = new Map(legacy); bad3.delete(HISTORY_KEY); assert.equal(verifyMigration(legacy, bad3, builtin).ok, false);
});
test('Nhóm 2: đủ 30 câu Bài 25 (6 duyệt + 24 chờ) với mã, trạng thái, nội dung giữ nguyên sau chuyển', async () => {
  const ls = new Mem(); ls.setItem(BANK_KEY, JSON.stringify(emptyState())); ls.setItem(SETTINGS_KEY, JSON.stringify({ schema: 1, defaultCount: 10 }));
  const p = await boot(new MemoryDocStore(), ls);
  const q = effective(builtin, JSON.parse(p.storage!.getItem(BANK_KEY)!)).filter((x) => x.lessonId === 'g4-b25');
  assert.equal(q.length, 30); assert.equal(q.filter((x) => x.sourceStatus === 'Approved').length, 6); assert.equal(q.filter((x) => x.sourceStatus === 'Reviewed').length, 24);
  assert.deepEqual(q, effective(builtin, emptyState()).filter((x) => x.lessonId === 'g4-b25'));
});
