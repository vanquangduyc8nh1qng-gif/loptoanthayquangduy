import { Card, Screen } from '../components/ui';
import { GameCover, GradeShape, Landscape } from '../components/art';
import { QuizGame } from '../games/phep-tinh/QuizGame';
import { GAMES, type GameInfo } from '../core/games';
import { findLessonIn, findTopicIn, gradeReady, gradesOf, playableQuestions, programsOfGrade, visibleLessons, visibleTopics, findProgram } from '../core/programs';
import { addHistory } from '../core/appData';
import { checkExam, COUNTS } from '../core/exam';
import { isUnlocked } from '../core/dinhtoan';
import { bossUnlocked, zoneUnlocked } from '../core/giaicuu';
import { DEFAULT_GRADES } from '../core/types';
import { useDT } from '../games/dinh-toan/shared';
import { useGC } from '../games/giai-cuu/shared';
import { useTT } from '../games/tham-tu/shared';
import { useApp } from '../app/appContext';
import type { Route } from '../app/routes';
import { TeacherPage } from './teacher-router';
import { Intro, MapView, Final } from '../games/dinh-toan/views';
import { StageFlow } from '../games/dinh-toan/StageFlow';
import { GcIntro, GcMap, GcFinal } from '../games/giai-cuu/views';
import { GcPlay } from '../games/giai-cuu/PlayFlow';
import { TtIntro, TtMap, TtCase, TtFinal, TtBadges } from '../games/tham-tu/views';
import { TtPlay } from '../games/tham-tu/PlayFlow';

