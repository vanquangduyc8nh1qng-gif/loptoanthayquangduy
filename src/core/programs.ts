import { DEFAULT_GRADES, type Program, type Question, type Semester, type Topic, type Lesson } from './types';

export type Registry = Program[];
export type Edit = { ok: true; programs: Registry; id?: string; warning?: string } | { ok: false; error: string };
const fail = (error: string): Edit => ({ ok: false, error });
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;

export const programKey = (p: Pick<Program, 'grade' | 'bookId'>) => `${p.grade}:${p.bookId}`;
export const findProgram = (reg: Registry, grade: number, bookId: string) => reg.find((p) => p.grade === grade && p.bookId === bookId);
export const gradesOf = (reg: Registry) => [...new Set([...DEFAULT_GRADES, ...reg.map((p) => p.grade)])].sort((a, b) => a - b);
export const programsOfGrade = (reg: Registry, grade: number, includeHidden = false) => reg.filter((p) => p.grade === grade && (includeHidden || !p.hidden));
export const hasContent = (p: Program) => p.topics.some((t) => t.lessons.length > 0);

export function findTopicIn(reg: Registry, topicId: string) {
  for (const program of reg) { const topic = program.topics.find((t) => t.topicId === topicId); if (topic) return { program, topic }; }
  return undefined;
}
export function findLessonIn(reg: Registry, lessonId: string) {
  for (const program of reg) for (const topic of program.topics) {
    const lesson = topic.lessons.find((l) => l.lessonId === lessonId);
    if (lesson) return { program, topic, lesson };
  }
  return undefined;
}
export const visibleTopics = (p: Program, semester: Semester) => p.topics.filter((t) => t.semester === semester && !t.hidden && t.lessons.some((l) => !l.hidden));
export const visibleLessons = (t: Topic) => t.lessons.filter((l) => !l.hidden);
export const lessonVisible = (f: { program: Program; topic: Topic; lesson: Lesson }) => !f.program.hidden && !f.topic.hidden && !f.lesson.hidden;
/** Học sinh chỉ thấy khối lớp có ít nhất một chương trình đang dùng và có bài học. */
export const gradeReady = (reg: Registry, grade: number) => programsOfGrade(reg, grade).some((p) => p.topics.some((t) => !t.hidden && visibleLessons(t).length > 0));

/** Câu hỏi dành cho trò chơi của một bài: đúng bài, đúng khối lớp và bộ sách của bài đó, đã được duyệt. */
export function playableQuestions(questions: Question[], reg: Registry, lessonId: string): Question[] {
  const f = findLessonIn(reg, lessonId);
  if (!f || !lessonVisible(f)) return [];
  return questions.filter((q) => q.lessonId === lessonId && q.grade === f.program.grade && q.bookId === f.program.bookId
    && q.topicId === f.topic.topicId && q.sourceStatus === 'Approved');
}

export const countBy = (questions: Question[], pick: (q: Question) => string) => {
  const m = new Map<string, number>(); questions.forEach((q) => m.set(pick(q), (m.get(pick(q)) ?? 0) + 1)); return m;
};

/* ---------- Mã định danh ---------- */
export const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12);
const pad = (n: number) => String(n).padStart(2, '0');
const allTopicIds = (reg: Registry) => new Set(reg.flatMap((p) => p.topics.map((t) => t.topicId)));
const allLessonIds = (reg: Registry) => new Set(reg.flatMap((p) => p.topics.flatMap((t) => t.lessons.map((l) => l.lessonId))));
const unique = (base: string, taken: Set<string>) => { let id = base, i = 2; while (taken.has(id)) id = `${base}-${i++}`; return id; };

