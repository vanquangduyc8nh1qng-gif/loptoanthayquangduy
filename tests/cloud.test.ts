import test from 'node:test';
import assert from 'node:assert/strict';
import { seedDocument, checkContent, applyPatch, publicDocument } from '../server/bank-domain';
import { diffContent, mergeContent, type CloudDocument } from '../src/core/cloudModel';
import { createCloudSync } from '../src/core/cloudSync';
import { createStore } from '../src/core/store';
import { createKV } from '../src/core/kv';
import { builtinPrograms, builtinQuestions } from '../src/core/builtins';
import { emptyCurriculum, migrateCurriculum } from '../src/core/appData';
import { emptyDinhToan, migrateDinhToan } from '../src/core/dinhtoan';
import { emptyGiaiCuu, migrateGiaiCuu } from '../src/core/giaicuu';
import { emptyThamTu, migrateThamTu } from '../src/core/thamtu';

test('shared seed passes validation, and students only receive approved questions', () => {
  const seed = seedDocument();
  assert.deepEqual(checkContent(seed), []);
  assert.ok(seed.questions.some((q) => q.sourceStatus === 'Reviewed'));
  assert.ok(publicDocument(seed).questions.every((q) => q.sourceStatus === 'Approved'));
  const q = { ...seed.questions[0], questionId: 'cloud-test', sourceStatus: 'Reviewed' as const };
  const change = { questions: [{ id: q.questionId, before: null, after: q }] };
  const saved = applyPatch(seed, change);
  assert.equal(saved.status, 200);
  assert.ok(!publicDocument(saved.document!).questions.some((x) => x.questionId === q.questionId));
  const approved = { ...q, sourceStatus: 'Approved' as const };
  const published = applyPatch(saved.document!, { questions: [{ id: q.questionId, before: q, after: approved }] });
  assert.equal(published.status, 200);
  assert.ok(publicDocument(published.document!).questions.some((x) => x.questionId === q.questionId));
  assert.equal(applyPatch(seed, { questions: [{ id: q.questionId, before: null, after: { ...q, correctAnswer: 'Z' } }] }).status, 400);
});

test('concurrent edits merge across different questions and reject conflicts on the same question', () => {
  const seed = seedDocument();
  const [a, b] = seed.questions;
  const first = { ...a, hint: 'Gợi ý đã đổi ở máy A' };
  const second = { ...b, hint: 'Gợi ý đã đổi ở máy B' };
  const one = applyPatch(seed, { questions: [{ id: a.questionId, before: a, after: first }] }).document!;
  const two = applyPatch(one, { questions: [{ id: b.questionId, before: b, after: second }] });
  assert.equal(two.status, 200);
  assert.equal(two.document!.questions.find((q) => q.questionId === a.questionId)!.hint, first.hint);
  assert.equal(two.document!.questions.find((q) => q.questionId === b.questionId)!.hint, second.hint);
  assert.equal(applyPatch(two.document!, { questions: [{ id: a.questionId, before: a, after: { ...a, hint: 'Ghi đè bản cũ' } }] }).status, 409);
  assert.equal(applyPatch(two.document!, { questions: [{ id: a.questionId, before: a, after: first }] }).status, 200);
  assert.equal(applyPatch(two.document!, { questions: [{ id: a.questionId, before: a, after: null }] }).status, 409);
});

test('client publishes, preserves offline drafts, and student refresh never alters the teacher browser bank', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  globalThis.window = new EventTarget() as unknown as Window & typeof globalThis;
  globalThis.document = { hidden: false } as Document;
  let remote = seedDocument();
  let offline = false;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    if (offline) throw new Error('Mất mạng');
    if (init?.method === 'PUT') {
      const result = applyPatch(remote, JSON.parse(init.body as string));
      if (result.document) remote = result.document;
      return new Response(JSON.stringify(result.document || result), { status: result.status });
    }
    return new Response(JSON.stringify(String(url).includes('teacher') ? remote : publicDocument(remote)));
  }) as typeof fetch;
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
  const make = (teacher: boolean) => {
    const bank = createStore(builtinQuestions, teacher ? storage : null);
    const curriculum = createKV('cur', emptyCurriculum, migrateCurriculum, teacher ? storage : null);
    const dt = createKV('dt', emptyDinhToan, migrateDinhToan, storage);
    const gc = createKV('gc', emptyGiaiCuu, migrateGiaiCuu, storage);
    const tt = createKV('tt', emptyThamTu, migrateThamTu, storage);
    const sync = createCloudSync({ teacher, bank, curriculum, dt, gc, tt, builtinPrograms, builtinQuestions, persistence: { storage } as any });
    return { bank, sync };
  };
  let teacher = make(true);
  const student = make(false);
  try {
    await teacher.sync.initialize();
    const q = teacher.bank.getQuestions()[0];
    teacher.bank.update((s) => ({ ...s, edits: { ...s.edits, [q.questionId]: { ...q, hint: 'Đã đồng bộ từ giáo viên' } } }));
    await teacher.sync.retry();
    assert.equal(teacher.sync.getStatus().phase, 'saved');
    assert.equal(remote.questions[0].hint, 'Đã đồng bộ từ giáo viên');
    const teacherStateBeforeStudent = data.get('math-adventure.bank.v1');
    await student.sync.initialize();
    assert.ok(student.bank.getQuestions().every((x) => x.sourceStatus === 'Approved'));
    assert.equal(data.get('math-adventure.bank.v1'), teacherStateBeforeStudent);
    offline = true;
    const current = teacher.bank.getQuestions()[0];
    teacher.bank.update((s) => ({ ...s, edits: { ...s.edits, [q.questionId]: { ...current, hint: 'Bản nháp khi mất mạng' } } }));
    await teacher.sync.retry();
    assert.equal(teacher.sync.getStatus().phase, 'offline');
    assert.ok(teacher.sync.hasPending());
    teacher.sync.dispose();
    teacher = make(true);
    await teacher.sync.initialize();
    assert.equal(teacher.bank.getQuestions()[0].hint, 'Bản nháp khi mất mạng');
    offline = false;
    await teacher.sync.retry();
    assert.equal(teacher.sync.getStatus().phase, 'saved');
    assert.equal(remote.questions[0].hint, 'Bản nháp khi mất mạng');
    await student.sync.retry();
    if (q.sourceStatus === 'Approved') assert.equal(student.bank.getQuestions().find((x) => x.questionId === q.questionId)!.hint, 'Bản nháp khi mất mạng');
  } finally {
    teacher.sync.dispose(); student.sync.dispose();
    globalThis.fetch = originalFetch;
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  }
});