export function Page({ route }: { route: Route }) {
  const app = useApp();
  const { registry, questions } = app;
  if (route.page.startsWith('teacher')) return <TeacherPage route={route} />;
  switch (route.page) {
    case 'home':
      return (
        <>
          <section className="hero">
            <div className="hero-inner">
              <div className="hero-copy">
                <h1 className="home-title" tabIndex={-1}>Học Toán như đi <span>khám phá</span></h1>
                <p className="hero-intro">Học theo lớp, luyện theo bài và chơi mà vẫn giỏi Toán, cùng Thầy Quang Duy.</p>
                <div className="hero-actions"><a className="button hero-button" href="#/lop">Chọn lớp để bắt đầu</a><a className="button ghost" href="#/tro-choi">Vào chơi ngay</a></div>
              </div>
              <Landscape />
            </div>
            <GradeRuler />
          </section>
          <section className="band"><div className="band-head"><h2>Vừa chơi, vừa luyện Toán</h2><a href="#/tro-choi">Xem tất cả trò chơi</a></div><GameShelf /></section>
          <HomeWins />
        </>
      );
    case 'gamesHome':
      return <Screen title="Trò chơi"><p className="lead">Chọn một trò để luyện Toán. Kết quả được lưu trên máy của em.</p><GameShelf /></Screen>;
    case 'grades':
      return (
        <Screen title="Em học lớp mấy?">
          <p className="lead">Từ lớp 3 đến lớp 9, mỗi lớp là một hình có số cạnh đúng bằng số lớp. Đếm thử xem!</p>
          <GradeCards />
        </Screen>
      );
    case 'books': {
      const books = programsOfGrade(registry, route.grade);
      if (!books.length) return <Screen title={`Toán lớp ${route.grade}`}><p className="note">Chương trình lớp {route.grade} chưa được thiết lập.</p></Screen>;
      if (books.length === 1) return <Semesters grade={route.grade} bookId={books[0].bookId} />;
      return (
        <Screen title={`Toán lớp ${route.grade}: chọn bộ sách`}>
          <div className="grid">{books.map((b) => <Card key={b.bookId} href={`#/lop/${b.grade}/${b.bookId}`} icon="📚" title={b.bookName} />)}</div>
        </Screen>
      );
    }
    case 'semesters':
      return <Semesters grade={route.grade} bookId={route.bookId} />;
    case 'topics': {
      const p = findProgram(registry, route.grade, route.bookId)!;
      return (
        <Screen title={`Học kỳ ${route.semester}: chọn chủ đề`}>
          {visibleTopics(p, route.semester).length === 0 && <p className="note">Học kỳ này chưa có chủ đề nào.</p>}
          <div className="grid">
            {visibleTopics(p, route.semester).map((t) => (
              <Card key={t.topicId} href={`#/chu-de/${t.topicId}`} icon={String(t.number)} title={t.title} text={`Chủ đề ${t.number}, có ${visibleLessons(t).length} bài`} />
            ))}
          </div>
        </Screen>
      );
    }
    case 'lessons': {
      const { topic } = findTopicIn(registry, route.topicId)!;
      return (
        <Screen title={`Chủ đề ${topic.number}. ${topic.title}`}>
          <div className="grid">
            {visibleLessons(topic).map((l) => <Card key={l.lessonId} href={`#/bai/${l.lessonId}`} icon={String(l.number)} title={l.title} text={`Bài ${l.number}`}
              tag={playableQuestions(questions, registry, l.lessonId).length ? 'Có câu hỏi để chơi' : undefined} />)}
          </div>
        </Screen>
      );
    }
    case 'games': {
      const { program, lesson } = findLessonIn(registry, route.lessonId)!;
      const order = ([1, 2] as const).flatMap((s) => visibleTopics(program, s)).flatMap(visibleLessons);
      const at = order.findIndex((l) => l.lessonId === lesson.lessonId), before = order[at - 1], after = order[at + 1];
      const ready = playableQuestions(questions, registry, lesson.lessonId).length;
      return (
        <Screen title={`Bài ${lesson.number}. ${lesson.title}`}>
          <p className="note">{ready ? `Bài này có ${ready} câu hỏi đã được giáo viên duyệt.` : 'Bài này chưa có câu hỏi được giáo viên duyệt. Em vẫn chơi được các trò có nội dung riêng.'}</p>
          <GameShelf lessonId={lesson.lessonId} />
          <nav className="pager" aria-label="Chuyển bài">
            {before ? <a href={`#/bai/${before.lessonId}`}><small>Bài trước</small>Bài {before.number}. {before.title}</a> : <span />}
            {after ? <a className="next" href={`#/bai/${after.lessonId}`}><small>Bài sau</small>Bài {after.number}. {after.title}</a> : <span />}
          </nav>
        </Screen>
      );
    }
    case 'play':
    case 'result': {
      const game = GAMES.find((g) => g.id === route.gameId)!;
      const found = findLessonIn(registry, route.lessonId)!;
      const back = `#/bai/${route.lessonId}`;
      const list = playableQuestions(questions, registry, route.lessonId);
      if (route.page === 'play' && game.id === 'phep-tinh' && list.length)
        return <QuizGame key={route.lessonId} questions={list} exitHref={back} scope={route.lessonId}
          defaultCount={app.settings.get().defaultCount} onCountChange={(n) => app.settings.set({ ...app.settings.get(), defaultCount: n })}
          onFinish={(r) => app.history.set(addHistory(app.history.get(), { at: new Date().toISOString(), lessonId: route.lessonId, grade: found.program.grade, bookId: found.program.bookId, ...r }))} />;
      const message = game.href ? <>Trò chơi này có trang riêng. <a href={game.href}>Mở {game.name}</a></>
        : list.length ? 'Kết quả hiện ra ngay sau khi chơi xong một lượt.'
        : 'Bài này chưa có câu hỏi được giáo viên duyệt.';
      return <Screen title={game.name} back={back}><p className="note">{message}</p></Screen>;
    }
    case 'dinhToan':
      return route.view === 'intro' ? <Intro /> : route.view === 'map' ? <MapView /> : route.view === 'final' ? <Final /> : 'n' in route ? <StageFlow key={route.n} n={route.n} /> : null;
    case 'giaiCuu':
      return route.view === 'intro' ? <GcIntro /> : route.view === 'map' ? <GcMap /> : route.view === 'final' ? <GcFinal /> : route.view === 'boss' ? <GcPlay key="boss" boss n={0} /> : 'n' in route ? <GcPlay key={route.n} n={route.n} /> : null;
    case 'thamTu':
      return route.view === 'intro' ? <TtIntro /> : route.view === 'map' ? <TtMap /> : route.view === 'final' ? <TtFinal /> : route.view === 'badges' ? <TtBadges /> : route.view === 'case' ? <TtCase key={route.caseId} caseId={route.caseId} /> : 'caseId' in route ? <TtPlay key={route.caseId} caseId={route.caseId} /> : null;
    case 'achievements':
      return <Achievements />;
    default:
      return <Screen title="Không tìm thấy trang" back="#/"><p>Đường dẫn này không tồn tại.</p></Screen>;
  }
}

