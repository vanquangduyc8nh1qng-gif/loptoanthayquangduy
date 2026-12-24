import { useMemo, useState, useSyncExternalStore } from 'react';
import { Screen } from '../components/ui';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { TT, describeScope, readiness, scopeKey, setScope, totals, validateCaseSet, type Scope } from '../core/thamtu';
import { CASES } from '../core/thamtu-cases';
import { useApp } from '../app/appContext';

const REPORT = validateCaseSet(CASES);
const toScope = (p: Pick): Scope | null => (p.grade && p.bookId ? { grade: p.grade, bookId: p.bookId, ...(p.semester === 1 || p.semester === 2 ? { semester: p.semester } : {}), ...(p.topicId ? { topicId: p.topicId } : {}), ...(p.lessonId ? { lessonId: p.lessonId } : {}) } as Scope : null);

/** Trang giáo viên: chọn nội dung cho game Thám tử Toán học và kiểm tra vụ án nào đã đủ câu hỏi đã duyệt. */
export function TeacherThamTu() {
  const app = useApp();
  const st = useSyncExternalStore(app.thamTu.subscribe, app.thamTu.get);
  const saved = st.scope;
  const [pick, setPick] = useState<Pick>(saved ?? {});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const scope = toScope(pick);
  const info = scope ? describeScope(app.registry, scope) : null;
  const rows = useMemo(() => (scope && info?.ok ? REPORT.valid.map((c) => readiness(app.questions, app.registry, scope, c)) : null), [scope, info, app.questions, app.registry]);
  const same = !!scope && !!saved && scopeKey(scope) === scopeKey(saved);
  const savedInfo = saved ? describeScope(app.registry, saved) : null;
  const t = saved ? totals(st, scopeKey(saved), REPORT.valid) : null;
  const save = () => {
    if (!scope) return;
    if (st.inProgress && !window.confirm('Hiện có một lượt điều tra dở của học sinh. Đổi nội dung sẽ bỏ lượt dở đó (thành tích đã lưu vẫn giữ). Tiếp tục?')) return;
    const r = app.thamTu.set(setScope(app.thamTu.get(), scope, new Date().toISOString()));
    setMsg(r.ok ? { ok: true, text: 'Đã lưu nội dung cho game. Học sinh chỉ chơi được trong phạm vi này.' } : { ok: false, text: r.error });
  };
  const clear = () => {
    if (!window.confirm('Bỏ nội dung đã chọn? Game sẽ báo “chưa có nội dung” cho đến khi thầy/cô chọn lại. Thành tích đã lưu không bị xóa.')) return;
    const r = app.thamTu.set(setScope(app.thamTu.get(), null, new Date().toISOString()));
    setMsg(r.ok ? { ok: true, text: 'Đã bỏ nội dung đã chọn.' } : { ok: false, text: r.error });
  };
  const inv = rows ? rows.flatMap((r) => r.slots.flatMap((s) => s.invalid)) : [];
  const seen = new Set<string>(); const uniqInvalid = inv.filter((x) => (seen.has(x.questionId) ? false : (seen.add(x.questionId), true)));
  return (
    <Screen title="Game Thám tử Toán học" back="#/giao-vien">
      <p className="note">Chọn nội dung (lớp, bộ sách, và nếu muốn thì học kỳ, chủ đề, bài học) mà học sinh sẽ chơi. Mỗi vụ án có {TT.slotsPerCase} vị trí câu hỏi, mỗi vị trí lấy một câu <b>đã duyệt</b> đúng nội dung này và đúng mức độ của vị trí. {TT.slotsPerCase} câu của một vụ án phải khác nhau. Phần mềm không tự chọn bài thay thầy/cô và không đổi mức độ câu để lấp chỗ trống.</p>
      <section className="panel">
        <h2>Nội dung hiện đang dùng</h2>
        {saved ? <p>{savedInfo?.text}{savedInfo && !savedInfo.ok ? ' — không còn dùng được, hãy chọn lại.' : ''}</p> : <p className="note bad">Chưa chọn. Học sinh sẽ thấy thông báo chưa có nội dung.</p>}
        {t && <p className="meta">Thành tích đã lưu cho nội dung này: {t.completed}/{TT.cases} vụ án, {t.stars}/{t.maxStars} sao, {t.badges.length}/5 huy hiệu.</p>}
        {saved && <p><button type="button" className="small" onClick={clear}>Bỏ nội dung đã chọn</button></p>}
      </section>
      <section className="panel">
        <h2>Chọn nội dung mới</h2>
        <div className="filters"><CurriculumPicker registry={app.registry} value={pick} onChange={(v) => { setPick(v); setMsg(null); }} /></div>
        <p className="meta">Chọn ít nhất lớp và bộ sách. Chọn thêm học kỳ, chủ đề hoặc bài để thu hẹp phạm vi.</p>
        {info && <p>{info.text}{info.ok ? '' : ' (không dùng được)'}</p>}
        {rows && (
          <>
            <p className="meta">{rows.filter((r) => r.ready).length}/{rows.length} vụ án đủ điều kiện chơi.</p>
            <table className="table" aria-label="Tình trạng câu hỏi của từng vụ án">
              <thead><tr><th>Vụ án</th><th>Vị trí câu hỏi (mức độ → số câu đã duyệt dùng được)</th><th>Tình trạng</th></tr></thead>
              <tbody>{rows.map((r, i) => <tr key={r.caseId}><td>{REPORT.valid[i].order}. {REPORT.valid[i].title}</td>
                <td><ol className="tt-t-slots">{r.slots.map((s) => <li key={s.slotId} className={s.valid === 0 ? 'bad' : ''}>{s.task} — {s.levelText}: <b>{s.valid}</b> câu{s.valid === 0 ? ' (thiếu)' : ''}</li>)}</ol></td>
                <td>{r.ready ? '✔ Sẵn sàng' : `Thiếu ${r.missing} vị trí`}</td></tr>)}</tbody>
            </table>
          </>
        )}
        {uniqInvalid.length > 0 && (
          <div className="note bad" role="alert"><p>Có {uniqInvalid.length} câu đã duyệt nhưng bị loại vì dữ liệu chưa hợp lệ (cần sửa trong ngân hàng):</p>
            <ul>{uniqInvalid.slice(0, 20).map((x) => <li key={x.questionId}>Câu {x.questionId}: {x.reason} — <a href={`#/giao-vien/sua/${encodeURIComponent(x.questionId)}`}>sửa</a></li>)}</ul></div>
        )}
        {rows && rows.some((r) => !r.ready) && <p className="note">Vụ án nào chưa sẵn sàng thì học sinh chưa chơi được vụ án đó (và các vụ sau nó vẫn bị khóa cho đến khi hoàn thành). Thầy/cô có thể <a href="#/giao-vien/nhap">nhập thêm câu hỏi</a> hoặc <a href="#/giao-vien/ngan-hang">duyệt câu đang chờ</a>.</p>}
        <div className="actions">
          <button type="button" className="button" disabled={!scope || !info?.ok || same} onClick={save}>{same ? 'Đang dùng nội dung này' : 'Lưu nội dung cho game'}</button>
          {saved && <a className="small" href="#/tham-tu">Xem game</a>}
        </div>
        {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      </section>
      <section className="panel">
        <h2>Dữ liệu 10 vụ án</h2>
        {REPORT.problems.length === 0 && REPORT.missingOrders.length === 0 ? <p className="note good">Cả {REPORT.valid.length} vụ án có dữ liệu hợp lệ (mỗi vụ 5 vị trí câu hỏi, 5 chứng cứ, 3 kết luận với đúng 1 kết luận đúng).</p>
          : <div className="note bad" role="alert"><ul>{REPORT.problems.map((x) => <li key={x.caseId}>Vụ án {x.order} ({x.caseId}): {x.problems.join('; ')}</li>)}{REPORT.missingOrders.map((n) => <li key={n}>Thiếu vụ án số {n}</li>)}</ul></div>}
      </section>
    </Screen>
  );
}
