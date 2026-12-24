import { useState } from 'react';
import { Screen } from '../components/ui';
import { CurriculumPicker, type Pick } from '../components/CurriculumPicker';
import { applyImport, importPack, parseImport, type ImportItem, type ImportReport } from '../core/bankStore';
import { findProgram } from '../core/programs';
import type { Question } from '../core/types';
import { downloadJson } from '../components/download';
import { useApp } from '../app/appContext';

type Mode = 'check' | 'preview' | 'confirm';
const KINDS: [keyof ImportItem['problems'], string][] = [['structure', 'Lỗi cấu trúc dữ liệu'], ['program', 'Lỗi thông tin chương trình học'], ['content', 'Lỗi nội dung câu hỏi']];

/** Bộ câu soạn sẵn, nạp một lần cho cả 73 bài. Câu vào ở trạng thái Chờ duyệt như mọi câu nhập khác. */
function ReadyPack() {
  const { registry, bank: store } = useApp();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const program = findProgram(registry, 4, 'kntt');
  const load = async () => {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch('/bo-cau/toan4.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('không tải được bộ câu.');
      const list = await res.json() as Question[];
      let out = { added: 0, skipped: 0, errors: [] as string[] };
      const r = store.update((st) => { const p = importPack(st, list, program!, store.getQuestions()); out = p; return p.state; });
      if (!r.ok) throw new Error(r.error);
      setMsg(out.added ? { ok: true, text: `Đã nạp ${out.added} câu, tất cả ở trạng thái Chờ duyệt.${out.skipped ? ` Bỏ qua ${out.skipped} câu đã có hoặc không khớp chương trình.` : ''}` }
        : { ok: !out.errors.length, text: out.errors.length ? `Không nạp được câu nào. ${out.errors[0]}` : 'Bộ câu này đã có trong ngân hàng, không nạp thêm.' });
    } catch (e) { setMsg({ ok: false, text: `Chưa nạp được: ${e instanceof Error ? e.message : 'lỗi không rõ'}` }); }
    setBusy(false);
  };
  if (!program) return null;
  return (
    <div className="panel">
      <h2>Bộ câu soạn sẵn: Toán 4, Kết nối tri thức</h2>
      <p>876 câu cho đủ 73 bài, mỗi bài 12 câu từ Nhận biết đến Vận dụng cao, có gợi ý và lời giải. Câu do AI soạn nên thầy/cô cần xem trước khi duyệt.</p>
      <button type="button" className="button" disabled={busy} onClick={() => void load()}>{busy ? 'Đang nạp…' : 'Nạp bộ câu lớp 4'}</button>
      {msg && <p className={`note ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text} {msg.ok && <a href="#/giao-vien/ngan-hang">Xem và duyệt trong ngân hàng</a>}</p>}
    </div>
  );
}

export function TeacherImport() {
  const { registry, questions, bank: store } = useApp();
  const [pick, setPick] = useState<Pick>({});
  const [type, setType] = useState('multiple-choice');
  const [method, setMethod] = useState<'file' | 'paste'>('paste');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [report, setReport] = useState<ImportReport | null>(null);
  const [mode, setMode] = useState<Mode>('check');
  const [ack, setAck] = useState(false);
  const [done, setDone] = useState<{ ok: boolean; text: string } | null>(null);

  const program = pick.grade && pick.bookId ? findProgram(registry, pick.grade, pick.bookId) : undefined;
  const topic = program?.topics.find((t) => t.topicId === pick.topicId);
  const lesson = topic?.lessons.find((l) => l.lessonId === pick.lessonId);
  const ready = !!(program && pick.semester && topic && lesson);
  const target = ready ? { program: program!, semester: pick.semester!, topicId: topic!.topicId, lessonId: lesson!.lessonId } : null;

  const reset = () => { setReport(null); setDone(null); setAck(false); };
  const run = (m: Mode) => { if (!target) return; reset(); setMode(m); setReport(parseImport(text, target, questions)); };
  const cancel = () => { setText(''); setFileName(''); reset(); };
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5_000_000) { setDone({ ok: false, text: 'Tệp quá lớn (trên 5 MB). Hãy chia nhỏ thành nhiều tệp.' }); return; }
    try { setText(await file.text()); setFileName(file.name); reset(); }
    catch { setDone({ ok: false, text: 'Không đọc được tệp này.' }); }
  };
  const skipped = report ? report.counts.invalid + report.counts.dupId + report.counts.dupContent : 0;
  const canConfirm = !!report && !report.fatal && !report.headerErrors.length && report.counts.valid > 0 && (skipped === 0 || ack);

  const doImport = () => {
    if (!target) return;
    const fresh = parseImport(text, target, store.getQuestions());
    if (fresh.fatal || !fresh.counts.valid || fresh.headerErrors.length) { setReport(fresh); return; }
    const r = store.update((st) => applyImport(st, fresh));
    if (r.ok) {
      setDone({ ok: true, text: `Đã nhập ${fresh.counts.valid} câu vào Lớp ${program!.grade}, Bài ${lesson!.number}, tất cả ở trạng thái Chờ duyệt.${skipped ? ` ${skipped} câu lỗi hoặc trùng đã được bỏ qua theo xác nhận của thầy/cô.` : ''}` });
      setText(''); setFileName(''); setReport(null);
    } else setDone({ ok: false, text: r.error });
  };
  const sample = () => downloadJson('math-adventure-mau-nhap-de.json', {
    schemaVersion: '2.0', curriculum: ready ? { grade: program!.grade, bookId: program!.bookId, semester: pick.semester, topicId: topic!.topicId, lessonId: lesson!.lessonId } : { grade: 4, bookId: 'kntt', semester: 1, topicId: 'g4-cd05', lessonId: 'g4-b25' },
    questions: [{ questionId: 'ma-cau-hoi-1', knowledgePoint: lesson?.title ?? 'Tên kiến thức', difficulty: 'Nhận biết', questionType: 'multiple-choice', question: 'Nội dung câu hỏi',
      options: [{ id: 'A', text: 'Phương án A' }, { id: 'B', text: 'Phương án B' }, { id: 'C', text: 'Phương án C' }, { id: 'D', text: 'Phương án D' }], correctAnswer: 'A', explanation: 'Lời giải', hint: 'Gợi ý' }],
  });

  return (
    <Screen title="Nhập ngân hàng câu hỏi" back="#/giao-vien">
      <p className="note">Bước 1: chọn đúng bài học. Bước 2: chọn tệp hoặc dán JSON. Bước 3: kiểm tra, xem trước rồi xác nhận. Mọi câu nhập vào đều ở trạng thái <b>Chờ duyệt</b>, kể cả khi tệp ghi là đã duyệt. Dữ liệu trong tệp phải khớp với bài đã chọn, phần mềm không tự chuyển sang bài khác.</p>
      {done && <p className={`note ${done.ok ? 'good' : 'bad'}`} role="status">{done.text} {done.ok && <a href="#/giao-vien/ngan-hang">Xem ngân hàng câu hỏi</a>}</p>}
      <ReadyPack />
      <div className="panel">
        <h2>Bước 1. Chọn bài học</h2>
        <div className="formgrid">
          <CurriculumPicker registry={registry} required value={pick} onChange={(v) => { setPick(v); reset(); }} />
          <label>Dạng câu hỏi
            <select value={type} onChange={(e) => setType(e.target.value)}><option value="multiple-choice">Trắc nghiệm 4 phương án (A, B, C, D)</option></select>
          </label>
          <label>Phương thức nhập
            <select value={method} onChange={(e) => setMethod(e.target.value as 'file' | 'paste')}><option value="paste">Dán nội dung JSON</option><option value="file">Tải tệp JSON</option></select>
          </label>
        </div>
        {ready && <p className="note good">Sẽ nhập vào: Lớp {program!.grade} · {program!.bookName} · Học kỳ {pick.semester} · Chủ đề {topic!.number}. {topic!.title} · Bài {lesson!.number}. {lesson!.title}</p>}
        {!ready && <p className="meta">Hãy chọn đủ khối lớp, bộ sách, học kỳ, chủ đề và bài học để tiếp tục.</p>}
      </div>

      <div className="panel">
        <h2>Bước 2. {method === 'file' ? 'Chọn tệp JSON' : 'Dán nội dung JSON'}</h2>
        <div className="actions">
          {method === 'file' && (
            <label className="small filebtn">📂 Chọn tệp JSON
              <input type="file" accept=".json,application/json" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          )}
          {fileName && <span>Đã tải: {fileName}</span>}
          <button type="button" className="small" onClick={sample}>Tải tệp mẫu</button>
        </div>
        <label className="field">Nội dung JSON (sau khi chọn tệp, vẫn có thể sửa lại tại đây)
          <textarea className="jsonbox" rows={12} spellCheck={false} value={text} onChange={(e) => { setText(e.target.value); reset(); }} placeholder="Dán nội dung JSON vào đây…" />
        </label>
        <div className="actions">
          <button type="button" className="small" disabled={!ready} onClick={() => run('check')}>Kiểm tra dữ liệu</button>
          <button type="button" className="small" disabled={!ready} onClick={() => run('preview')}>Xem trước</button>
          <button type="button" className="button" disabled={!ready} onClick={() => run('confirm')}>Nhập vào ngân hàng</button>
          <button type="button" className="small" onClick={cancel}>Hủy thao tác nhập</button>
        </div>
      </div>

      {report?.fatal && <p className="note bad" role="alert">{report.fatal}</p>}
      {report && !report.fatal && (
        <section className="panel" aria-label="Kết quả kiểm tra">
          <h2>Kết quả kiểm tra</h2>
          <ul className="stats">
            <li><b>{report.counts.total}</b> Số câu trong tệp</li>
            <li><b>{report.counts.valid}</b> Số câu hợp lệ (dự kiến nhập)</li>
            <li><b>{report.counts.invalid}</b> Số câu lỗi</li>
            <li><b>{report.counts.dupId}</b> Số câu trùng mã</li>
            <li><b>{report.counts.dupContent}</b> Số câu trùng nội dung</li>
          </ul>
          {report.headerErrors.length > 0 && (
            <div className="note bad" role="alert"><p><b>Lỗi thông tin chương trình học:</b></p><ul>{report.headerErrors.map((e, i) => <li key={i}>{e}</li>)}</ul></div>
          )}
          {skipped > 0 && (
            <div className="note bad">
              <p><b>Có {skipped} câu không thể nhập.</b> Thầy/cô có thể sửa ngay trong ô JSON ở trên rồi bấm Kiểm tra lại.</p>
              <ul className="issues">
                {report.items.filter((i) => i.kind !== 'valid').map((i) => (
                  <li key={i.index}><b>Câu thứ {i.index + 1} ({i.id}):</b>
                    {i.kind === 'invalid' && KINDS.filter(([k]) => i.problems[k].length).map(([k, label]) => <div key={k}>{label}: {i.problems[k].join(' ')}</div>)}
                    {i.kind === 'dupId' && <div> trùng mã với câu đã có hoặc đã xuất hiện trước trong tệp ({i.dupOf}).</div>}
                    {i.kind === 'dupContent' && <div> trùng nội dung với câu {i.dupOf}.</div>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {report.items.some((i) => i.kind === 'valid' && i.warnings.length) && (
            <p className="note">Lưu ý: {report.items.filter((i) => i.kind === 'valid' && i.warnings.length).length} câu hợp lệ chưa có gợi ý (vẫn nhập được).</p>
          )}
          <p className="meta">Kiểm tra này chỉ xem cấu trúc, mã, đáp án và trùng lặp. Phần mềm không kiểm tra được nội dung toán học đúng hay sai, thầy/cô cần xem và duyệt từng câu.</p>
          {report.counts.resetApproved > 0 && <p className="note">{report.counts.resetApproved} câu trong tệp ghi “Approved” sẽ được đưa về Chờ duyệt, vì chỉ giáo viên bấm Duyệt trong phần mềm mới được duyệt.</p>}

          {(mode === 'preview' || mode === 'confirm') && report.counts.valid > 0 && (
            <>
              <h3>Xem trước {report.counts.valid} câu sẽ được nhập</h3>
              <table className="preview">
                <thead><tr><th>Mã</th><th>Nội dung</th><th>Mức độ</th><th>Đáp án</th></tr></thead>
                <tbody>
                  {report.items.filter((i) => i.kind === 'valid').map((i) => {
                    const q = i.question!;
                    return (
                      <tr key={i.index}>
                        <td>{q.questionId}</td>
                        <td>{q.question}<details><summary>Phương án, gợi ý, lời giải</summary>
                          <ul>{q.options.map((o) => <li key={o.id}>{o.id === q.correctAnswer ? '✅ ' : ''}{o.id}. {o.text}</li>)}</ul>
                          <p>Gợi ý: {q.hint || '(chưa có)'}</p><p>Lời giải: {q.explanation}</p></details></td>
                        <td>{q.difficulty}</td><td>{q.correctAnswer}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}

          {mode === 'confirm' && (
            <div className="confirmbox">
              {report.counts.valid === 0 || report.headerErrors.length > 0 ? <p className="note bad">Không có câu hợp lệ nào để nhập. Hãy sửa lỗi rồi kiểm tra lại, hoặc bấm “Hủy thao tác nhập”.</p> : (
                <>
                  <p>Sắp nhập <b>{report.counts.valid}</b> câu vào Lớp {program!.grade}, Bài {lesson!.number}, trạng thái <b>Chờ duyệt</b>. Các câu hiện có không bị ghi đè hay xóa.</p>
                  {skipped > 0 && (
                    <label className="check"><input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                      Tôi hiểu {skipped} câu lỗi hoặc trùng sẽ bị bỏ qua, chỉ nhập các câu hợp lệ.</label>
                  )}
                  <div className="actions">
                    <button type="button" className="button" disabled={!canConfirm} onClick={doImport}>Xác nhận nhập ngân hàng</button>
                    <button type="button" className="small" onClick={cancel}>Hủy toàn bộ lần nhập</button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      )}
    </Screen>
  );
}
