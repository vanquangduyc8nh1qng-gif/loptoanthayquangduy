import { useEffect, useState } from 'react';
import { useApp } from '../app/appContext';
import type { Route } from '../app/routes';
import { findLessonIn, findTopicIn, findProgram, gradeReady, gradesOf, programsOfGrade } from '../core/programs';
import { Owl } from './art';

type Tab = 'home' | 'learn' | 'games' | 'wins' | 'teacher';
const LEARN = ['grades', 'books', 'semesters', 'topics', 'lessons', 'games', 'play', 'result'];
export const tabOf = (r: Route): Tab | null => r.page.startsWith('teacher') ? 'teacher' : r.page === 'home' ? 'home' : LEARN.includes(r.page) ? 'learn'
  : ['gamesHome', 'dinhToan', 'giaiCuu', 'thamTu'].includes(r.page) ? 'games' : r.page === 'achievements' ? 'wins' : null;
/** Đang trả lời câu hỏi: thu gọn thanh điều hướng để học sinh không bấm nhầm ra ngoài. */
export const isPlaying = (r: Route) => r.page === 'play' || ('view' in r && ['stage', 'level', 'boss', 'play'].includes(r.view));

const ICONS: Record<Tab, string> = {
  home: 'M4 11.5 12 4l8 7.5M6.5 10v10h11V10M10 20v-5.5h4V20',
  learn: 'M12 6.5C9.5 4.7 6.500 4.500 3.500 5v13.500c3-.5 6-.3 8.500 1.500 2.500-1.800 5.500-2 8.500-1.500V5c-3-.5-6-.3-8.500 1.500Zm0 0V20',
  games: 'M7.500 7.500h9a5 5 0 0 1 4.800 6.300l-.6 2.200a2.600 2.600 0 0 1-4.500 1L14.500 15h-5l-1.700 2a2.600 2.600 0 0 1-4.500-1l-.6-2.200A5 5 0 0 1 7.500 7.500ZM8 10v3M6.500 11.500h3M15.500 10.500h.01M17.500 12.500h.01',
  wins: 'M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0V4ZM7.500 5.500H4c0 3 1.300 4.800 3.800 5M16.500 5.500H20c0 3-1.300 4.800-3.800 5M12 14v4M8.500 20h7',
  teacher: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20.500c.6-4 3.500-6 7.500-6s6.900 2 7.500 6',
};
const Icon = ({ name }: { name: Tab }) => <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>;
const TABS: { id: Tab; href: string; label: string }[] = [
  { id: 'home', href: '#/', label: 'Trang chủ' }, { id: 'learn', href: '#/lop', label: 'Lớp học' },
  { id: 'games', href: '#/tro-choi', label: 'Trò chơi' }, { id: 'wins', href: '#/thanh-tich', label: 'Thành tích' },
];
const TEACHER_LINKS: [string, string, string][] = [
  ['teacher', '#/giao-vien', 'Tổng quan'], ['teacherHocSinh', '#/giao-vien/hoc-sinh', 'Học sinh'], ['teacherBank', '#/giao-vien/ngan-hang', 'Câu hỏi'], ['teacherDe', '#/giao-vien/de-dau-tri', 'Đề Đấu Trí'], ['teacherPrograms', '#/giao-vien/chuong-trinh', 'Chương trình'], ['teacherData', '#/giao-vien/du-lieu', 'Sao lưu'],
];

/** Tên học sinh đang đăng nhập và nút đăng xuất; chưa biết là ai (giáo viên xem thử, mở trên máy không có máy chủ) thì là nút Giáo viên. */
function HocSinh() {
  const [ten, setTen] = useState('');
  useEffect(() => { fetch('/api/hoc-sinh?action=toi', { cache: 'no-store', credentials: 'same-origin' }).then((r) => r.json()).then((x: { ten?: string }) => setTen(x.ten ?? '')).catch(() => { /* không có máy chủ */ }); }, []);
  if (!ten) return <a className="teacher-link" href="/giao-vien#/giao-vien"><Icon name="teacher" />Giáo viên</a>;
  return <form className="hoc-sinh" method="post" action="/api/hoc-sinh?action=ra"><span title={ten}>{ten.split(' ').slice(-2).join(' ')}</span><button className="small" type="submit">Đăng xuất</button></form>;
}

