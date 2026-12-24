import { useEffect, useReducer, useRef, useState } from 'react';
import { Screen } from '../../components/ui';
import { GAME_CONFIG } from '../../core/config';
import { buildExam, checkExam, COUNTS, QUOTA } from '../../core/exam';
import { addUsed, clearRound, clearUsed, loadRound, loadUsed, saveRound } from './roundStore';
import { correctCount, createSession, reduce, totalScore, wrongQuestions, type Action, type Session } from '../../core/session';
import type { Question } from '../../core/types';
import { Confetti } from './Confetti';
import { correctSound, finishSound, playEffect, saveMuted, wrongSound } from './sound';
import { useAudioLeave, useMusic, useMutedState } from '../audio-hooks';

const SECONDS = GAME_CONFIG.secondsPerQuestion;
const LETTERS = ['A', 'B', 'C', 'D'];
const textOf = (q: Question, id: string) => q.options.find((o) => o.id === id)?.text;

/**
 * questions: ngân hàng của bài. trial: giáo viên chạy thử (gồm cả câu chưa duyệt).
 * single: chơi đúng các câu được đưa vào, không chọn số câu.
 */
export interface FinishInfo { count: number; correct: number; wrong: number; score: number }
export function QuizGame({ questions, exitHref, scope, trial = false, single = false, defaultCount, onCountChange, onFinish }: {
  questions: Question[]; exitHref: string; scope: string; trial?: boolean; single?: boolean;
  defaultCount?: number; onCountChange?: (n: number) => void; onFinish?: (r: FinishInfo) => void;
}) {
  const [count, setCountState] = useState<number>((COUNTS as readonly number[]).includes(defaultCount ?? 0) ? defaultCount! : GAME_CONFIG.defaultCount);
  const setCount = (n: number) => { setCountState(n); onCountChange?.(n); };
  const [muted, setMuted] = useMutedState();
  useAudioLeave();
  const [run, setRun] = useState<{ id: number; session: Session } | null>(null);
  const [saved, setSaved] = useState(() => loadRound(scope));
  const [usedN, setUsedN] = useState(() => loadUsed(scope).length);
  const nextId = useRef(1);
  const official = !trial;
  const shortages = single ? [] : checkExam(questions, count, official);
  const begin = (session: Session, kind: Session['kind'] = session.kind ?? 'exam') => { clearRound(scope); setSaved(null); setRun({ id: nextId.current++, session: { ...session, kind } }); };
  const start = (n: number = count) => {
    if (single) return begin(createSession(questions, questions.length, SECONDS));
    const r = buildExam(questions, n, { official, used: loadUsed(scope) });
    if (!r.ok) { setRun(null); return; }
    addUsed(scope, r.questions.map((q) => q.questionId)); setUsedN(loadUsed(scope).length);
    begin(createSession(r.questions, r.questions.length, SECONDS));
  };
  const toggleSound = () => { saveMuted(!muted); setMuted(!muted); };
  const soundButton = <button type="button" className="small" onClick={toggleSound}>{muted ? '🔇 Bật âm thanh' : '🔊 Tắt âm thanh'}</button>;

  if (run) return <Round key={run.id} initial={run.session} muted={muted} soundButton={soundButton} exitHref={exitHref} scope={scope}
    onReplay={() => start(run.session.questions.length)} onRetry={(pool) => begin(createSession(pool, pool.length, SECONDS), 'retry')} onFinish={onFinish} />;

  const quota = QUOTA[count];
  return (
    <Screen title="Chinh phục phép tính" back={exitHref}>
      <div className="panel">
        {saved && (
          <div className="note" role="status">
            <p><strong>Có một lượt chơi đang dở</strong> (đang ở câu {saved.index + 1}/{saved.questions.length}, đã được giữ nguyên bộ câu hỏi).</p>
            <div className="actions">
              <button type="button" className="button" onClick={() => begin(saved)}>Tiếp tục lượt chơi</button>
              <button type="button" className="small" onClick={() => { clearRound(scope); setSaved(null); }}>Bỏ lượt này, chơi lượt mới</button>
            </div>
          </div>
        )}
        <h2>{single ? 'Chạy thử 1 câu hỏi' : 'Chọn số câu hỏi'}</h2>
        {!single && (
          <>
            <fieldset>
              <legend>Số câu hỏi của lượt chơi</legend>
              {COUNTS.map((n) => (
                <label key={n} className="chip"><input type="radio" name="count" checked={count === n} onChange={() => setCount(n)} /> {n} câu</label>
              ))}
            </fieldset>
            <p>Đề gồm {quota[0]} câu cơ bản, {quota[1]} câu trung bình, {quota[2]} câu khó, chọn ngẫu nhiên.</p>
          </>
        )}
        <ul>
          <li>Mỗi câu chọn 1 trong 4 đáp án, có {SECONDS} giây.</li>
          <li>Trả lời đúng được 100 điểm, trả lời nhanh được thưởng tối đa 50 điểm.</li>
          <li>Trả lời sai hoặc hết giờ không được điểm. Sau mỗi câu có lời giải.</li>
        </ul>
        {shortages.length > 0 && (
          <div className="note bad" role="alert">
            <p><strong>Chưa đủ câu hỏi {official ? 'đã duyệt' : ''} để tạo đề {count} câu.</strong> Còn thiếu:</p>
            <ul>{shortages.map((x) => <li key={x.group}>Nhóm {x.group} ({x.levels}): hiện có {x.have}, cần {x.need}.</li>)}</ul>
            <p>Nhờ giáo viên bổ sung và duyệt thêm câu hỏi trong <a href="#/giao-vien/ngan-hang">Khu vực giáo viên</a>.</p>
          </div>
        )}
        <div className="actions">
          <button type="button" className="button" disabled={shortages.length > 0} onClick={() => start()}>Bắt đầu chơi</button>
          {soundButton}
        </div>
        {!single && usedN > 0 && (
          <p className="meta">Trong buổi chơi này đã dùng {usedN} câu; các lượt sau sẽ chọn câu khác khi ngân hàng còn đủ.{' '}
            <button type="button" className="small" onClick={() => { clearUsed(scope); setUsedN(0); }}>Bắt đầu buổi mới</button></p>
        )}
      </div>
    </Screen>
  );
}

