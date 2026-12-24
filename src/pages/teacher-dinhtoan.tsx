import { useMemo, useState } from 'react';
import { Screen } from '../components/ui';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { DT, STAGES, describeScope, scopeKey, setScope, stagePool, totals, type Scope } from '../core/dinhtoan';
import { useApp } from '../app/appContext';
import { useSyncExternalStore } from 'react';

const toScope = (p: Pick): Scope | null => (p.grade && p.bookId ? { grade: p.grade, bookId: p.bookId, ...(p.semester === 1 || p.semester === 2 ? { semester: p.semester } : {}), ...(p.topicId ? { topicId: p.topicId } : {}), ...(p.lessonId ? { lessonId: p.lessonId } : {}) } as Scope : null);

/** Trang giáo viên: chọn nội dung cho game và xem số câu đã duyệt đủ điều kiện ở từng chặng. */
export function TeacherDinhToan() {
  const app = useApp();
  const st = useSyncExternalStore(app.dinhToan.subscribe, app.dinhToan.get);
  const saved = st.scope;
  const [pick, setPick] = useState<Pick>(saved ?? {});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const scope = toScope(pick);
  const info = scope ? describeScope(app.registry, scope) : null;
  const pools = useMemo(() => (scope && info?.ok ? STAGES.map((s) => stagePool(app.questions, app.registry, scope, s)) : null), [scope, info, app.questions, app.registry]);
  const same = !!scope && !!saved && scopeKey(scope) === scopeKey(saved);
  const savedInfo = saved ? describeScope(app.registry, saved) : null;
  const t = saved ? totals(st, scopeKey(saved)) : null;
  const save = () => {
    if (!scope) return;
    if (st.inProgress && !window.confirm('Hiện có một lượt chơi dở của học sinh. Đổi nội dung sẽ bỏ lượt dở đó (thành tích đã lưu vẫn giữ). Tiếp tục?')) return;
    const r = app.dinhToan.set(setScope(app.dinhToan.get(), scope, new Date().toISOString()));
    setMsg(r.ok ? { ok: true, text: 'Đã lưu nội dung cho game. Học sinh chỉ chơi được trong phạm vi này.' } : { ok: false, text: r.error });
  };
  const clear = () => {
    if (!window.confirm('Bỏ nội dung đã chọn? Game sẽ báo “chưa có nội dung” cho đến khi thầy/cô chọn lại. Thành tích đã lưu không bị xóa.')) return;
    const r = app.dinhToan.set(setScope(app.dinhToan.get(), null, new Date().toISOString()));
    setMsg(r.ok ? { ok: true, text: 'Đã bỏ nội dung đã chọn.' } : { ok: false, text: r.error });
  };
  const invalid = pools ? pools.flatMap((p, i) => p.invalid.map((x) => ({ ...x, stage: i + 1 }))) : [];
  return (
    <Screen title="Game Chinh phục đỉnh Toán học" back="#/giao-vien">
      <p className="note">Chọn nội dung (lớp, bộ sách, và nếu muốn thì học kỳ, chủ đề, bài học) mà học sinh sẽ chơi. Game chỉ dùng câu hỏi <b>đã duyệt</b>, đúng nội dung này và đúng mức độ của từng chặng. Phần mềm không tự chọn bài thay thầy/cô.</p>
      <section className="panel">
        <h2>Nội dung hiện đang dùng</h2>
        {saved ? <p>{savedInfo?.text}{savedInfo && !savedInfo.ok ? ' — không còn dùng được, hãy chọn lại.' : ''}</p> : <p className="note bad">Chưa chọn. Học sinh sẽ thấy thông báo chưa có nội dung.</p>}
        {t && saved && <p className="meta">Thành tích đã lưu cho nội dung này: {t.completed}/5 chặng hoàn thành, {t.stars}/15 sao, {t.score} điểm.</p>}
        {saved && <p><button type="button" className="small" onClick={clear}>Bỏ nội dung đã chọn</button></p>}
      </section>
      <section className="panel">
        <h2>Chọn nội dung mới</h2>
        <div className="filters"><CurriculumPicker registry={app.registry} value={pick} onChange={(v) => { setPick(v); setMsg(null); }} /></div>
        <p className="meta">Chọn ít nhất lớp và bộ sách. Chọn thêm học kỳ, chủ đề hoặc bài để thu hẹp phạm vi.</p>
        {info && <p>{info.text}{info.ok ? '' : ' (không dùng được)'}</p>}
        {pools && (
          <table className="table" aria-label="Số câu hỏi đủ điều kiện theo chặng">
            <thead><tr><th>Chặng</th><th>Mức độ</th><th>Câu đã duyệt dùng được</th><th>Cần</th><th>Tình trạng</th></tr></thead>
            <tbody>
              {STAGES.map((s, i) => (
                <tr key={s.n}><td>{s.n}. {s.name}</td><td>{s.level}</td><td>{pools[i].valid.length}</td><td>{DT.questionsPerStage}</td>
                  <td>{pools[i].missing === 0 ? '✔ Đủ' : `Thiếu ${pools[i].missing} câu`}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        {invalid.length > 0 && (
          <div className="note bad" role="alert"><p>Có {invalid.length} câu đã duyệt nhưng bị loại vì dữ liệu chưa hợp lệ (cần sửa trong ngân hàng):</p>
            <ul>{invalid.slice(0, 20).map((x) => <li key={x.questionId}>Chặng {x.stage}, câu {x.questionId}: {x.reason} — <a href={`#/giao-vien/sua/${encodeURIComponent(x.questionId)}`}>sửa</a></li>)}</ul></div>
        )}
        {pools && pools.some((p) => p.missing > 0) && <p className="note">Chặng nào thiếu câu thì học sinh chưa chơi được chặng đó. Thầy/cô có thể <a href="#/giao-vien/nhap">nhập thêm câu hỏi</a> hoặc <a href="#/giao-vien/ngan-hang">duyệt câu đang chờ</a> (mức độ của câu hỏi phải đúng với chặng).</p>}
        <div className="actions">
          <button type="button" className="button" disabled={!scope || !info?.ok || same} onClick={save}>{same ? 'Đang dùng nội dung này' : 'Lưu nội dung cho game'}</button>
          {saved && <a className="small" href="#/dinh-toan">Xem game</a>}
        </div>
        {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      </section>
    </Screen>
  );
}
