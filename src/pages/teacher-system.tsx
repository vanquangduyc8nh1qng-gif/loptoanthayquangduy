import { Screen } from '../components/ui';
import { validateDetailed } from '../core/validate';
import { findProgram } from '../core/programs';
import { DIFFICULTIES } from '../core/types';
import { useApp } from '../app/appContext';

const kb = (b: number) => (b < 1024 ? `${b} byte` : `${(b / 1024).toFixed(1)} KB`);
const when = (s?: string) => (s ? new Date(s).toLocaleString('vi-VN') : 'Chưa có');
const NAMES: Record<string, string> = { bank: 'Ngân hàng câu hỏi', curriculum: 'Chương trình học', history: 'Lịch sử luyện tập', settings: 'Cài đặt' };

export function TeacherSystem() {
  const app = useApp();
  const { registry, questions, settings, version } = app;
  const bad: string[] = [];
  for (const q of questions) {
    const p = findProgram(registry, q.grade, q.bookId);
    if (!p) { bad.push(`${q.questionId}: không thuộc bộ sách nào đang có (lớp ${q.grade}, ${q.bookId}).`); continue; }
    const r = validateDetailed(q, p, { levels: DIFFICULTIES });
    const all = [...r.structure, ...r.program, ...r.content];
    if (all.length) bad.push(`${q.questionId}: ${all[0]}`);
  }
  const lessons = registry.reduce((n, p) => n + p.topics.reduce((m, t) => m + t.lessons.length, 0), 0);
  return (
    <Screen title="Cài đặt hệ thống" back="#/giao-vien">
      <section className="panel">
        <h2>Thông tin phần mềm</h2>
        <p>Phiên bản: <b>{version}</b></p>
        <p>Ngân hàng câu hỏi: <b>Đồng bộ dùng chung cho lớp học</b></p>
        <p>Bản nháp dự phòng trên máy này: <b>{app.persistent ? 'Có' : 'Không (hãy sao lưu thường xuyên)'}</b></p>
        <p>Sao lưu gần nhất: {when(settings.get().lastBackupAt)} · Khôi phục gần nhất: {when(settings.get().lastRestoreAt)}</p>
        <p><a href="#/giao-vien/du-lieu">Đi tới Sao lưu và khôi phục</a></p>
      </section>
      <section className="panel">
        <h2>Tình trạng dữ liệu</h2>
        <p>{registry.length} bộ sách · {lessons} bài học · {questions.length} câu hỏi ({questions.filter((q) => q.sourceStatus === 'Approved').length} đã duyệt).</p>
        {bad.length === 0 ? <p className="note good" role="status">Đã kiểm tra: mọi câu hỏi đều khớp với chương trình học.</p>
          : <div className="note bad" role="alert"><p>Có {bad.length} câu hỏi cần xem lại:</p><ul>{bad.slice(0, 20).map((b, i) => <li key={i}>{b}</li>)}</ul></div>}
      </section>
      <section className="panel">
        <h2>Nơi lưu trữ</h2>
        <p>Câu hỏi, chương trình và phạm vi trò chơi lưu trong kho dùng chung. Tiến độ chơi và lịch sử luyện tập lưu riêng trên từng máy.</p>
        <p>Bộ nhớ trên máy: <b>{{ indexeddb: 'IndexedDB (bản nháp và tiến độ chơi)', localstorage: 'Nơi lưu cũ của trình duyệt (tạm thời)', memory: 'Chỉ trong phiên này (không lưu lâu dài)' }[app.persistence.engine]}</b></p>
        <p>Chuyển dữ liệu từ bản cũ: <b>{{ fresh: 'Máy mới, chưa có dữ liệu cũ', migrated: 'Đã chuyển và đối chiếu thành công', already: 'Đã hoàn tất từ trước', conflict: 'Cần xử lý: dữ liệu cũ và mới khác nhau', failed: 'Chưa chuyển được (đang dùng dữ liệu cũ)', unavailable: 'IndexedDB không dùng được (đang dùng dữ liệu cũ)' }[app.persistence.info.state]}</b></p>
        {app.persistence.info.counts && <p className="meta">Lúc chuyển: {app.persistence.info.counts.questionsEffective} câu hỏi ({app.persistence.info.counts.approved} đã duyệt, {app.persistence.info.counts.reviewed} chờ duyệt).</p>}
        {app.persistence.info.note && <p className="note">{app.persistence.info.note}</p>}
        <h2>Dung lượng lưu trữ</h2>
        <ul>{app.usage().map((u) => <li key={u.name}>{NAMES[u.name] ?? u.name}: {kb(u.bytes)}</li>)}</ul>
      </section>
      <section className="panel">
        <h2>Hướng dẫn sử dụng nhanh</h2>
        <ol>
          <li>Thiết lập chương trình: vào “Thiết lập chương trình học”, thêm bộ sách, chủ đề, bài học (hoặc nhập mục lục JSON).</li>
          <li>Nhập câu hỏi: chọn Khối lớp → Bộ sách → Học kỳ → Chủ đề → Bài học, rồi tải tệp hoặc dán JSON, bấm Kiểm tra, Xem trước, Nhập.</li>
          <li>Duyệt câu hỏi: chỉ câu “Đã duyệt” mới xuất hiện trong trò chơi của học sinh.</li>
          <li>Sau khi lưu hoặc duyệt, chờ dòng “Đã đồng bộ” trước khi đóng trang. Học sinh tự nhận nội dung mới hoặc tải lại trang để cập nhật ngay.</li>
          <li>Khi mất mạng, bản nháp được giữ trên máy và tự thử đồng bộ khi có mạng trở lại. Có thể tải tệp sao lưu để giữ thêm một bản.</li>
        </ol>
      </section>
    </Screen>
  );
}