function Round({ initial, muted, soundButton, exitHref, scope, onReplay, onRetry, onFinish }: {
  initial: Session; scope: string; onFinish?: (r: FinishInfo) => void; muted: boolean; soundButton: React.ReactNode; exitHref: string;
  onReplay: () => void; onRetry: (pool: Question[]) => void;
}) {
  const [s, send] = useReducer((state: Session, action: Action) => reduce(state, action), initial);
  const [leaving, setLeaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const running = s.phase === 'asking' && !s.paused;
  const abandoned = useRef(false);
  const pausedByLeave = useRef(false);
  const reported = useRef(false);
  useEffect(() => {
    if (s.phase === 'done' && s.kind === 'exam' && !reported.current) {
      reported.current = true;
      const correct = correctCount(s);
      onFinish?.({ count: s.questions.length, correct, wrong: s.questions.length - correct, score: totalScore(s) });
    }
  }, [s.phase]);
  const latest = useRef(s);
  latest.current = s;
  // Giữ lượt chơi khi tải lại trang: lưu khi đổi câu, tạm dừng, trả lời và khi rời trang.
  useEffect(() => { if (s.phase === 'done') clearRound(scope); else saveRound(scope, s); }, [s.index, s.phase, s.paused, s.answers.length]);
  useEffect(() => {
    const onHide = () => { if (!abandoned.current && latest.current.phase !== 'done') saveRound(scope, latest.current); };
    window.addEventListener('pagehide', onHide);
    return () => { window.removeEventListener('pagehide', onHide); onHide(); };
  }, [scope]);

  // Cảnh báo khi đóng/tải lại trang giữa lượt chơi (lượt vẫn được lưu để tiếp tục).
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (!abandoned.current && latest.current.phase !== 'done') { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      send({ type: 'tick', elapsedMs: now - last });
      last = now;
    }, 100);
    return () => clearInterval(timer);
  }, [running, s.index]);

  const timeLeft = useRef(0);
  timeLeft.current = Math.ceil(s.remainingMs / 1000);
  // Nhạc nền sôi động: chạy suốt lượt chơi (kể cả lúc hiện phản hồi), tạm dừng khi bấm Tạm dừng, dừng khi xong/thoát.
  useMusic('timed', s.phase !== 'done', s.paused || leaving);
  useEffect(() => {
    if (s.phase === 'feedback') playEffect(s.answers[s.answers.length - 1].correct ? correctSound : wrongSound);
  }, [s.answers.length]);
  useEffect(() => {
    if (s.phase === 'done' && correctCount(s) * 2 >= s.questions.length) playEffect(finishSound);
  }, [s.phase === 'done']);
  useEffect(() => { heading.current?.focus(); }, [s.index, s.phase === 'done']);

  if (s.phase === 'done') {
    const wrong = wrongQuestions(s);
    const right = correctCount(s);
    return (
      <section className="panel center">
        {right === s.questions.length && <Confetti />}
        <div className="mascot" aria-hidden="true">{right === s.questions.length ? '🏆' : '🦉'}</div>
        <h1 ref={heading} tabIndex={-1}>Tổng kết</h1>
        <p className="score">{totalScore(s)} điểm</p>
        <p>Đúng {right} câu · Sai {s.questions.length - right} câu (tổng {s.questions.length} câu)</p>
        <div className="actions">
          <button type="button" className="button" onClick={onReplay}>Chơi lại</button>
          {wrong.length > 0 && <button type="button" className="small" onClick={() => onRetry(wrong)}>Luyện lại {wrong.length} câu sai</button>}
          <a className="small" href={exitHref}>Thoát</a>
        </div>
        {wrong.length > 0 && (
          <div className="review">
            <h2>Những câu cần xem lại</h2>
            {wrong.map((q) => (
              <div key={q.questionId} className="note">
                <p><strong>{q.question}</strong></p>
                <p>Đáp án đúng: {textOf(q, q.correctAnswer)}</p>
                <p>{q.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  const q = s.questions[s.index];
  const answer = s.phase === 'feedback' ? s.answers[s.index] : undefined;
  const secondsLeft = Math.ceil(s.remainingMs / 1000);
  return (
    <section>
      <div className="status">
        <span>Câu {s.index + 1}/{s.questions.length}</span>
        <span>⭐ {totalScore(s)} điểm</span>
        <span className={secondsLeft <= 10 ? 'timer low' : 'timer'} role="timer">⏱ {secondsLeft} giây</span>
      </div>
      <progress max={s.limitMs} value={s.remainingMs} aria-label="Thời gian còn lại" />
      {answer?.correct && <Confetti key={q.questionId} />}
      <div className={`panel ${answer ? (answer.correct ? 'cheer' : 'shake') : running && secondsLeft <= 10 ? 'urgent' : ''}`}>
        <p className="level">{q.difficulty}</p>
        {s.paused ? <h1 ref={heading} tabIndex={-1}>Đang tạm dừng</h1> : (
          <>
            <h1 ref={heading} tabIndex={-1} className="question">{q.question}</h1>
            {q.image && <img className="qimg" src={q.image} alt="Hình minh họa của câu hỏi" />}
            <div className="options">
              {q.options.map((o, i) => {
                const mark = !answer ? '' : o.id === q.correctAnswer ? 'right' : o.id === answer.chosen ? 'wrong' : 'dim';
                return (
                  <button type="button" key={o.id} className={`option ${mark}`} disabled={!!answer} onClick={() => send({ type: 'answer', optionId: o.id })}>
                    <b>{LETTERS[i]}</b> <span>{o.text}</span>
                    {mark === 'right' && <em>✔ Đáp án đúng</em>}
                    {mark === 'wrong' && <em>✘ Em đã chọn</em>}
                  </button>
                );
              })}
            </div>
            {!answer && q.hint && <details key={q.questionId}><summary>💡 Xem gợi ý</summary><p>{q.hint}</p></details>}
          </>
        )}
        {answer && (
          <div className={`note ${answer.correct ? 'good' : 'bad'}`} role="status">
            <div className="face" aria-hidden="true">{answer.correct ? '🎉' : answer.chosen === null ? '⌛' : '😢'}</div>
            <p><strong>{answer.correct ? `Chính xác! +${answer.points} điểm` : answer.chosen === null ? 'Hết giờ rồi!' : 'Chưa đúng, mình cùng xem lại nhé.'}</strong></p>
            <p>{q.explanation}</p>
          </div>
        )}
        <div className="actions">
          {answer && <button type="button" className="button" onClick={() => send({ type: 'next' })}>{s.index + 1 < s.questions.length ? 'Câu tiếp theo' : 'Xem tổng kết'}</button>}
          {!answer && !leaving && <button type="button" className="small" onClick={() => send({ type: 'togglePause' })}>{s.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng'}</button>}
          {soundButton}
          {!leaving && <button type="button" className="small" onClick={() => { setLeaving(true); pausedByLeave.current = running; if (running) send({ type: 'togglePause' }); }}>Thoát</button>}
        </div>
        {leaving && (
          <div className="note" role="alertdialog" aria-label="Xác nhận thoát">
            <p>Thoát bây giờ sẽ mất điểm của lượt này.</p>
            <div className="actions">
              <a className="small" href={exitHref} onClick={() => { abandoned.current = true; clearRound(scope); }}>Thoát hẳn</a>
              <button type="button" className="small" onClick={() => { setLeaving(false); if (pausedByLeave.current && latest.current.paused) send({ type: 'togglePause' }); pausedByLeave.current = false; }}>Chơi tiếp</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
