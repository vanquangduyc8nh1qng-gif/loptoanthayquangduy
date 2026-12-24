import { useState } from 'react';
import { Screen } from '../components/ui';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { addQuestion, contentKey, editQuestion, nextId } from '../core/bankStore';
import { validateOne } from '../core/validate';
import { findLessonIn, findProgram } from '../core/programs';
import { DIFFICULTIES, type Question } from '../core/types';
import { useApp } from '../app/appContext';

interface F {
  id: string; knowledge: string; question: string; image: string;
  opts: [string, string, string, string]; correct: string; explanation: string; hint: string; difficulty: string; status: 'Draft' | 'Reviewed';
}
const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Thu nhỏ ảnh để lưu gọn trong trình duyệt. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('Không đọc được ảnh.')); i.src = url; });
    const k = Math.min(1, 640 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}

export function TeacherForm({ editId }: { editId?: string }) {
  const { registry, questions, bank: store } = useApp();
  const original = editId ? questions.find((q) => q.questionId === editId) : undefined;
  const [pick, setPick] = useState<Pick>(() => original ? { grade: original.grade, bookId: original.bookId, semester: original.semester, topicId: original.topicId, lessonId: original.lessonId } : {});
  const init = (): F => original ? {
    id: original.questionId, knowledge: original.knowledgePoint, question: original.question,
    image: original.image ?? '', opts: LETTERS.map((l) => original.options.find((o) => o.id === l)?.text ?? '') as F['opts'], correct: original.correctAnswer,
    explanation: original.explanation, hint: original.hint ?? '', difficulty: original.difficulty,
    status: original.sourceStatus === 'Draft' ? 'Draft' : 'Reviewed',
  } : { id: '', knowledge: '', question: '', image: '', opts: ['', '', '', ''], correct: '', explanation: '', hint: '', difficulty: 'Nhận biết', status: 'Reviewed' };
  const [f, setF] = useState<F>(init);
  const [errors, setErrors] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (patch: Partial<F>) => { setF({ ...f, ...patch }); setMsg(null); };

  if (editId && !original) return <Screen title="Chỉnh sửa câu hỏi" back="#/giao-vien/ngan-hang"><p className="note bad">Không tìm thấy câu hỏi {editId}. Có thể câu này đã bị xóa.</p></Screen>;

  const program = pick.grade && pick.bookId ? findProgram(registry, pick.grade, pick.bookId) : undefined;
  const lessonInfo = pick.lessonId ? findLessonIn(registry, pick.lessonId) : undefined;
  const ready = !!(program && pick.semester && pick.topicId && lessonInfo);
  const levels = [...DIFFICULTIES];
  const changePick = (v: Pick) => {
    setPick(v); setMsg(null);
    if (!original && v.lessonId && v.lessonId !== pick.lessonId) setF((old) => ({ ...old, id: nextId(questions, v.lessonId!), knowledge: findLessonIn(registry, v.lessonId!)?.lesson.title ?? '' }));
  };

  const build = (): Question => ({
    questionId: f.id.trim(), bookId: program?.bookId ?? '', grade: program?.grade ?? 0, semester: (pick.semester ?? 1) as 1 | 2, topicId: pick.topicId ?? '', lessonId: pick.lessonId ?? '',
    knowledgePoint: f.knowledge.trim(), difficulty: f.difficulty as Question['difficulty'], questionType: 'multiple-choice',
    question: f.question.trim(), options: LETTERS.map((id, i) => ({ id, text: f.opts[i].trim() })), correctAnswer: f.correct,
    explanation: f.explanation.trim(), ...(f.hint.trim() ? { hint: f.hint.trim() } : {}), ...(f.image ? { image: f.image } : {}), sourceStatus: f.status,
  });

  const save = () => {
    if (!ready) { setErrors(['hãy chọn đủ khối lớp, bộ sách, học kỳ, chủ đề và bài học.']); return; }
    const q = build();
    const errs = validateOne(q, program!, { levels });
    if (!original && questions.some((x) => x.questionId === q.questionId)) errs.push(`mã ${q.questionId} đã có trong ngân hàng.`);
    const dup = errs.length ? undefined : questions.find((x) => x.questionId !== q.questionId && contentKey(x) === contentKey(q));
    if (dup) errs.push(`trùng nội dung với câu ${dup.questionId}.`);
    setErrors(errs);
    if (errs.length) { setMsg(null); return; }
    const at = new Date().toISOString();
    const r = store.update((st) => original ? editQuestion(st, original, q, at) : addQuestion(st, q, at));
    if (!r.ok) { setMsg({ ok: false, text: r.error }); return; }
    if (original) {
      setMsg({ ok: true, text: original.sourceStatus === 'Approved' ? 'Đã lưu. Vì câu này đã duyệt và vừa được sửa, nó trở về Chờ duyệt và tạm ngừng xuất hiện trong trò chơi cho đến khi thầy/cô duyệt lại.' : 'Đã lưu thay đổi.' });
    } else {
      setMsg({ ok: true, text: `Đã lưu câu ${q.questionId} ở trạng thái ${q.sourceStatus === 'Draft' ? 'Nháp' : 'Chờ duyệt'}. Thầy/cô có thể nhập tiếp câu khác cho cùng bài.` });
      const nid = nextId([...questions, q], q.lessonId);
      setF({ ...f, id: nid, question: '', image: '', opts: ['', '', '', ''], correct: '', explanation: '', hint: '' });
    }
  };

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    try { const url = await shrink(file); if (url.length > 400_000) { setErrors(['Ảnh còn quá lớn sau khi thu nhỏ. Hãy chọn ảnh đơn giản hơn.']); return; } set({ image: url }); }
    catch (e) { setErrors([e instanceof Error ? e.message : 'Không đọc được ảnh.']); }
  };

  return (
    <Screen title={original ? `Chỉnh sửa câu ${original.questionId}` : 'Tạo câu hỏi mới'} back="#/giao-vien/ngan-hang">
      {original?.sourceStatus === 'Approved' && <p className="note">Câu này đang ở trạng thái <b>Đã duyệt</b>. Nếu thầy/cô sửa nội dung hoặc đáp án, câu sẽ trở về <b>Chờ duyệt</b> để kiểm tra lại.</p>}
      {original?.sourceStatus === 'Rejected' && <p className="note">Câu này đã bị từ chối{original.rejectReason ? `: ${original.rejectReason}` : ''}. Sau khi lưu, câu sẽ trở về Chờ duyệt.</p>}
      <form className="panel" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="formgrid">
          <CurriculumPicker registry={registry} required includeHidden={!!original} value={pick} onChange={changePick} />
          <label>Mã câu hỏi<input value={f.id} readOnly={!!original} placeholder="Chọn bài để có mã gợi ý" onChange={(e) => set({ id: e.target.value })} /></label>
          <label>Kiến thức trọng tâm<input value={f.knowledge} list="kp" onChange={(e) => set({ knowledge: e.target.value })} /></label>
          <datalist id="kp">{(lessonInfo?.lesson.knowledgePoints ?? []).map((k) => <option key={k} value={k} />)}</datalist>
          <label>Mức độ<select value={f.difficulty} onChange={(e) => set({ difficulty: e.target.value })}>{levels.map((l) => <option key={l}>{l}</option>)}</select></label>
          {original?.sourceStatus !== 'Approved' && (
            <label>Trạng thái<select value={f.status} onChange={(e) => set({ status: e.target.value as F['status'] })}><option value="Reviewed">Chờ duyệt</option><option value="Draft">Nháp</option></select></label>
          )}
        </div>
        <label className="field">Nội dung câu hỏi<textarea rows={3} value={f.question} onChange={(e) => set({ question: e.target.value })} /></label>
        <div className="field">
          <label className="small filebtn">🖼 Chọn hình minh họa (nếu có)
            <input type="file" accept="image/*" hidden onChange={(e) => { void pickImage(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          {f.image && <div><img className="qimg" src={f.image} alt="Hình minh họa" /> <button type="button" className="small" onClick={() => set({ image: '' })}>Bỏ hình</button></div>}
        </div>
        <div className="formgrid">
          {LETTERS.map((l, i) => (
            <label key={l}>Phương án {l}<input value={f.opts[i]} onChange={(e) => { const o = [...f.opts] as F['opts']; o[i] = e.target.value; set({ opts: o }); }} /></label>
          ))}
          <label>Đáp án đúng<select value={f.correct} onChange={(e) => set({ correct: e.target.value })}><option value="">— chọn —</option>{LETTERS.map((l) => <option key={l}>{l}</option>)}</select></label>
        </div>
        <label className="field">Lời giải<textarea rows={2} value={f.explanation} onChange={(e) => set({ explanation: e.target.value })} /></label>
        <label className="field">Gợi ý (không bắt buộc)<input value={f.hint} onChange={(e) => set({ hint: e.target.value })} /></label>
        {errors.length > 0 && <div className="note bad" role="alert"><b>Chưa lưu được, cần sửa:</b><ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul></div>}
        {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
        <div className="actions">
          <button type="submit" className="button">Lưu câu hỏi</button>
          <a className="small" href="#/giao-vien/ngan-hang">Xong, về danh sách</a>
        </div>
      </form>
    </Screen>
  );
}