/** Kiểm tra toàn bộ chương trình: mã không trùng giữa các chương trình, tên không trống. */
export function checkRegistry(reg: Registry): string[] {
  const errs: string[] = []; const keys = new Set<string>(); const tops = new Set<string>(); const less = new Set<string>();
  if (!Array.isArray(reg)) return ['Dữ liệu chương trình học không phải một danh sách.'];
  for (const p of reg) {
    const where = `Chương trình lớp ${p?.grade} "${p?.bookName}"`;
    if (!p || !Number.isInteger(p.grade) || p.grade < 1 || p.grade > 12) { errs.push(`${where}: khối lớp không hợp lệ.`); continue; }
    if (typeof p.bookId !== 'string' || !ID_RE.test(p.bookId)) errs.push(`${where}: mã bộ sách không hợp lệ.`);
    if (typeof p.bookName !== 'string' || !p.bookName.trim()) errs.push(`${where}: thiếu tên bộ sách.`);
    if (keys.has(programKey(p))) errs.push(`${where}: trùng khối lớp và bộ sách.`);
    keys.add(programKey(p));
    if (!Array.isArray(p.topics)) { errs.push(`${where}: thiếu danh sách chủ đề.`); continue; }
    for (const t of p.topics) {
      if (tops.has(t.topicId)) errs.push(`${where}: mã chủ đề ${t.topicId} bị trùng với chương trình khác.`);
      tops.add(t.topicId);
      if (t.semester !== 1 && t.semester !== 2) errs.push(`${where}: chủ đề "${t.title}" có học kỳ không hợp lệ.`);
      if (!String(t.title ?? '').trim()) errs.push(`${where}: có chủ đề thiếu tên.`);
      for (const l of t.lessons ?? []) {
        if (less.has(l.lessonId)) errs.push(`${where}: mã bài học ${l.lessonId} bị trùng.`);
        less.add(l.lessonId);
        if (!String(l.title ?? '').trim()) errs.push(`${where}: có bài học thiếu tên.`);
      }
    }
  }
  return errs;
}

/* ---------- Thay đổi chương trình (hàm thuần, trả về danh sách mới hoặc lỗi) ---------- */
const mapProgram = (reg: Registry, key: string, fn: (p: Program) => Program) => reg.map((p) => (programKey(p) === key ? fn(p) : p));
const used = (questions: Question[], f: (q: Question) => boolean) => questions.some(f);

export function addProgram(reg: Registry, a: { grade: number; bookName: string; bookId?: string; subject?: string }): Edit {
  const name = a.bookName.trim();
  if (!Number.isInteger(a.grade) || a.grade < 1 || a.grade > 12) return fail('Khối lớp phải từ 1 đến 12.');
  if (!name) return fail('Hãy nhập tên bộ sách.');
  const taken = new Set(reg.filter((p) => p.grade === a.grade).map((p) => p.bookId));
  let bookId = (a.bookId ?? slugify(name)) || 'sach';
  if (!ID_RE.test(bookId)) return fail('Mã bộ sách chỉ gồm chữ thường không dấu, số và dấu gạch ngang.');
  if (a.bookId && taken.has(bookId)) return fail(`Khối lớp ${a.grade} đã có bộ sách mã "${bookId}".`);
  bookId = a.bookId ? bookId : unique(bookId, taken);
  if (reg.some((p) => p.grade === a.grade && p.bookName.trim().toLowerCase() === name.toLowerCase())) return fail(`Lớp ${a.grade} đã có bộ sách tên "${name}".`);
  const program: Program = { bookId, bookName: name, grade: a.grade, verified: false, topics: [], subject: a.subject?.trim() || 'Toán' };
  return { ok: true, programs: [...reg, program], id: programKey(program) };
}
export function updateProgram(reg: Registry, key: string, patch: { bookName?: string; bookId?: string; hidden?: boolean; verified?: boolean }, questions: Question[]): Edit {
  const p = reg.find((x) => programKey(x) === key); if (!p) return fail('Không tìm thấy chương trình.');
  if (patch.bookName !== undefined && !patch.bookName.trim()) return fail('Tên bộ sách không được để trống.');
  if (patch.bookId !== undefined && patch.bookId !== p.bookId) {
    if (!ID_RE.test(patch.bookId)) return fail('Mã bộ sách chỉ gồm chữ thường không dấu, số và dấu gạch ngang.');
    if (used(questions, (q) => q.grade === p.grade && q.bookId === p.bookId)) return fail('Bộ sách này đã có câu hỏi nên không đổi được mã.');
    if (findProgram(reg, p.grade, patch.bookId)) return fail('Mã bộ sách này đã được dùng trong cùng khối lớp.');
  }
  const next = { ...p, ...(patch.bookName !== undefined ? { bookName: patch.bookName.trim() } : {}), ...(patch.bookId !== undefined ? { bookId: patch.bookId } : {}),
    ...(patch.hidden !== undefined ? { hidden: patch.hidden } : {}), ...(patch.verified !== undefined ? { verified: patch.verified } : {}) };
  const res: Edit = { ok: true, programs: mapProgram(reg, key, () => next), id: programKey(next) };
  return patch.verified === undefined ? guardVerified(reg, res) : res;
}
export function deleteProgram(reg: Registry, key: string, questions: Question[]): Edit {
  const p = reg.find((x) => programKey(x) === key); if (!p) return fail('Không tìm thấy chương trình.');
  if (p.builtin) return fail('Chương trình có sẵn của phần mềm không xóa được. Có thể ẩn đi.');
  if (used(questions, (q) => q.grade === p.grade && q.bookId === p.bookId)) return fail('Chương trình đã có câu hỏi nên không xóa được. Hãy ẩn đi để giữ dữ liệu.');
  return { ok: true, programs: reg.filter((x) => x !== p) };
}

