import { findProgram, gradesOf, programsOfGrade } from '../core/programs';
import type { Registry } from '../core/programs';

export interface Pick { grade?: number; bookId?: string; semester?: number; topicId?: string; lessonId?: string }
type Level = 'grade' | 'book' | 'semester' | 'topic' | 'lesson';

/**
 * Các ô chọn phụ thuộc nhau: Khối lớp > Bộ sách > Học kỳ > Chủ đề > Bài học.
 * Chỉ hiện bộ sách của khối lớp đã chọn, chủ đề của học kỳ đã chọn, bài học của chủ đề đã chọn.
 * required: bắt buộc chọn (không có mục "Tất cả"), dùng khi nhập hoặc tạo câu hỏi.
 */
export function CurriculumPicker({ registry, value, onChange, required = false, upTo = 'lesson', includeHidden = false }: {
  registry: Registry; value: Pick; onChange: (v: Pick) => void; required?: boolean; upTo?: Level; includeHidden?: boolean;
}) {
  const order: Level[] = ['grade', 'book', 'semester', 'topic', 'lesson'];
  const show = (l: Level) => order.indexOf(l) <= order.indexOf(upTo);
  const books = value.grade ? programsOfGrade(registry, value.grade, includeHidden) : [];
  const program = value.grade && value.bookId ? findProgram(registry, value.grade, value.bookId) : undefined;
  const topics = program ? program.topics.filter((t) => (!value.semester || t.semester === value.semester) && (includeHidden || !t.hidden)) : [];
  const topic = topics.find((t) => t.topicId === value.topicId);
  const lessons = topic ? topic.lessons.filter((l) => includeHidden || !l.hidden) : [];
  const blank = required ? <option value="">— chọn —</option> : <option value="">Tất cả</option>;
  const noProgram = !!value.grade && books.length === 0;
  const setGrade = (g: number | undefined) => {
    const bs = g ? programsOfGrade(registry, g, includeHidden) : [];
    onChange({ grade: g, bookId: required && bs.length === 1 ? bs[0].bookId : undefined });
  };
  return (
    <>
      {show('grade') && (
        <label>Khối lớp
          <select value={value.grade ?? ''} onChange={(e) => setGrade(e.target.value ? Number(e.target.value) : undefined)}>
            {blank}
            {gradesOf(registry).map((g) => <option key={g} value={g}>Lớp {g}{programsOfGrade(registry, g, includeHidden).length ? '' : ' (chưa thiết lập)'}</option>)}
          </select>
        </label>
      )}
      {show('book') && (
        <label>Bộ sách
          <select value={value.bookId ?? ''} disabled={!value.grade || books.length === 0} onChange={(e) => onChange({ grade: value.grade, bookId: e.target.value || undefined })}>
            {blank}
            {books.map((b) => <option key={b.bookId} value={b.bookId}>{b.bookName}{b.hidden ? ' (đang ẩn)' : ''}</option>)}
          </select>
        </label>
      )}
      {show('semester') && (
        <label>Học kỳ
          <select value={value.semester ?? ''} disabled={!program} onChange={(e) => onChange({ grade: value.grade, bookId: value.bookId, semester: e.target.value ? Number(e.target.value) : undefined })}>
            {blank}<option value="1">Học kỳ 1</option><option value="2">Học kỳ 2</option>
          </select>
        </label>
      )}
      {show('topic') && (
        <label>Chủ đề
          <select value={value.topicId ?? ''} disabled={!program || (required && !value.semester)} onChange={(e) => onChange({ ...value, topicId: e.target.value || undefined, lessonId: undefined })}>
            {blank}
            {topics.map((t) => <option key={t.topicId} value={t.topicId}>Chủ đề {t.number}. {t.title}</option>)}
          </select>
        </label>
      )}
      {show('lesson') && (
        <label>Bài học
          <select value={value.lessonId ?? ''} disabled={!topic} onChange={(e) => onChange({ ...value, lessonId: e.target.value || undefined })}>
            {blank}
            {lessons.map((l) => <option key={l.lessonId} value={l.lessonId}>Bài {l.number}. {l.title}</option>)}
          </select>
        </label>
      )}
      {noProgram && (
        <p className="note wide" role="status">Chương trình Toán lớp {value.grade} chưa được thiết lập. Hãy vào <a href="#/giao-vien/chuong-trinh">Thiết lập chương trình học</a> để thêm bộ sách, chủ đề và bài học trước khi nhập câu hỏi.</p>
      )}
      {program && required && program.topics.length === 0 && (
        <p className="note wide" role="status">Bộ sách này chưa có chủ đề và bài học. Hãy vào <a href={`#/giao-vien/chuong-trinh/${program.grade}/${program.bookId}`}>Thiết lập chương trình học</a> để thêm.</p>
      )}
    </>
  );
}