export function TopNav({ route }: { route: Route }) {
  const tab = tabOf(route);
  return (
    <header className={isPlaying(route) ? 'site-header playing' : 'site-header'}>
      <div className="header-inner">
        <a href="/" className="brand"><svg className="brand-owl" viewBox="-32 -28 64 66" aria-hidden="true"><Owl /></svg><span>Lớp Toán <b>Thầy Quang Duy</b></span></a>
        {__TEACHER_APP__ ? (
          <><nav className="top-nav teacher-nav" aria-label="Quản lý">{TEACHER_LINKS.map(([page, href, label]) => <a key={page} href={href} aria-current={route.page === page ? 'page' : undefined}>{label}</a>)}</nav>
            <form method="post" action="/api/teacher?action=logout"><button className="small" type="submit">Đăng xuất</button></form></>
        ) : (
          <><nav className="top-nav" aria-label="Điều hướng chính">{TABS.map((t) => <a key={t.id} href={t.href} aria-current={tab === t.id ? 'page' : undefined}><Icon name={t.id} />{t.label}</a>)}</nav>
            <HocSinh /></>
        )}
      </div>
    </header>
  );
}

/** Thanh dưới cùng trên điện thoại. */
export function TabBar({ route }: { route: Route }) {
  if (__TEACHER_APP__ || isPlaying(route)) return null;
  const tab = tabOf(route);
  return <nav className="tab-bar" aria-label="Điều hướng nhanh">{TABS.map((t) => <a key={t.id} href={t.href} aria-current={tab === t.id ? 'page' : undefined}><Icon name={t.id} />{t.label}</a>)}</nav>;
}

/** Đường dẫn "đang ở đâu" và dải chọn nhanh khối lớp, chỉ hiện trong phần Lớp học. */
export function LearnBar({ route }: { route: Route }) {
  const { registry } = useApp();
  if (tabOf(route) !== 'learn' || isPlaying(route)) return null;
  const found = 'lessonId' in route ? findLessonIn(registry, route.lessonId) : undefined;
  const inTopic = route.page === 'lessons' ? findTopicIn(registry, route.topicId) : found;
  const program = inTopic?.program ?? ('bookId' in route ? findProgram(registry, route.grade, route.bookId) : undefined);
  const grade = program?.grade ?? ('grade' in route ? route.grade : undefined);
  const semester = inTopic?.topic.semester ?? (route.page === 'topics' ? route.semester : undefined);
  const trail: [string, string][] = [['#/', 'Trang chủ'], ['#/lop', 'Lớp học']];
  if (grade) trail.push([`#/lop/${grade}`, `Lớp ${grade}`]);
  if (program && programsOfGrade(registry, program.grade).length > 1) trail.push([`#/lop/${program.grade}/${program.bookId}`, program.bookName]);
  if (program && semester) trail.push([`#/lop/${program.grade}/${program.bookId}/hoc-ky/${semester}`, `Học kỳ ${semester}`]);
  if (inTopic) trail.push([`#/chu-de/${inTopic.topic.topicId}`, `Chủ đề ${inTopic.topic.number}`]);
  if (found) trail.push([`#/bai/${found.lesson.lessonId}`, `Bài ${found.lesson.number}`]);
  if (route.page === 'result') trail.push(['', 'Kết quả']);
  return (
    <div className="learn-bar">
      <nav aria-label="Đang ở"><ol className="crumbs">{trail.map(([href, label], i) => <li key={href}>{i === trail.length - 1 ? <span aria-current="page">{label}</span> : <a href={href}>{label}</a>}</li>)}</ol></nav>
      {route.page !== 'grades' && <nav className="grade-strip" aria-label="Đổi khối lớp">{gradesOf(registry).map((g) => gradeReady(registry, g)
        ? <a key={g} href={`#/lop/${g}`} aria-current={g === grade ? 'true' : undefined}>Lớp {g}</a> : <span key={g} title="Đang bổ sung nội dung">Lớp {g}</span>)}</nav>}
    </div>
  );
}

export function SiteFooter({ unverified }: { unverified: boolean }) {
  return (
    <footer className="site-footer">
      {!__TEACHER_APP__ && <div className="footer-inner"><p><b>Lớp Toán Thầy Quang Duy</b><br />Toán lớp 3 đến lớp 9</p>
        <nav aria-label="Liên kết cuối trang">{TABS.map((t) => <a key={t.id} href={t.href}>{t.label}</a>)}<a href="/giao-vien#/giao-vien">Góc giáo viên</a></nav></div>}
      {unverified && <p className="footer-note">Có mục lục chưa được giáo viên đối chiếu với sách giáo khoa.</p>}
    </footer>
  );
}
