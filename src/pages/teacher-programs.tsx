import { useState, useSyncExternalStore } from 'react';
import { Screen } from '../components/ui';
import { addLesson, addProgram, addTopic, deleteLesson, deleteProgram, deleteTopic, findProgram, gradesOf, parseProgramImport, programKey, programsOfGrade, updateLesson, updateProgram, updateTopic, type Edit } from '../core/programs';
import type { Lesson, Program, Semester, Topic } from '../core/types';
import { useApp } from '../app/appContext';

type Msg = { ok: boolean; text: string } | null;

/** Thông báo dùng chung cho cả trang, để các ô chỉnh sửa lồng nhau cũng báo kết quả ở đầu trang. */
let shared: Msg = null; const subs = new Set<() => void>();
const setShared = (m: Msg) => { shared = m; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Áp dụng thay đổi chương trình: chỉ lưu khi hợp lệ, báo lỗi rõ nếu không. */
function useApply() {
  const { registry, curriculum, questions } = useApp();
  const msg = useSyncExternalStore(subscribe, () => shared);
  const apply = (r: Edit, okText: string) => {
    if (!r.ok) { setShared({ ok: false, text: r.error }); return false; }
    const s = curriculum.set({ schema: 1, programs: r.programs });
    setShared(s.ok ? { ok: true, text: r.warning ? `${okText} ${r.warning}` : okText } : { ok: false, text: s.error });
    return s.ok;
  };
  return { registry, questions, apply, msg, setMsg: setShared };
}
const sure = (text: string) => window.confirm(text);
const lessonCount = (p: Program) => p.topics.reduce((n, t) => n + t.lessons.length, 0);

export function TeacherPrograms() {
  const { registry, questions, apply, msg } = useApply();
  const [grade, setGrade] = useState(5);
  const [name, setName] = useState('');
  const [json, setJson] = useState('');
  const [rep, setRep] = useState<ReturnType<typeof parseProgramImport> | null>(null);

  return (
    <Screen title="Thiết lập chương trình học" back="#/giao-vien">
      <p className="note">Mỗi khối lớp có chương trình riêng, mỗi bộ sách có học kỳ, chủ đề và bài học riêng. Phần mềm không tự điền nội dung sách giáo khoa: thầy/cô tự thêm hoặc nhập mục lục. Khối lớp nào chưa có dữ liệu sẽ hiện “Chưa thiết lập”.</p>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      {gradesOf(registry).map((g) => {
        const list = programsOfGrade(registry, g, true);
        return (
          <section key={g} className="panel" aria-label={`Lớp ${g}`}>
            <h2>Lớp {g}</h2>
            {!list.length && <p className="meta">Chưa thiết lập. Hãy thêm bộ sách bên dưới.</p>}
            <ul className="qlist">
              {list.map((p) => {
                const qn = questions.filter((q) => q.grade === p.grade && q.bookId === p.bookId).length;
                return (
                  <li key={programKey(p)} className={`qitem ${p.hidden ? 'st-Rejected' : 'st-Approved'}`}>
                    <div className="qmain">
                      <p className="qtext">{p.bookName} {p.hidden && <span className="badge">Đang ẩn</span>}</p>
                      <p className="meta">{p.topics.length} chủ đề · {lessonCount(p)} bài · {qn} câu hỏi {p.verified ? '' : '· chưa đối chiếu với sách'}</p>
                      <div className="rowbtns">
                        <a className="small" href={`#/giao-vien/chuong-trinh/${p.grade}/${p.bookId}`}>Mở và chỉnh sửa</a>
                        <button type="button" className="small warn" onClick={() => {
                          if (sure(p.hidden ? `Hiện lại “${p.bookName}” cho học sinh?` : `Ẩn “${p.bookName}”? Học sinh sẽ không thấy chương trình này. Câu hỏi đã nhập vẫn được giữ nguyên.`))
                            apply(updateProgram(registry, programKey(p), { hidden: !p.hidden }, questions), p.hidden ? 'Đã hiện lại chương trình.' : 'Đã ẩn chương trình, dữ liệu câu hỏi vẫn còn.');
                        }}>{p.hidden ? 'Hiện lại' : 'Ẩn / ngừng sử dụng'}</button>
                        <button type="button" className="small danger" onClick={() => { if (sure(`Xóa chương trình “${p.bookName}” lớp ${p.grade}?`)) apply(deleteProgram(registry, programKey(p), questions), 'Đã xóa chương trình.'); }}>Xóa</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="panel">
        <h2>Thêm bộ sách</h2>
        <div className="formgrid">
          <label>Khối lớp<select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => i + 1).map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
          <label>Tên bộ sách<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Kết nối tri thức với cuộc sống" /></label>
        </div>
        <button type="button" className="button" onClick={() => { if (apply(addProgram(registry, { grade, bookName: name }), `Đã thêm bộ sách vào lớp ${grade}. Bấm “Mở và chỉnh sửa” để thêm chủ đề và bài học.`)) setName(''); }}>Thêm bộ sách</button>
      </section>

      <section className="panel">
        <h2>Nhập mục lục từ JSON</h2>
        <p className="meta">Dùng khi đã có sẵn mục lục. Mẫu: {'{"grade": 5, "bookName": "Tên bộ sách", "topics": [{"semester": 1, "title": "Tên chủ đề", "lessons": [{"title": "Tên bài"}]}]}'}. Mã định danh do phần mềm tự sinh.</p>
        <label className="field">Nội dung JSON<textarea className="jsonbox" rows={8} spellCheck={false} value={json} onChange={(e) => { setJson(e.target.value); setRep(null); }} /></label>
        <div className="actions">
          <button type="button" className="small" onClick={() => setRep(parseProgramImport(json, registry))}>Kiểm tra mục lục</button>
          <button type="button" className="small" onClick={() => { setJson(''); setRep(null); }}>Hủy</button>
        </div>
        {rep?.fatal && <p className="note bad" role="alert">{rep.fatal}</p>}
        {rep && !rep.fatal && (
          <div className={`note ${rep.errors.length ? 'bad' : 'good'}`} role="status">
            {rep.summary && <p>Lớp {rep.summary.grade}, “{rep.summary.bookName}”: {rep.summary.topics} chủ đề, {rep.summary.lessons} bài.</p>}
            {rep.errors.length > 0 && <ul>{rep.errors.map((e, i) => <li key={i}>{e}</li>)}</ul>}
            {rep.programs && <button type="button" className="button" onClick={() => { if (apply({ ok: true, programs: rep.programs! }, 'Đã nhập mục lục.')) { setJson(''); setRep(null); } }}>Xác nhận nhập mục lục</button>}
          </div>
        )}
      </section>
    </Screen>
  );
}

export function TeacherProgram({ grade, bookId }: { grade: number; bookId: string }) {
  const { registry, questions, apply, msg } = useApply();
  const p = findProgram(registry, grade, bookId)!;
  const key = programKey(p);
  const [bookName, setBookName] = useState(p.bookName);
  const [bookCode, setBookCode] = useState(p.bookId);
  const [semester, setSemester] = useState<Semester>(1);
  const [title, setTitle] = useState('');
  const has = questions.some((q) => q.grade === p.grade && q.bookId === p.bookId);
  return (
    <Screen title={`Lớp ${p.grade}: ${p.bookName}`} back="#/giao-vien/chuong-trinh">
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      <section className="panel">
        <h2>Thông tin bộ sách</h2>
        <div className="formgrid">
          <label>Tên bộ sách<input value={bookName} onChange={(e) => setBookName(e.target.value)} /></label>
          <label>Mã bộ sách (chỉ đổi được khi chưa có câu hỏi)<input value={bookCode} readOnly={has} onChange={(e) => setBookCode(e.target.value)} /></label>
        </div>
        <div className="actions">
          <button type="button" className="button" onClick={() => {
            const r = updateProgram(registry, key, { bookName, ...(bookCode !== p.bookId ? { bookId: bookCode } : {}) }, questions);
            if (apply(r, 'Đã lưu thông tin bộ sách.') && r.ok && r.id !== key) window.location.hash = `#/giao-vien/chuong-trinh/${p.grade}/${bookCode}`;
          }}>Lưu thông tin</button>
          <label className="check"><input type="checkbox" checked={p.verified} onChange={(e) => { if (sure(e.target.checked ? 'Xác nhận thầy/cô đã đối chiếu mục lục này với sách giáo khoa?' : 'Đánh dấu mục lục này là chưa đối chiếu?')) apply(updateProgram(registry, key, { verified: e.target.checked }, questions), 'Đã cập nhật.'); }} /> Đã đối chiếu mục lục với sách giáo khoa</label>
        </div>
      </section>

      <section className="panel">
        <h2>Thêm chủ đề</h2>
        <div className="formgrid">
          <label>Học kỳ<select value={semester} onChange={(e) => setSemester(Number(e.target.value) as Semester)}><option value={1}>Học kỳ 1</option><option value={2}>Học kỳ 2</option></select></label>
          <label>Tên chủ đề<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        </div>
        <button type="button" className="button" onClick={() => { if (apply(addTopic(registry, key, { semester, title }), 'Đã thêm chủ đề.')) setTitle(''); }}>Thêm chủ đề</button>
      </section>

      {([1, 2] as Semester[]).map((sem) => (
        <section key={sem} className="panel" aria-label={`Học kỳ ${sem}`}>
          <h2>Học kỳ {sem}</h2>
          {!p.topics.some((t) => t.semester === sem) && <p className="meta">Chưa có chủ đề nào.</p>}
          {p.topics.filter((t) => t.semester === sem).map((t) => <TopicEditor key={t.topicId} t={t} />)}
        </section>
      ))}
    </Screen>
  );
}

function TopicEditor({ t }: { t: Topic }) {
  const { registry, questions, apply } = useApply();
  const [title, setTitle] = useState(t.title);
  const [number, setNumber] = useState(String(t.number));
  const [code, setCode] = useState(t.topicId);
  const [semester, setSemester] = useState<Semester>(t.semester);
  const [lessonTitle, setLessonTitle] = useState('');
  const has = questions.some((q) => q.topicId === t.topicId);
  return (
    <details className="topic">
      <summary><b>Chủ đề {t.number}. {t.title}</b> {t.hidden && <span className="badge">Đang ẩn</span>} · {t.lessons.length} bài</summary>
      <div className="formgrid">
        <label>Tên chủ đề<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Số thứ tự<input type="number" value={number} onChange={(e) => setNumber(e.target.value)} /></label>
        <label>Học kỳ<select value={semester} disabled={has} onChange={(e) => setSemester(Number(e.target.value) as Semester)}><option value={1}>Học kỳ 1</option><option value={2}>Học kỳ 2</option></select></label>
        <label>Mã chủ đề<input value={code} readOnly={has} onChange={(e) => setCode(e.target.value)} /></label>
      </div>
      <div className="rowbtns">
        <button type="button" className="small ok" onClick={() => apply(updateTopic(registry, t.topicId, { title, number: Number(number), semester, ...(code !== t.topicId ? { id: code } : {}) }, questions), 'Đã lưu chủ đề.')}>Lưu chủ đề</button>
        <button type="button" className="small warn" onClick={() => { if (sure(t.hidden ? 'Hiện lại chủ đề này?' : 'Ẩn chủ đề này? Câu hỏi vẫn được giữ.')) apply(updateTopic(registry, t.topicId, { hidden: !t.hidden }, questions), t.hidden ? 'Đã hiện chủ đề.' : 'Đã ẩn chủ đề.'); }}>{t.hidden ? 'Hiện lại' : 'Ẩn'}</button>
        <button type="button" className="small danger" onClick={() => { if (sure(`Xóa chủ đề “${t.title}” và các bài trong đó?`)) apply(deleteTopic(registry, t.topicId, questions), 'Đã xóa chủ đề.'); }}>Xóa chủ đề</button>
      </div>
      <h3>Bài học</h3>
      {t.lessons.length === 0 && <p className="meta">Chưa có bài học nào.</p>}
      {t.lessons.map((l) => <LessonEditor key={l.lessonId} l={l} />)}
      <div className="formgrid">
        <label>Thêm bài học mới<input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} placeholder="Tên bài học" aria-label={`Tên bài học mới của chủ đề ${t.number}`} /></label>
      </div>
      <button type="button" className="small ok" onClick={() => { if (apply(addLesson(registry, t.topicId, { title: lessonTitle }), 'Đã thêm bài học.')) setLessonTitle(''); }}>Thêm bài học</button>
    </details>
  );
}

function LessonEditor({ l }: { l: Lesson }) {
  const { registry, questions, apply } = useApply();
  const [title, setTitle] = useState(l.title);
  const [number, setNumber] = useState(String(l.number));
  const [code, setCode] = useState(l.lessonId);
  const [kp, setKp] = useState((l.knowledgePoints ?? []).join('\n'));
  const n = questions.filter((q) => q.lessonId === l.lessonId).length;
  return (
    <details className="lesson">
      <summary>Bài {l.number}. {l.title} {l.hidden && <span className="badge">Đang ẩn</span>} · {n} câu hỏi</summary>
      <div className="formgrid">
        <label>Tên bài<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Số thứ tự<input type="number" value={number} onChange={(e) => setNumber(e.target.value)} /></label>
        <label>Mã bài học<input value={code} readOnly={n > 0} onChange={(e) => setCode(e.target.value)} /></label>
      </div>
      <label className="field">Các nội dung kiến thức của bài (mỗi dòng một nội dung)<textarea rows={3} value={kp} onChange={(e) => setKp(e.target.value)} /></label>
      <div className="rowbtns">
        <button type="button" className="small ok" onClick={() => apply(updateLesson(registry, l.lessonId, { title, number: Number(number), knowledgePoints: kp.split('\n').map((x) => x.trim()).filter(Boolean), ...(code !== l.lessonId ? { id: code } : {}) }, questions), 'Đã lưu bài học.')}>Lưu bài học</button>
        <button type="button" className="small warn" onClick={() => { if (sure(l.hidden ? 'Hiện lại bài học này?' : 'Ẩn bài học này? Câu hỏi vẫn được giữ.')) apply(updateLesson(registry, l.lessonId, { hidden: !l.hidden }, questions), l.hidden ? 'Đã hiện bài học.' : 'Đã ẩn bài học.'); }}>{l.hidden ? 'Hiện lại' : 'Ẩn'}</button>
        <button type="button" className="small danger" onClick={() => { if (sure(`Xóa bài học “${l.title}”?`)) apply(deleteLesson(registry, l.lessonId, questions), 'Đã xóa bài học.'); }}>Xóa bài</button>
      </div>
    </details>
  );
}
