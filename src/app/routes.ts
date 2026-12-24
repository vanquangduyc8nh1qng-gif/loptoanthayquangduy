import { GAMES } from '../core/games';
import { findLessonIn, findProgram, findTopicIn, gradesOf, lessonVisible, programsOfGrade, type Registry } from '../core/programs';

export type Route =
  | { page: 'home' } | { page: 'grades' } | { page: 'gamesHome' }
  | { page: 'books'; grade: number }
  | { page: 'semesters'; grade: number; bookId: string }
  | { page: 'topics'; grade: number; bookId: string; semester: 1 | 2 }
  | { page: 'lessons'; topicId: string }
  | { page: 'games'; lessonId: string }
  | { page: 'play' | 'result'; lessonId: string; gameId: string }
  | { page: 'achievements' }
  | { page: 'dinhToan'; view: 'intro' | 'map' | 'final' } | { page: 'dinhToan'; view: 'stage'; n: number } | { page: 'teacherDinhToan' }
  | { page: 'giaiCuu'; view: 'intro' | 'map' | 'boss' | 'final' } | { page: 'giaiCuu'; view: 'level'; n: number } | { page: 'teacherGiaiCuu' }
  | { page: 'thamTu'; view: 'intro' | 'map' | 'final' | 'badges' } | { page: 'thamTu'; view: 'case' | 'play'; caseId: string } | { page: 'teacherThamTu' }
  | { page: 'teacher' } | { page: 'teacherDe' } | { page: 'teacherHocSinh' } | { page: 'teacherBank' } | { page: 'teacherImport' } | { page: 'teacherNew' }
  | { page: 'teacherPrograms' } | { page: 'teacherData' } | { page: 'teacherSystem' }
  | { page: 'teacherProgram'; grade: number; bookId: string }
  | { page: 'teacherLesson' | 'teacherTry'; lessonId: string }
  | { page: 'teacherEdit' | 'teacherTryOne'; questionId: string }
  | { page: 'notFound' };

export function parseRoute(hash: string, reg: Registry): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  const [a, b, c, d, e, f] = parts;
  const none: Route = { page: 'notFound' };
  if (!a) return { page: 'home' };
  if (a === 'lop') {
    if (!b) return { page: 'grades' };
    const grade = Number(b);
    if (!Number.isInteger(grade) || !gradesOf(reg).includes(grade)) return none;
    if (!c) return { page: 'books', grade };
    const p = findProgram(reg, grade, c);
    if (!p || p.hidden) return none;
    if (!d) return { page: 'semesters', grade, bookId: c };
    if (d === 'hoc-ky' && (e === '1' || e === '2') && !f) return { page: 'topics', grade, bookId: c, semester: e === '1' ? 1 : 2 };
    return none;
  }
  if (a === 'chu-de' && b && !c) { const t = findTopicIn(reg, b); return t && !t.program.hidden && !t.topic.hidden ? { page: 'lessons', topicId: b } : none; }
  if (a === 'bai' && b && !c) { const l = findLessonIn(reg, b); return l && lessonVisible(l) ? { page: 'games', lessonId: b } : none; }
  if ((a === 'choi' || a === 'ket-qua') && b && c && !d) {
    const l = findLessonIn(reg, b);
    return l && lessonVisible(l) && GAMES.some((g) => g.id === c) ? { page: a === 'choi' ? 'play' : 'result', lessonId: b, gameId: c } : none;
  }
  if (a === 'tro-choi' && !b) return { page: 'gamesHome' };
  if (a === 'thanh-tich' && !b) return { page: 'achievements' };
  if (a === 'tham-tu') {
    if (!b) return { page: 'thamTu', view: 'intro' };
    if (b === 'ban-do' && !c) return { page: 'thamTu', view: 'map' };
    if (b === 'chien-thang' && !c) return { page: 'thamTu', view: 'final' };
    if (b === 'huy-hieu' && !c) return { page: 'thamTu', view: 'badges' };
    if ((b === 'vu-an' || b === 'dieu-tra') && c && !d && /^[a-z0-9-]+$/.test(c)) return { page: 'thamTu', view: b === 'vu-an' ? 'case' : 'play', caseId: c };
    return none;
  }
  if (a === 'giai-cuu') {
    if (!b) return { page: 'giaiCuu', view: 'intro' };
    if (b === 'ban-do' && !c) return { page: 'giaiCuu', view: 'map' };
    if (b === 'trum' && !c) return { page: 'giaiCuu', view: 'boss' };
    if (b === 'chien-thang' && !c) return { page: 'giaiCuu', view: 'final' };
    if (b === 'man' && c && !d && /^([1-9]|1[0-2])$/.test(c)) return { page: 'giaiCuu', view: 'level', n: Number(c) };
    return none;
  }
  if (a === 'dinh-toan') {
    if (!b) return { page: 'dinhToan', view: 'intro' };
    if (b === 'ban-do' && !c) return { page: 'dinhToan', view: 'map' };
    if (b === 'hoan-thanh' && !c) return { page: 'dinhToan', view: 'final' };
    if (b === 'chang' && c && !d && /^[1-5]$/.test(c)) return { page: 'dinhToan', view: 'stage', n: Number(c) };
    return none;
  }
  if (a === 'giao-vien') {
    if (!b) return { page: 'teacher' };
    if (b === 'ngan-hang' && !c) return { page: 'teacherBank' };
    if (b === 'nhap' && !c) return { page: 'teacherImport' };
    if (b === 'de-dau-tri' && !c) return { page: 'teacherDe' };
    if (b === 'hoc-sinh' && !c) return { page: 'teacherHocSinh' };
    if (b === 'tao' && !c) return { page: 'teacherNew' };
    if (b === 'du-lieu' && !c) return { page: 'teacherData' };
    if (b === 'he-thong' && !c) return { page: 'teacherSystem' };
    if (b === 'dinh-toan' && !c) return { page: 'teacherDinhToan' };
    if (b === 'giai-cuu' && !c) return { page: 'teacherGiaiCuu' };
    if (b === 'tham-tu' && !c) return { page: 'teacherThamTu' };
    if (b === 'chuong-trinh' && !c) return { page: 'teacherPrograms' };
    if (b === 'chuong-trinh' && c && d && !e) { const g = Number(c); return Number.isInteger(g) && findProgram(reg, g, d) ? { page: 'teacherProgram', grade: g, bookId: d } : none; }
    if ((b === 'sua' || b === 'thu-cau') && c && !d) return { page: b === 'sua' ? 'teacherEdit' : 'teacherTryOne', questionId: c };
    if ((b === 'bai' || b === 'thu') && c && !d && findLessonIn(reg, c)) return { page: b === 'bai' ? 'teacherLesson' : 'teacherTry', lessonId: c };
  }
  return none;
}
export { programsOfGrade };