function addTopicRaw(reg: Registry, key: string, a: { semester: Semester; title: string; number?: number }): Edit {
  const p = reg.find((x) => programKey(x) === key); if (!p) return fail('Không tìm thấy chương trình.');
  if (!a.title.trim()) return fail('Hãy nhập tên chủ đề.');
  if (a.semester !== 1 && a.semester !== 2) return fail('Học kỳ phải là 1 hoặc 2.');
  const number = a.number ?? Math.max(0, ...p.topics.map((t) => t.number)) + 1;
  const topicId = unique(`g${p.grade}-${p.bookId}-cd${pad(number)}`, allTopicIds(reg));
  const topic: Topic = { topicId, number, semester: a.semester, title: a.title.trim(), lessons: [] };
  return { ok: true, programs: mapProgram(reg, key, (x) => ({ ...x, topics: [...x.topics, topic] })), id: topicId };
}
function updateTopicRaw(reg: Registry, topicId: string, patch: { title?: string; number?: number; semester?: Semester; hidden?: boolean; id?: string }, questions: Question[]): Edit {
  const f = findTopicIn(reg, topicId); if (!f) return fail('Không tìm thấy chủ đề.');
  const has = used(questions, (q) => q.topicId === topicId);
  if (patch.title !== undefined && !patch.title.trim()) return fail('Tên chủ đề không được để trống.');
  if (patch.semester !== undefined && patch.semester !== f.topic.semester && has) return fail('Chủ đề đã có câu hỏi nên không đổi học kỳ được.');
  if (patch.id !== undefined && patch.id !== topicId) {
    if (!ID_RE.test(patch.id)) return fail('Mã chỉ gồm chữ thường không dấu, số và dấu gạch ngang.');
    if (has) return fail('Chủ đề đã có câu hỏi nên không đổi mã được.');
    if (allTopicIds(reg).has(patch.id)) return fail('Mã chủ đề này đã được dùng.');
  }
  const { id, ...rest } = patch;
  const next: Topic = { ...f.topic, ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)), ...(id ? { topicId: id } : {}) } as Topic;
  if (patch.title !== undefined) next.title = patch.title.trim();
  return { ok: true, programs: mapProgram(reg, programKey(f.program), (p) => ({ ...p, topics: p.topics.map((t) => (t.topicId === topicId ? next : t)) })) };
}
function deleteTopicRaw(reg: Registry, topicId: string, questions: Question[]): Edit {
  const f = findTopicIn(reg, topicId); if (!f) return fail('Không tìm thấy chủ đề.');
  if (f.program.builtin || used(questions, (q) => q.topicId === topicId)) return fail('Chủ đề này có sẵn hoặc đã có câu hỏi nên không xóa được. Hãy ẩn đi để giữ dữ liệu.');
  return { ok: true, programs: mapProgram(reg, programKey(f.program), (p) => ({ ...p, topics: p.topics.filter((t) => t.topicId !== topicId) })) };
}

