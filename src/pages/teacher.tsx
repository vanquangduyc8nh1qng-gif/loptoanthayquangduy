import { Card, Screen } from '../components/ui';
import { QuizGame } from '../games/phep-tinh/QuizGame';
import { findLessonIn } from '../core/programs';
import { stats } from '../core/bankStore';
import { STATUS_LABEL, type Question } from '../core/types';
import { useApp } from '../app/appContext';

const count = (list: Question[], status: Question['sourceStatus']) => list.filter((q) => q.sourceStatus === status).length;

export function TeacherHome() {
  const { questions, registry, persistent, settings } = useApp();
  const ids = [...new Set(questions.map((q) => q.lessonId))];
  const s = stats(questions);
  const last = settings.get().lastBackupAt;
  return (
    <Screen title="Khu vực giáo viên" back="#/">
      <p className="note">Chỉ câu “Đã duyệt” mới xuất hiện trong lượt chơi của học sinh. Việc duyệt do giáo viên thực hiện, phần mềm không tự duyệt.</p>
      <p className="note good">Câu hỏi, chương trình và phạm vi trò chơi được đồng bộ cho cả lớp. Sau khi chỉnh sửa, chờ trạng thái “Đã đồng bộ” ở đầu trang.</p>
      {!persistent && <p className="note bad" role="alert">Trình duyệt đang chặn việc lưu dữ liệu, nên mọi thay đổi sẽ mất khi đóng trang.</p>}
      {!last && s.total > 0 && <p className="note">Chưa có bản sao lưu nào. Nên vào “Sao lưu và khôi phục” để tải một bản về máy.</p>}
      <div className="grid">
        <Card href="#/giao-vien/hoc-sinh" icon="🔑" title="Học sinh và mã vào lớp" text="Xem, đổi mã vào lớp; cấp mật khẩu mới cho em quên; khóa, xóa tài khoản" />
        <Card href="#/giao-vien/chuong-trinh" icon="📚" title="Thiết lập chương trình học" text={`${registry.length} chương trình (bộ sách), các khối lớp 3 đến 9`} />
        <Card href="#/giao-vien/ngan-hang" icon="🗂️" title="Quản lý ngân hàng câu hỏi" text={`${s.total} câu: ${s.approved} đã duyệt, ${s.pending} chờ duyệt`} />
        <Card href="#/giao-vien/nhap" icon="📥" title="Nhập ngân hàng câu hỏi" text="Chọn lớp, bộ sách, bài, rồi nhập JSON" />
        <Card href="#/giao-vien/tao" icon="✍️" title="Tạo câu hỏi mới" text="Nhập một câu ngay trên phần mềm" />
        <Card href="#/giao-vien/de-dau-tri" icon="⚔️" title="Nạp đề cho game Đấu Trí" text="Tải tệp Word hoặc dán đề, đăng lên cho học sinh chơi" />
        <Card href="#/giao-vien/dinh-toan" icon="🏔️" title="Game Chinh phục đỉnh Toán học" text="Chọn nội dung cho game, xem số câu đủ điều kiện" />
        <Card href="#/giao-vien/giai-cuu" icon="🛡️" title="Game Giải cứu vương quốc" text="Chọn nội dung cho game, xem số câu đủ điều kiện" />
        <Card href="#/giao-vien/tham-tu" icon="🔍" title="Game Thám tử Toán học" text="Chọn nội dung cho game, xem vụ án nào đủ câu hỏi" />
        <Card href="#/giao-vien/du-lieu" icon="💾" title="Sao lưu và khôi phục" text="Xuất JSON, sao lưu, khôi phục" />
        <Card href="#/giao-vien/he-thong" icon="⚙️" title="Cài đặt hệ thống" text="Phiên bản, dữ liệu, hướng dẫn" />
      </div>
      <h2>Tổng quan theo bài</h2>
      {!ids.length && <p className="note">Chưa có câu hỏi nào.</p>}
      <div className="grid">
        {ids.map((id) => {
          const list = questions.filter((q) => q.lessonId === id);
          const f = findLessonIn(registry, id);
          return <Card key={id} href={`#/giao-vien/bai/${id}`} icon="📋" title={f ? `Lớp ${f.program.grade}. Bài ${f.lesson.number}. ${f.lesson.title}` : `Bài chưa có trong chương trình (${id})`}
            text={`${list.length} câu: ${count(list, 'Approved')} đã duyệt, ${count(list, 'Reviewed')} chờ duyệt, ${count(list, 'Draft')} nháp`} />;
        })}
      </div>
    </Screen>
  );
}

export function TeacherLesson({ lessonId }: { lessonId: string }) {
  const { registry, questions } = useApp();
  const f = findLessonIn(registry, lessonId)!;
  const list = questions.filter((q) => q.lessonId === lessonId);
  return (
    <Screen title={`Lớp ${f.program.grade}. Bài ${f.lesson.number}. ${f.lesson.title}`} back="#/giao-vien">
      <p className="note">Tổng cộng {list.length} câu: {count(list, 'Approved')} đã duyệt, {count(list, 'Reviewed')} chờ duyệt, {count(list, 'Draft')} nháp, {count(list, 'Rejected')} bị từ chối.</p>
      {list.length > 0 && <p><a className="button" href={`#/giao-vien/thu/${lessonId}`}>Chạy thử tất cả {list.length} câu</a></p>}
      <ol className="review">
        {list.map((q) => (
          <li key={q.questionId}>
            <p className="level">{q.questionId} · {q.difficulty} · {STATUS_LABEL[q.sourceStatus]}</p>
            <p><strong>{q.question}</strong></p>
            {q.image && <img className="qimg" src={q.image} alt="Hình minh họa" />}
            <ul>
              {q.options.map((o) => (
                <li key={o.id}>{o.id === q.correctAnswer ? '✅ ' : ''}{o.id}. {o.text}</li>
              ))}
            </ul>
            {q.hint && <p>Gợi ý: {q.hint}</p>}
            <p>Lời giải: {q.explanation}</p>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

const TRIAL_NOTE = 'Chế độ giáo viên chạy thử: gồm cả câu chưa duyệt, không phải lượt chơi chính thức và không đổi trạng thái câu hỏi.';

export function TeacherTry({ lessonId }: { lessonId: string }) {
  const { questions, settings } = useApp();
  const list = questions.filter((q) => q.lessonId === lessonId);
  const back = `#/giao-vien/bai/${lessonId}`;
  if (!list.length) return <Screen title="Chạy thử" back={back}><p className="note">Bài này chưa có câu hỏi.</p></Screen>;
  return (
    <>
      <p className="note">{TRIAL_NOTE}</p>
      <QuizGame key={lessonId} questions={list} exitHref={back} scope={`thu-${lessonId}`} trial defaultCount={settings.get().defaultCount} />
    </>
  );
}

export function TeacherTryOne({ questionId }: { questionId: string }) {
  const { questions } = useApp();
  const q = questions.find((x) => x.questionId === questionId);
  const back = '#/giao-vien/ngan-hang';
  if (!q) return <Screen title="Chạy thử" back={back}><p className="note">Không tìm thấy câu hỏi {questionId}.</p></Screen>;
  return (
    <>
      <p className="note">{TRIAL_NOTE} Đang chạy thử câu {q.questionId}.</p>
      <QuizGame key={questionId} questions={[q]} exitHref={back} scope={`thu-cau-${questionId}`} trial single />
    </>
  );
}