/** Thước kẻ ở chân trang bìa: mỗi vạch là một khối lớp. */
function GradeRuler() {
  const { registry } = useApp();
  return (
    <nav className="ruler" aria-label="Chọn lớp của em"><ol>
      {DEFAULT_GRADES.map((g) => {
        const ready = gradeReady(registry, g);
        const body = <><GradeShape grade={g} /><b>Lớp {g}</b><small>{ready ? 'Vào học' : 'Đang bổ sung'}</small></>;
        return <li key={g} className={`g${g}`}>{ready ? <a href={`#/lop/${g}`}>{body}</a> : <div className="pending" aria-disabled="true">{body}</div>}</li>;
      })}
    </ol></nav>
  );
}

function GradeCards() {
  const { registry } = useApp();
  return (
    <ul className="grade-cards">
      {gradesOf(registry).map((g) => {
        const ready = gradeReady(registry, g);
        const lessons = programsOfGrade(registry, g).flatMap((p) => ([1, 2] as const).flatMap((s) => visibleTopics(p, s))).flatMap(visibleLessons).length;
        const body = <><GradeShape grade={g} /><span><b>Lớp {g}</b><small>{g <= 5 ? 'Tiểu học' : 'THCS'}</small><em>{ready ? `${lessons} bài học` : 'Đang bổ sung nội dung'}</em></span></>;
        return <li key={g} className={`g${g}`}>{ready ? <a href={`#/lop/${g}`}>{body}</a> : <div className="pending" aria-disabled="true">{body}</div>}</li>;
      })}
    </ul>
  );
}

type Playable = 'ready' | 'noScope' | 'noQuestions';
/** Trò nào có ít nhất một phần học sinh vào chơi được ngay: đã có nội dung giáo viên chọn, đã mở khóa và đủ câu đã duyệt. */
function usePlayable(lessonId?: string): (id: string) => Playable {
  const { questions, registry } = useApp();
  const dt = useDT(), gc = useGC(), tt = useTT();
  const lessons = lessonId ? [lessonId] : [...new Set(questions.map((q) => q.lessonId))];
  const quiz = lessons.some((l) => { const pool = playableQuestions(questions, registry, l); return COUNTS.some((n) => !checkExam(pool, n).length); });
  const state = (scoped: boolean, open: boolean): Playable => !scoped ? 'noScope' : open ? 'ready' : 'noQuestions';
  const all: Record<string, Playable> = {
    'phep-tinh': state(true, quiz),
    'dinh-toan': state(!!dt.pools, dt.st.inProgress?.scopeKey === dt.key || !!dt.pools?.some((p, i) => !p.missing && isUnlocked(dt.st, dt.key, i + 1))),
    'vuong-quoc': state(!!gc.pools, gc.st.inProgress?.scopeKey === gc.key || !!gc.pools?.zones.some((p, i) => !p.missing && zoneUnlocked(gc.st, gc.key, i + 1)) || (!!gc.pools && !gc.pools.boss.missing && bossUnlocked(gc.st, gc.key))),
    'tham-tu': state(!!tt.ready, (!!tt.saved && !tt.savedProblem) || tt.cases.some((c) => !!tt.ready?.[c.caseId]?.ready && tt.status(c) !== 'locked')),
  };
  return (id) => all[id] ?? 'ready';
}