function addLessonRaw(reg: Registry, topicId: string, a: { title: string; number?: number; knowledgePoints?: string[] }): Edit {
  const f = findTopicIn(reg, topicId); if (!f) return fail('Không tìm thấy chủ đề.');
  if (!a.title.trim()) return fail('Hãy nhập tên bài học.');
  const number = a.number ?? Math.max(0, ...f.program.topics.flatMap((t) => t.lessons.map((l) => l.number))) + 1;
  const lessonId = unique(`g${f.program.grade}-${f.program.bookId}-b${pad(number)}`, allLessonIds(reg));
  const lesson: Lesson = { lessonId, number, title: a.title.trim(), ...(a.knowledgePoints?.length ? { knowledgePoints: a.knowledgePoints } : {}) };
  return { ok: true, programs: mapProgram(reg, programKey(f.program), (p) => ({ ...p, topics: p.topics.map((t) => (t.topicId === topicId ? { ...t, lessons: [...t.lessons, lesson] } : t)) })), id: lessonId };
}
function updateLessonRaw(reg: Registry, lessonId: string, patch: { title?: string; number?: number; hidden?: boolean; knowledgePoints?: string[]; id?: string }, questions: Question[]): Edit {
  const f = findLessonIn(reg, lessonId); if (!f) return fail('Không tìm thấy bài học.');
  if (patch.title !== undefined && !patch.title.trim()) return fail('Tên bài học không được để trống.');
  if (patch.id !== undefined && patch.id !== lessonId) {
    if (!ID_RE.test(patch.id)) return fail('Mã chỉ gồm chữ thường không dấu, số và dấu gạch ngang.');
    if (used(questions, (q) => q.lessonId === lessonId)) return fail('Bài học đã có câu hỏi nên không đổi mã được.');
    if (allLessonIds(reg).has(patch.id)) return fail('Mã bài học này đã được dùng.');
  }
  const { id, ...rest } = patch;
  const next: Lesson = { ...f.lesson, ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)), ...(id ? { lessonId: id } : {}) } as Lesson;
  if (patch.title !== undefined) next.title = patch.title.trim();
  if (next.knowledgePoints && !next.knowledgePoints.length) delete next.knowledgePoints;
  return { ok: true, programs: mapProgram(reg, programKey(f.program), (p) => ({ ...p, topics: p.topics.map((t) => (t.topicId === f.topic.topicId ? { ...t, lessons: t.lessons.map((l) => (l.lessonId === lessonId ? next : l)) } : t)) })) };
}
function deleteLessonRaw(reg: Registry, lessonId: string, questions: Question[]): Edit {
  const f = findLessonIn(reg, lessonId); if (!f) return fail('Không tìm thấy bài học.');
  if (f.program.builtin || used(questions, (q) => q.lessonId === lessonId)) return fail('Bài học này có sẵn hoặc đã có câu hỏi nên không xóa được. Hãy ẩn đi để giữ dữ liệu.');
  return { ok: true, programs: mapProgram(reg, programKey(f.program), (p) => ({ ...p, topics: p.topics.map((t) => (t.topicId === f.topic.topicId ? { ...t, lessons: t.lessons.filter((l) => l.lessonId !== lessonId) } : t)) })) };
}


