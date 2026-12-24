import { useState } from 'react';
import { Screen } from '../components/ui';
import { downloadJson } from '../components/download';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { exportPayload, filterQuestions } from '../core/bankStore';
import { makeBackup, parseBackup, type RestoreReport } from '../core/appData';
import { useApp } from '../app/appContext';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const when = (s?: string) => (s ? new Date(s).toLocaleString('vi-VN') : 'Chưa có');

export function TeacherData() {
  const app = useApp();
  const { registry, questions, history, settings, version } = app;
  const [pick, setPick] = useState<Pick>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [rep, setRep] = useState<RestoreReport | null>(null);
  const [ack, setAck] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const list = filterQuestions(questions, { grade: pick.grade, bookId: pick.bookId, semester: pick.semester, topicId: pick.topicId, lessonId: pick.lessonId });
  const backupNow = () => {
    const at = new Date().toISOString();
    downloadJson(`sao-luu_math-adventure_v${version}_${stamp()}.json`, makeBackup({ version, at, programs: registry, questions, history: history.get(), dinhToan: app.dinhToan.get(), giaiCuu: app.giaiCuu.get(), thamTu: app.thamTu.get() }));
    settings.set({ ...settings.get(), lastBackupAt: at });
    setMsg({ ok: true, text: 'Đã tạo tệp sao lưu toàn bộ. Hãy cất tệp ở nơi an toàn (USB, ổ đĩa khác).' });
  };
  const readFile = async (f: File | undefined) => {
    setRep(null); setAck(false); setDone(null);
    if (!f) return;
    setRep(parseBackup(await f.text()));
  };
  const cur = { programs: registry.length, lessons: registry.reduce((n, p) => n + p.topics.reduce((m, t) => m + t.lessons.length, 0), 0), questions: questions.length, approved: questions.filter((q) => q.sourceStatus === 'Approved').length, history: history.get().entries.length };
  const ok = !!rep?.backup && !rep.fatal && rep.errors.length === 0;

  return (
    <Screen title="Sao lưu, xuất và khôi phục dữ liệu" back="#/giao-vien">
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</p>}
      {!app.persistent && <p className="note bad" role="alert">Trình duyệt hiện không cho lưu dữ liệu lâu dài. Hãy sao lưu thường xuyên.</p>}

      <section className="panel">
        <h2>Sao lưu toàn bộ</h2>
        <p className="meta">Gồm chương trình học, ngân hàng câu hỏi và lịch sử luyện tập. Lần sao lưu gần nhất: {when(settings.get().lastBackupAt)}.</p>
        <button type="button" className="button" onClick={backupNow}>Tải tệp sao lưu toàn bộ</button>
      </section>

      <section className="panel">
        <h2>Xuất ngân hàng câu hỏi (JSON)</h2>
        <CurriculumPicker registry={registry} value={pick} onChange={setPick} includeHidden />
        <p className="meta">Sẽ xuất {list.length} câu hỏi. Không chọn gì thì xuất toàn bộ.</p>
        <button type="button" className="button" disabled={!list.length} onClick={() => { downloadJson(`ngan-hang_${pick.lessonId ?? pick.topicId ?? (pick.grade ? 'lop' + pick.grade : 'tat-ca')}_${stamp()}.json`, exportPayload(list, new Date().toISOString())); setMsg({ ok: true, text: `Đã xuất ${list.length} câu hỏi.` }); }}>Xuất {list.length} câu hỏi</button>
      </section>

      <section className="panel">
        <h2>Khôi phục từ bản sao lưu</h2>
        <p className="note bad">Khôi phục sẽ thay thế toàn bộ dữ liệu hiện tại bằng nội dung trong tệp sao lưu.</p>
        <label className="field">Chọn tệp sao lưu (.json)<input type="file" accept=".json,application/json" onChange={(e) => readFile(e.target.files?.[0])} /></label>
        {rep?.fatal && <p className="note bad" role="alert">{rep.fatal}</p>}
        {rep && !rep.fatal && (
          <div role="status">
            <table className="table"><thead><tr><th></th><th>Hiện tại</th><th>Trong tệp sao lưu</th></tr></thead><tbody>
              <tr><td>Bộ sách</td><td>{cur.programs}</td><td>{rep.counts?.programs}</td></tr>
              <tr><td>Bài học</td><td>{cur.lessons}</td><td>{rep.counts?.lessons}</td></tr>
              <tr><td>Câu hỏi</td><td>{cur.questions}</td><td>{rep.counts?.questions}</td></tr>
              <tr><td>Đã duyệt</td><td>{cur.approved}</td><td>{rep.counts?.approved}</td></tr>
              <tr><td>Lần luyện tập</td><td>{cur.history}</td><td>{rep.counts?.history}</td></tr>
            </tbody></table>
            <p className="meta">Tệp tạo lúc {when(rep.backup?.createdAt)}, phiên bản {rep.backup?.appVersion}.</p>
            {rep.errors.length > 0 && <div className="note bad" role="alert"><p>Tệp có lỗi nên không thể khôi phục:</p><ul>{rep.errors.slice(0, 20).map((e, i) => <li key={i}>{e}</li>)}</ul>{rep.errors.length > 20 && <p>… và {rep.errors.length - 20} lỗi khác.</p>}</div>}
            {ok && (
              <>
                <p><button type="button" className="small" onClick={backupNow}>Tải bản sao lưu dữ liệu hiện tại trước</button></p>
                <label className="check"><input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} /> Tôi hiểu dữ liệu hiện tại sẽ bị thay thế</label>
                <div className="actions">
                  <button type="button" className="button danger" disabled={!ack} onClick={() => {
                    if (!window.confirm('Khôi phục và thay thế toàn bộ dữ liệu hiện tại?')) return;
                    void app.restore(rep.backup!).then((r) => {
                      if (r.ok) { setDone(`Đã khôi phục và ghi xong: ${rep.counts?.programs} bộ sách, ${rep.counts?.questions} câu hỏi (${rep.counts?.approved} đã duyệt).`); setRep(null); setAck(false); }
                      else setMsg({ ok: false, text: r.error });
                    });
                  }}>Khôi phục dữ liệu</button>
                  <button type="button" className="small" onClick={() => { setRep(null); setAck(false); }}>Hủy</button>
                </div>
              </>
            )}
          </div>
        )}
        {done && <p className="note good" role="status">{done}</p>}
      </section>
    </Screen>
  );
}