/** Kệ trò chơi. Có lessonId thì trò theo bài mở thẳng bài đó, không có thì mời chọn lớp trước. */
function GameShelf({ lessonId }: { lessonId?: string }) {
  const playable = usePlayable(lessonId);
  const link = (g: GameInfo) => g.href ?? (lessonId ? `#/choi/${lessonId}/${g.id}` : '#/lop');
  const call = (g: GameInfo) => playable(g.id) === 'noScope' ? 'Đang chờ thầy cô chọn bài' : playable(g.id) === 'noQuestions' ? 'Đang chờ thêm câu hỏi' : g.href || lessonId ? 'Chơi ngay' : 'Chọn bài để chơi';
  const list = lessonId ? GAMES : [...GAMES].sort((a, b) => b.phase - a.phase);
  return (
    <ul className={lessonId ? 'shelf' : 'shelf feature'}>
      {list.map((g) => <li key={g.id} className={`game game-${g.id}`}><a href={link(g)}><GameCover id={g.id} /><span className="game-body"><strong>{g.name}</strong><span>{g.text}</span><em className={playable(g.id) === 'ready' ? undefined : 'wait'}>{call(g)}</em></span></a></li>)}
    </ul>
  );
}

function HomeWins() {
  const list = useApp().history.get().entries;
  const best = list.reduce((m, e) => Math.max(m, e.score), 0);
  return (
    <section className="wins">
      <div><h2>{list.length ? 'Em đang tiến bộ' : 'Trang vở đầu tiên đang chờ em'}</h2>
        <p>{list.length ? 'Kết quả các lượt Chinh phục phép tính trên máy này.' : 'Chơi xong một lượt Chinh phục phép tính, điểm và số câu đúng sẽ hiện ở đây.'}</p>
        <a className="button ghost" href={list.length ? '#/thanh-tich' : '#/lop'}>{list.length ? 'Xem thành tích' : 'Chọn bài đầu tiên'}</a></div>
      {list.length > 0 && <ul className="stats"><li><b>{list.length}</b> Lượt đã chơi</li><li><b>{list.reduce((n, e) => n + e.correct, 0)}</b> Câu đúng</li><li><b>{best}</b> Điểm cao nhất</li></ul>}
    </section>
  );
}

function Semesters({ grade, bookId }: { grade: number; bookId: string }) {
  const { registry } = useApp();
  const p = findProgram(registry, grade, bookId)!;
  return (
    <Screen title={`Toán ${grade}: chọn học kỳ`}>
      <p className="lead">{p.bookName}</p>
      <div className="grid">
        <Card href={`#/lop/${grade}/${bookId}/hoc-ky/1`} icon="🍂" title="Học kỳ 1" text={`${visibleTopics(p, 1).length} chủ đề`} />
        <Card href={`#/lop/${grade}/${bookId}/hoc-ky/2`} icon="🌸" title="Học kỳ 2" text={`${visibleTopics(p, 2).length} chủ đề`} />
      </div>
    </Screen>
  );
}

function Achievements() {
  const { history, registry } = useApp();
  const list = history.get().entries;
  const best = list.reduce((m, e) => Math.max(m, e.score), 0);
  const recent = [...list].reverse().slice(0, 20);
  const clear = () => { if (window.confirm('Xóa toàn bộ lịch sử chơi trên máy này?')) history.set({ schema: 1, entries: [] }); };
  return (
    <Screen title="Thành tích">
      {!list.length ? <><p className="note">Chưa có lượt chơi nào. Hãy chơi xong một lượt Chinh phục phép tính để thấy kết quả ở đây.</p><p><a className="button" href="#/lop">Chọn bài để luyện</a></p></> : (
        <>
          <ul className="stats">
            <li><b>{list.length}</b> Lượt đã chơi</li><li><b>{best}</b> Điểm cao nhất</li>
            <li><b>{list.reduce((n, e) => n + e.correct, 0)}</b> Câu đúng</li><li><b>{list.reduce((n, e) => n + e.wrong, 0)}</b> Câu sai</li>
          </ul>
          <h2>Các lượt gần đây</h2>
          <ul className="qlist">
            {recent.map((e, i) => {
              const l = findLessonIn(registry, e.lessonId);
              return <li key={i} className="qitem"><div className="qmain"><p className="qtext">Lớp {e.grade}, {l ? `Bài ${l.lesson.number}. ${l.lesson.title}` : e.lessonId}</p>
                <p className="meta">{new Date(e.at).toLocaleString('vi-VN')} · Đúng {e.correct}/{e.count} câu · Sai {e.wrong} câu · {e.score} điểm</p></div></li>;
            })}
          </ul>
          <p><button type="button" className="small danger" onClick={clear}>Xóa lịch sử chơi</button></p>
        </>
      )}
    </Screen>
  );
}
