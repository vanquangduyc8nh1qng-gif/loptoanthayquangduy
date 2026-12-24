import { Card, Screen } from '../components/ui';
import { QuizGame } from '../games/phep-tinh/QuizGame';
import { GAMES } from '../core/games';
import { findLessonIn, findTopicIn, gradeReady, gradesOf, playableQuestions, programsOfGrade, visibleLessons, visibleTopics, findProgram } from '../core/programs';
import { addHistory } from '../core/appData';
import { useApp } from '../app/appContext';
import type { Route } from '../app/routes';
import { TeacherPage } from './teacher-router';
import { Intro, MapView, Final } from '../games/dinh-toan/views';
import { StageFlow } from '../games/dinh-toan/StageFlow';
import { GcIntro, GcMap, GcFinal } from '../games/giai-cuu/views';
import { GcPlay } from '../games/giai-cuu/PlayFlow';
import { TtIntro, TtMap, TtCase, TtFinal, TtBadges } from '../games/tham-tu/views';
import { TtPlay } from '../games/tham-tu/PlayFlow';
import { DEFAULT_GRADES } from '../core/types';

export function Page({ route }: { route: Route }) {
  const app = useApp();
  const { registry, questions } = app;
  if (route.page.startsWith('teacher')) return <TeacherPage route={route} />;
  switch (route.page) {
    case 'home':
      return (
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true"></span> Toán lớp 3–9 · Tiểu học &amp; THCS</p>
            <h1 className="home-title" tabIndex={-1}>Cùng học Toán<br /><span>từ lớp 3 đến lớp 9</span></h1>
            <p className="hero-intro">Học theo lớp, luyện theo bài và khám phá Toán qua trò chơi cùng Thầy Quang Duy.</p>
            <a className="button hero-button" href="#/lop"><span>Chọn lớp để bắt đầu</span><span aria-hidden="true">↗</span></a>
            <p className="hero-caption">Từ nền tảng tiểu học đến kiến thức THCS</p>
          </div>
          <div className="hero-art" aria-label="Minh họa bản đồ hành trình toán học">
            <svg viewBox="0 0 620 470" role="img" aria-labelledby="map-title map-desc">
              <title id="map-title">Bản đồ hành trình toán học</title>
              <desc id="map-desc">Đường nét đứt nối ba hòn đảo phép tính, với bạn Cú ở điểm xuất phát.</desc>
              <path className="map-paper" d="M42 61 Q77 35 119 48 L170 32 214 53 271 36 322 55 372 34 423 52 478 36 550 61 570 116 554 174 575 229 552 285 565 339 526 397 467 408 414 431 354 413 293 430 240 412 187 428 133 407 82 415 51 370 64 318 43 269 60 213 39 158Z" />
              <path className="map-contour" d="M91 108q84-35 139 5t107-1q54-28 115 3t66 86M82 337q74-43 134-8t112 5q74-44 130-10" />
              <circle className="map-sun" cx="481" cy="111" r="28" />
              <path className="map-route" d="M126 304 C165 266 180 194 250 192 S327 267 378 255 437 200 489 209" />
              <g className="map-island island-one" transform="translate(133 285)"><path d="M-38 12q9-31 38-32 34 1 42 30-5 27-39 30-37-1-41-28Z"/><text y="9">＋</text></g>
              <g className="map-island island-two" transform="translate(251 190)"><path d="M-38 12q9-31 38-32 34 1 42 30-5 27-39 30-37-1-41-28Z"/><text y="9">×</text></g>
              <g className="map-island island-three" transform="translate(380 252)"><path d="M-38 12q9-31 38-32 34 1 42 30-5 27-39 30-37-1-41-28Z"/><text y="9">÷</text></g>
              <g className="map-owl" transform="translate(488 207)">
                <path d="M-23 21-29-10-12-4 0-17 12-4 29-10 23 21Q15 35 0 35T-23 21Z" />
                <circle cx="-10" cy="8" r="7"/><circle cx="10" cy="8" r="7"/><circle className="owl-pupil" cx="-9" cy="8" r="2.3"/><circle className="owl-pupil" cx="11" cy="8" r="2.3"/>
                <path className="owl-beak" d="m-4 17 4 5 4-5Z" />
              </g>
              <text className="map-label label-one" x="81" y="354">Đảo phép tính</text>
              <text className="map-label label-two" x="431" y="274">Bạn Cú</text>
              <g className="map-stamp" transform="translate(117 94) rotate(-10)"><circle r="41"/><text y="-5">BẢN ĐỒ</text><text y="13">SỐ HỌC</text></g>
              <g className="map-north" transform="translate(523 329)"><text x="0" y="0">BẮC</text><path d="m0 8v25m0-25-7 10m7-10 7 10" /></g>
            </svg>
          </div>
          <section className="home-grades" aria-labelledby="home-grades-title">
            <div className="home-grades-heading"><h2 id="home-grades-title">Chọn lớp của em</h2><p>Lớp 3 đến lớp 9</p></div>
            <div className="home-grade-grid">
              {DEFAULT_GRADES.map((grade) => {
                const ready = gradeReady(registry, grade);
                const content = <><span className="home-grade-name">Lớp <b>{grade}</b></span><span className="home-grade-level">{grade <= 5 ? 'Tiểu học' : 'THCS'}</span><span className="home-grade-state">{ready ? 'Xem bài học →' : 'Đang bổ sung'}</span></>;
                return ready ? <a className="home-grade" href={`#/lop/${grade}`} key={grade}>{content}</a>
                  : <div className="home-grade pending" aria-disabled="true" key={grade}>{content}</div>;
              })}
            </div>
          </section>
          <div className="hero-links">
            <Card href="#/thanh-tich" icon="🏆" title="Thành tích" text="Những bước tiến của bạn" />
            <Card href="/giao-vien#/giao-vien" icon="🧑‍🏫" title="Góc giáo viên" text="Đăng nhập để quản lý bài học" />
          </div>
        </section>
      );
    case 'grades':
      return (
        <Screen title="Chọn khối lớp" back="#/">
          <div className="grid">
            {gradesOf(registry).map((g) => gradeReady(registry, g)
              ? <Card key={g} href={`#/lop/${g}`} icon="🎒" title={`Lớp ${g}`} text="Sẵn sàng khám phá" />
              : <Card key={g} icon="🔒" title={`Lớp ${g}`} tag="Nội dung đang được bổ sung" />)}
          </div>
        </Screen>
      );
    case 'books': {
      const books = programsOfGrade(registry, route.grade);
      if (!books.length) return <Screen title={`Toán lớp ${route.grade}`} back="#/lop"><p className="note">Chương trình lớp {route.grade} chưa được thiết lập.</p></Screen>;
      if (books.length === 1) return <Semesters grade={route.grade} bookId={books[0].bookId} back="#/lop" />;
      return (
        <Screen title={`Toán lớp ${route.grade}: chọn bộ sách`} back="#/lop">
          <div className="grid">{books.map((b) => <Card key={b.bookId} href={`#/lop/${b.grade}/${b.bookId}`} icon="📚" title={b.bookName} />)}</div>
        </Screen>
      );
    }
    case 'semesters':
      return <Semesters grade={route.grade} bookId={route.bookId} back={programsOfGrade(registry, route.grade).length > 1 ? `#/lop/${route.grade}` : '#/lop'} />;
    case 'topics': {
      const p = findProgram(registry, route.grade, route.bookId)!;
      return (
        <Screen title={`Học kỳ ${route.semester}: chọn chủ đề`} back={`#/lop/${p.grade}/${p.bookId}`}>
          {visibleTopics(p, route.semester).length === 0 && <p className="note">Học kỳ này chưa có chủ đề nào.</p>}
          <div className="grid">
            {visibleTopics(p, route.semester).map((t) => (
              <Card key={t.topicId} href={`#/chu-de/${t.topicId}`} icon="🗺️" title={`Chủ đề ${t.number}. ${t.title}`} text={`${visibleLessons(t).length} bài`} />
            ))}
          </div>
        </Screen>
      );
    }
    case 'lessons': {
      const { program, topic } = findTopicIn(registry, route.topicId)!;
      return (
        <Screen title={`Chủ đề ${topic.number}. ${topic.title}`} back={`#/lop/${program.grade}/${program.bookId}/hoc-ky/${topic.semester}`}>
          <div className="grid">
            {visibleLessons(topic).map((l) => <Card key={l.lessonId} href={`#/bai/${l.lessonId}`} icon="📘" title={`Bài ${l.number}. ${l.title}`}
              tag={playableQuestions(questions, registry, l.lessonId).length ? 'Có câu hỏi để chơi' : undefined} />)}
          </div>
        </Screen>
      );
    }
    case 'games': {
      const { topic, lesson } = findLessonIn(registry, route.lessonId)!;
      const ready = playableQuestions(questions, registry, lesson.lessonId).length;
      return (
        <Screen title="Chọn trò chơi" back={`#/chu-de/${topic.topicId}`}>
          <p>Bài {lesson.number}. {lesson.title}</p>
          <p className="note">Số câu hỏi đã được giáo viên duyệt: {ready}</p>
          <div className="grid">
            {GAMES.map((g) => g.id === 'dinh-toan'
              ? <Card key={g.id} href="#/dinh-toan" icon={g.icon} title={g.name} text="5 vùng đất, 15 câu hỏi, nội dung do giáo viên chọn." tag="Chơi ngay" />
              : g.id === 'vuong-quoc'
              ? <Card key={g.id} href="#/giai-cuu" icon={g.icon} title={g.name} text="4 vùng đất, 12 màn và trận trùm cuối, nội dung do giáo viên chọn." tag="Chơi ngay" />
              : g.id === 'tham-tu'
              ? <Card key={g.id} href="#/tham-tu" icon={g.icon} title={g.name} text="10 vụ án, 5 câu hỏi và 5 chứng cứ mỗi vụ, nội dung do giáo viên chọn." tag="Chơi ngay" />
              : <Card key={g.id} href={`#/choi/${lesson.lessonId}/${g.id}`} icon={g.icon} title={g.name} text={g.text}
                tag={g.id !== 'phep-tinh' ? 'Sắp ra mắt' : ready ? 'Chơi ngay' : 'Chưa có câu hỏi'} />)}
          </div>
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
      const message = game.id === 'tham-tu' ? 'Trò chơi này mở từ #/tham-tu.' : game.id === 'vuong-quoc' ? 'Trò chơi này mở từ #/giai-cuu.' : game.id === 'dinh-toan' ? 'Trò chơi này mở từ #/dinh-toan.'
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

function Semesters({ grade, bookId, back }: { grade: number; bookId: string; back: string }) {
  const { registry } = useApp();
  const p = findProgram(registry, grade, bookId)!;
  return (
    <Screen title={`Toán ${grade}: chọn học kỳ`} back={back}>
      <p>{p.bookName}</p>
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
    <Screen title="Thành tích" back="#/">
      {!list.length ? <p className="note">Chưa có lượt chơi nào. Hãy chơi xong một lượt để thấy kết quả ở đây.</p> : (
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
