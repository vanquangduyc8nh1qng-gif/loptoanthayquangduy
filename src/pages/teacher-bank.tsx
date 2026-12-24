import { useMemo, useState } from 'react';
import { Dialog, Screen } from '../components/ui';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { filterQuestions, removeQuestions, approve, reject, revoke, stats, type Filter } from '../core/bankStore';
import { DIFFICULTIES, STATUS_LABEL, type Question, type SourceStatus } from '../core/types';
import { findLessonIn } from '../core/programs';
import { useApp } from '../app/appContext';

type Dlg = { kind: 'approve' | 'reject' | 'delete' | 'revoke'; ids: string[] };
type Msg = { ok: boolean; text: string };
const PAGE = 20;
const LEVELS = [...DIFFICULTIES];

export function TeacherBank() {
  const { registry, questions, bank: store } = useApp();
  const [f, setF] = useState<Filter>({});
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<Msg | null>(null);
  const list = useMemo(() => filterQuestions(questions, f), [questions, f]);
  const s = stats(questions);
  const chosen = list.filter((q) => sel.has(q.questionId));
  const pendingInList = list.filter((q) => q.sourceStatus === 'Reviewed');
  const allPendingChosen = pendingInList.length > 0 && pendingInList.every((q) => sel.has(q.questionId));
  const setFilter = (patch: Filter) => { setF({ ...f, ...patch }); setLimit(PAGE); };

  const toggle = (id: string) => setSel((old) => { const n = new Set(old); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleAllPending = () => setSel((old) => {
    const n = new Set(old);
    if (allPendingChosen) pendingInList.forEach((q) => n.delete(q.questionId)); else pendingInList.forEach((q) => n.add(q.questionId));
    return n;
  });

  const idsFor = (kind: Dlg['kind'], ids: string[]) => {
    const from: SourceStatus[] = kind === 'approve' ? ['Reviewed'] : kind === 'reject' ? ['Reviewed', 'Draft'] : kind === 'revoke' ? ['Approved'] : ['Draft', 'Reviewed', 'Approved', 'Rejected'];
    return questions.filter((q) => ids.includes(q.questionId) && from.includes(q.sourceStatus)).map((q) => q.questionId);
  };
  const ask = (kind: Dlg['kind'], ids: string[]) => {
    const ok = idsFor(kind, ids);
    if (!ok.length) { setMsg({ ok: false, text: 'Không có câu nào phù hợp để thực hiện thao tác này.' }); return; }
    setReason(''); setMsg(null); setDlg({ kind, ids: ok });
  };
  const confirm = () => {
    if (!dlg) return;
    const at = new Date().toISOString();
    let changed = 0;
    const r = store.update((st) => {
      const cur = store.getQuestions();
      const out = dlg.kind === 'approve' ? approve(st, cur, dlg.ids, at) : dlg.kind === 'reject' ? reject(st, cur, dlg.ids, reason, at)
        : dlg.kind === 'revoke' ? revoke(st, cur, dlg.ids, at) : removeQuestions(st, cur, dlg.ids);
      changed = out.changed; return out.state;
    });
    const verb = { approve: 'Đã duyệt', reject: 'Đã từ chối', revoke: 'Đã thu hồi duyệt', delete: 'Đã xóa' }[dlg.kind];
    setMsg(r.ok ? { ok: true, text: `${verb} ${changed} câu.` } : { ok: false, text: r.error });
    if (r.ok) setSel((old) => { const n = new Set(old); dlg.ids.forEach((i) => n.delete(i)); return n; });
    setDlg(null);
  };
  const undo = () => { const r = store.undo(); setMsg(r.ok ? { ok: true, text: 'Đã hoàn tác thao tác gần nhất.' } : { ok: false, text: r.error }); };

  const batch = (kind: Dlg['kind']) => ask(kind, chosen.map((q) => q.questionId));
  const lessonName = (q: Question) => { const l = findLessonIn(registry, q.lessonId)?.lesson; return l ? `Bài ${l.number}` : q.lessonId; };

  const dialogText = dlg && {
    approve: { title: 'Xác nhận duyệt', body: `Duyệt ${dlg.ids.length} câu hỏi? Các câu này sẽ xuất hiện trong trò chơi của học sinh.`, ok: 'Duyệt' },
    reject: { title: 'Xác nhận từ chối', body: `Từ chối ${dlg.ids.length} câu hỏi? Các câu này sẽ không xuất hiện trong trò chơi.`, ok: 'Từ chối' },
    revoke: { title: 'Xác nhận thu hồi duyệt', body: `Thu hồi duyệt ${dlg.ids.length} câu hỏi? Các câu này sẽ trở về Chờ duyệt và không còn trong trò chơi mới.`, ok: 'Thu hồi' },
    delete: { title: 'Xác nhận xóa', body: `Xóa ${dlg.ids.length} câu hỏi khỏi ngân hàng? Có thể bấm “Hoàn tác” ngay sau đó, nhưng nên xuất tệp sao lưu trước.`, ok: 'Xóa' },
  }[dlg.kind];

  return (
    <Screen title="Quản lý ngân hàng câu hỏi" back="#/giao-vien">
      {!store.persistent && <p className="note bad" role="alert">Trình duyệt đang chặn việc lưu dữ liệu, thay đổi sẽ mất khi đóng trang.</p>}
      <div className="actions">
        <a className="button small-btn" href="#/giao-vien/nhap">📥 Nhập ngân hàng đề</a>
        <a className="small" href="#/giao-vien/tao">✍️ Tạo câu hỏi mới</a>
        <a className="small" href="#/giao-vien/chuong-trinh">📚 Thiết lập chương trình</a>
        {store.canUndo() && <button type="button" className="small" onClick={undo}>↩ Hoàn tác thao tác gần nhất</button>}
      </div>
      <ul className="stats" aria-label="Thống kê ngân hàng">
        <li><b>{s.total}</b> Tổng số câu</li><li><b>{s.approved}</b> Đã duyệt</li><li><b>{s.pending}</b> Chờ duyệt</li>
        <li><b>{s.draft}</b> Nháp</li><li><b>{s.rejected}</b> Bị từ chối</li>
      </ul>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}

      <div className="panel filters">
        <h2>Lọc câu hỏi</h2>
        <div className="formgrid">
          <CurriculumPicker registry={registry} includeHidden value={f as Pick} onChange={(v) => setFilter({ grade: v.grade, bookId: v.bookId, semester: v.semester, topicId: v.topicId, lessonId: v.lessonId })} />
          <label>Mức độ<select value={f.difficulty ?? ''} onChange={(e) => setFilter({ difficulty: e.target.value || undefined })}><option value="">Tất cả</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
          <label>Trạng thái<select value={f.status ?? ''} onChange={(e) => setFilter({ status: e.target.value || undefined })}><option value="">Tất cả</option>{(Object.keys(STATUS_LABEL) as SourceStatus[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}</select></label>
          <label className="wide">Tìm theo nội dung hoặc mã câu hỏi<input type="search" value={f.text ?? ''} onChange={(e) => setFilter({ text: e.target.value || undefined })} placeholder="Ví dụ: chu vi, hoặc g4-b25-q10" /></label>
        </div>
        <div className="actions">
          <button type="button" className="small" onClick={() => { setF({}); setLimit(PAGE); }}>Xóa bộ lọc</button>
          {questions.some((q) => q.questionId.startsWith('kt4-')) && <button type="button" className="small" onClick={() => { setF({ text: 'kt4-', status: 'Reviewed' }); setLimit(PAGE); }}>Chỉ xem bộ câu soạn sẵn lớp 4 đang chờ duyệt</button>}
        </div>
      </div>

      <div className="panel batch">
        <label className="check"><input type="checkbox" checked={allPendingChosen} disabled={!pendingInList.length} onChange={toggleAllPending} />
          Chọn tất cả câu chờ duyệt trong danh sách đang lọc ({pendingInList.length} câu)</label>
        <div className="actions">
          <button type="button" className="small ok" disabled={!chosen.some((q) => q.sourceStatus === 'Reviewed')} onClick={() => batch('approve')}>✔ Duyệt các câu đã chọn</button>
          <button type="button" className="small warn" disabled={!chosen.some((q) => q.sourceStatus === 'Reviewed' || q.sourceStatus === 'Draft')} onClick={() => batch('reject')}>✘ Từ chối các câu đã chọn</button>
          <button type="button" className="small danger" disabled={!chosen.length} onClick={() => batch('delete')}>🗑 Xóa các câu đã chọn</button>
          <span>Đã chọn {chosen.length} câu</span>
        </div>
      </div>

      <h2>Danh sách: {list.length} câu</h2>
      {!list.length && <p className="note">Không có câu hỏi nào khớp bộ lọc.</p>}
      <ul className="qlist">
        {list.slice(0, limit).map((q) => (
          <li key={q.questionId} className={`qitem st-${q.sourceStatus}`}>
            <label className="pick"><input type="checkbox" aria-label={`Chọn câu ${q.questionId}`} checked={sel.has(q.questionId)} onChange={() => toggle(q.questionId)} /></label>
            <div className="qmain">
              <p className="meta">{q.questionId} · Lớp {q.grade} · {lessonName(q)} · {q.difficulty} · Đáp án: {q.correctAnswer} · <span className={`badge st-${q.sourceStatus}`}>{STATUS_LABEL[q.sourceStatus]}</span></p>
              <p className="qtext">{q.question}</p>
              <div className="rowbtns">
                <button type="button" className="small" aria-expanded={open === q.questionId} onClick={() => setOpen(open === q.questionId ? null : q.questionId)}>{open === q.questionId ? 'Ẩn chi tiết' : 'Xem chi tiết'}</button>
                <a className="small" href={`#/giao-vien/thu-cau/${encodeURIComponent(q.questionId)}`}>▶ Chạy thử</a>
                <a className="small" href={`#/giao-vien/sua/${encodeURIComponent(q.questionId)}`}>Chỉnh sửa</a>
                {q.sourceStatus === 'Reviewed' && <button type="button" className="small ok" onClick={() => ask('approve', [q.questionId])}>Duyệt</button>}
                {(q.sourceStatus === 'Reviewed' || q.sourceStatus === 'Draft') && <button type="button" className="small warn" onClick={() => ask('reject', [q.questionId])}>Từ chối</button>}
                {q.sourceStatus === 'Approved' && <button type="button" className="small warn" onClick={() => ask('revoke', [q.questionId])}>Thu hồi duyệt</button>}
                <button type="button" className="small danger" onClick={() => ask('delete', [q.questionId])}>Xóa</button>
              </div>
              {open === q.questionId && (
                <div className="detail">
                  {q.image && <img className="qimg" src={q.image} alt="Hình minh họa" />}
                  <ul>{q.options.map((o) => <li key={o.id}>{o.id === q.correctAnswer ? '✅ ' : ''}<b>{o.id}.</b> {o.text}</li>)}</ul>
                  <p><b>Gợi ý:</b> {q.hint || '(chưa có)'}</p>
                  <p><b>Lời giải:</b> {q.explanation}</p>
                  {q.sourceStatus === 'Rejected' && <p><b>Lý do từ chối:</b> {q.rejectReason || '(không ghi)'}</p>}
                  {q.sourceStatus === 'Approved' && q.reviewedAt && <p><b>Duyệt bởi:</b> {q.reviewedBy ?? 'Giáo viên phụ trách'}{q.reviewedAt.length > 10 ? `, ${new Date(q.reviewedAt).toLocaleString('vi-VN')}` : `, ${q.reviewedAt}`}</p>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {list.length > limit && <p><button type="button" className="small" onClick={() => setLimit(limit + PAGE)}>Hiện thêm {Math.min(PAGE, list.length - limit)} câu</button></p>}

      <LessonStats filter={f} />
      <p><a className="small" href="#/giao-vien/du-lieu">📤 Xuất ngân hàng và sao lưu</a></p>

      {dlg && dialogText && (
        <Dialog title={dialogText.title} onClose={() => setDlg(null)}>
          <p>{dialogText.body}</p>
          {dlg.kind === 'reject' && (
            <label className="field">Lý do từ chối (không bắt buộc)
              <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
          )}
          <div className="actions">
            <button type="button" className={`button ${dlg.kind === 'delete' ? 'danger-btn' : ''}`} onClick={confirm}>{dialogText.ok}</button>
            <button type="button" className="small" onClick={() => setDlg(null)}>Hủy</button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}


/** Số câu của từng bài theo mức độ và theo trạng thái, trong phạm vi khối lớp, bộ sách, học kỳ, chủ đề đang lọc. */
function LessonStats({ filter }: { filter: Filter }) {
  const { registry, questions } = useApp();
  const rows = registry.filter((p) => (!filter.grade || p.grade === filter.grade) && (!filter.bookId || p.bookId === filter.bookId))
    .flatMap((p) => p.topics.filter((t) => (!filter.semester || t.semester === filter.semester) && (!filter.topicId || t.topicId === filter.topicId))
      .flatMap((t) => t.lessons.filter((l) => !filter.lessonId || l.lessonId === filter.lessonId).map((l) => ({ p, l, qs: questions.filter((q) => q.lessonId === l.lessonId) }))));
  const withQ = rows.filter((r) => r.qs.length > 0);
  const n = (qs: Question[], f: (q: Question) => boolean) => qs.filter(f).length;
  return (
    <details className="panel">
      <summary><b>Thống kê theo bài</b> ({withQ.length} bài có câu hỏi, {rows.length - withQ.length} bài chưa có)</summary>
      {!withQ.length ? <p>Chưa có bài nào trong phạm vi đang lọc có câu hỏi.</p> : (
        <table className="preview">
          <thead><tr><th>Bài</th><th>Tổng</th><th>Nhận biết</th><th>Cơ bản</th><th>Thông hiểu</th><th>Vận dụng</th><th>Vận dụng cao</th><th>Nháp</th><th>Chờ duyệt</th><th>Đã duyệt</th></tr></thead>
          <tbody>
            {withQ.map(({ p, l, qs }) => (
              <tr key={l.lessonId}><td>Lớp {p.grade}. Bài {l.number}. {l.title}</td><td>{qs.length}</td>
                {['Nhận biết', 'Cơ bản', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'].map((d) => <td key={d}>{n(qs, (q) => q.difficulty === d)}</td>)}
                <td>{n(qs, (q) => q.sourceStatus === 'Draft')}</td><td>{n(qs, (q) => q.sourceStatus === 'Reviewed')}</td><td>{n(qs, (q) => q.sourceStatus === 'Approved')}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </details>
  );
}
