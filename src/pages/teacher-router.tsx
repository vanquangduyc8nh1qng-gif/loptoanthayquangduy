import type { Route } from '../app/routes';
import { TeacherHome, TeacherLesson, TeacherTry, TeacherTryOne } from './teacher';
import { TeacherBank } from './teacher-bank';
import { TeacherImport } from './teacher-import';
import { TeacherDe } from './teacher-de';
import { TeacherHocSinh } from './teacher-hoc-sinh';
import { TeacherForm } from './teacher-form';
import { TeacherPrograms, TeacherProgram } from './teacher-programs';
import { TeacherData } from './teacher-data';
import { TeacherSystem } from './teacher-system';
import { TeacherDinhToan } from './teacher-dinhtoan';
import { TeacherGiaiCuu } from './teacher-giaicuu';
import { TeacherThamTu } from './teacher-thamtu';

export function TeacherPage({ route }: { route: Route }) {
  switch (route.page) {
    case 'teacher': return <TeacherHome />;
    case 'teacherBank': return <TeacherBank />;
    case 'teacherImport': return <TeacherImport />;
    case 'teacherDe': return <TeacherDe />;
    case 'teacherHocSinh': return <TeacherHocSinh />;
    case 'teacherNew': return <TeacherForm key="new" />;
    case 'teacherEdit': return <TeacherForm key={route.questionId} editId={route.questionId} />;
    case 'teacherTryOne': return <TeacherTryOne questionId={route.questionId} />;
    case 'teacherLesson': return <TeacherLesson lessonId={route.lessonId} />;
    case 'teacherTry': return <TeacherTry lessonId={route.lessonId} />;
    case 'teacherPrograms': return <TeacherPrograms />;
    case 'teacherProgram': return <TeacherProgram grade={route.grade} bookId={route.bookId} />;
    case 'teacherData': return <TeacherData />;
    case 'teacherSystem': return <TeacherSystem />;
    case 'teacherDinhToan': return <TeacherDinhToan />;
    case 'teacherGiaiCuu': return <TeacherGiaiCuu />;
    case 'teacherThamTu': return <TeacherThamTu />;
    default: return null;
  }
}