/** Mục lục đã đối chiếu mà bị sửa nội dung (tên, chủ đề, bài, học kỳ) thì tự trở về "Chưa đối chiếu" và có cảnh báo. Ẩn/hiện không tính là sửa nội dung. */
const shape = (p: Program) => JSON.stringify([p.bookName, p.topics.map((t) => [t.topicId, t.number, t.semester, t.title, t.lessons.map((l) => [l.lessonId, l.number, l.title, l.knowledgePoints ?? []])])]);
export const UNVERIFY_WARNING = 'Mục lục này đã được đối chiếu với sách giáo khoa. Sau khi sửa, phần mềm đã chuyển lại thành “Chưa đối chiếu”. Thầy/cô cần xác nhận lại.';
export function guardVerified(before: Registry, r: Edit): Edit {
  if (!r.ok) return r;
  let warn = false;
  const programs = r.programs.map((p) => {
    const b = before.find((x) => programKey(x) === programKey(p)) ?? before.find((x) => x.grade === p.grade && x.bookId === p.bookId);
    if (b && b.verified && p.verified && shape(b) !== shape(p)) { warn = true; return { ...p, verified: false }; }
    return p;
  });
  return warn ? { ...r, programs, warning: UNVERIFY_WARNING } : r;
}
export const addTopic = (reg: Registry, key: string, a: Parameters<typeof addTopicRaw>[2]) => guardVerified(reg, addTopicRaw(reg, key, a));
export const updateTopic = (reg: Registry, id: string, patch: Parameters<typeof updateTopicRaw>[2], q: Question[]) => guardVerified(reg, updateTopicRaw(reg, id, patch, q));
export const deleteTopic = (reg: Registry, id: string, q: Question[]) => guardVerified(reg, deleteTopicRaw(reg, id, q));
export const addLesson = (reg: Registry, id: string, a: Parameters<typeof addLessonRaw>[2]) => guardVerified(reg, addLessonRaw(reg, id, a));
export const updateLesson = (reg: Registry, id: string, patch: Parameters<typeof updateLessonRaw>[2], q: Question[]) => guardVerified(reg, updateLessonRaw(reg, id, patch, q));
export const deleteLesson = (reg: Registry, id: string, q: Question[]) => guardVerified(reg, deleteLessonRaw(reg, id, q));

/** Nhập cả mục lục từ JSON: {grade, bookName, topics:[{semester, title, lessons:[{title}]}]}. Mã định danh do phần mềm tự sinh. */
export interface ProgramImport { fatal?: string; errors: string[]; programs?: Registry; summary?: { grade: number; bookName: string; topics: number; lessons: number } }
export function parseProgramImport(text: string, reg: Registry): ProgramImport {
  if (!text.trim()) return { fatal: 'Chưa có nội dung.', errors: [] };
  let data: any;
  try { data = JSON.parse(text); } catch (e) { return { fatal: `JSON sai cú pháp: ${e instanceof Error ? e.message : e}`, errors: [] }; }
  if (!data || typeof data !== 'object' || !Array.isArray(data.topics)) return { fatal: 'Không nhận ra định dạng. Cần có "grade", "bookName" và danh sách "topics".', errors: [] };
  const errors: string[] = [];
  const first = addProgram(reg, { grade: Number(data.grade), bookName: String(data.bookName ?? ''), bookId: typeof data.bookId === 'string' && data.bookId ? data.bookId : undefined, subject: typeof data.subject === 'string' ? data.subject : undefined });
  if (!first.ok) return { fatal: first.error, errors };
  let cur = first.programs; const key = first.id!; let topics = 0, lessons = 0;
  (data.topics as any[]).forEach((t, i) => {
    if (!t || typeof t !== 'object') { errors.push(`Chủ đề thứ ${i + 1}: không hợp lệ.`); return; }
    const r = addTopic(cur, key, { semester: Number(t.semester) as Semester, title: String(t.title ?? ''), number: Number.isInteger(t.number) ? t.number : undefined });
    if (!r.ok) { errors.push(`Chủ đề thứ ${i + 1}: ${r.error}`); return; }
    cur = r.programs; topics++;
    (Array.isArray(t.lessons) ? t.lessons : []).forEach((l: any, j: number) => {
      const lr = addLesson(cur, r.id!, { title: String(l?.title ?? ''), number: Number.isInteger(l?.number) ? l.number : undefined, knowledgePoints: Array.isArray(l?.knowledgePoints) ? l.knowledgePoints.filter((k: unknown) => typeof k === 'string') : undefined });
      if (!lr.ok) errors.push(`Chủ đề thứ ${i + 1}, bài thứ ${j + 1}: ${lr.error}`); else { cur = lr.programs; lessons++; }
    });
  });
  errors.push(...checkRegistry(cur));
  return { errors, programs: errors.length ? undefined : cur, summary: { grade: Number(data.grade), bookName: String(data.bookName).trim(), topics, lessons } };
}
