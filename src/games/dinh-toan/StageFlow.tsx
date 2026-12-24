import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, Screen } from '../../components/ui';
import {
  DT, MAX_STAGE_SCORE, STAGES, commitRun, isUnlocked, pickQuestions, runCorrect, runScore, saveRun, startRun, stageBest, stepRun,
  type Pool, type Run, type RunEvent, type StageBest,
} from '../../core/dinhtoan';
import type { Question } from '../../core/types';
import { Confetti } from '../phep-tinh/Confetti';
import { correctSound, finishSound, playEffect, saveMuted, wrongSound } from '../phep-tinh/sound';
import { useAudioLeave, useMusic, useMutedState } from '../audio-hooks';
import { SceneSvg, Stars, THEME } from './art';
import { MAP, NoScope, useDT } from './shared';
import { play, selectSound, startSound, unlockSound } from './sfx';

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export function StageFlow({ n }: { n: number }) {
  const { scope, info, key, st, pools } = useDT();
  if (!scope) return <NoScope title="Chặng chơi" reason="none" />;
  if (!info?.ok || !pools) return <NoScope title="Chặng chơi" reason="gone" />;
  if (!isUnlocked(st, key, n)) return (
    <Screen title={STAGES[n - 1].name} back={MAP}>
      <div className="panel dt-msg" role="status"><p><strong>Chặng này chưa mở khóa.</strong></p><p>Hãy vượt qua chặng {n - 1} (đúng ít nhất 2/3 câu) trước nhé.</p><p><a className="small" href={MAP}>Trở về bản đồ</a></p></div>
    </Screen>
  );
  return <Inner n={n} pool={pools[n - 1]} />;
}

type Phase = 'intro' | 'play' | 'result';
interface Outcome { before: StageBest | undefined; hadNext: boolean }

function Inner({ n, pool }: { n: number; pool: Pool }) {
  const { app, st, scope, key } = useDT();
  const stage = STAGES[n - 1];
  const th = THEME[n];
  const [view, setView] = useState<Phase>('intro');
  const [run, setRun] = useState<Run | null>(null);
  const runRef = useRef<Run | null>(null);
  const qRef = useRef<Question[]>(app.questions);
  qRef.current = app.questions;
  const outcome = useRef<Outcome | null>(null);
  const [saveErr, setSaveErr] = useState('');
  const [committed, setCommitted] = useState(false);
  const [leaveAsk, setLeaveAsk] = useState(false);
  const [muted, setMuted] = useMutedState();
  useAudioLeave();
  const [dropMsg, setDropMsg] = useState('');

  const persist = useCallback((r: Run | null) => {
    const res = app.dinhToan.set(saveRun(app.dinhToan.get(), r));
    setSaveErr(res.ok ? '' : res.error);
  }, [app.dinhToan]);

  const commit = useCallback((r: Run) => {
    const res = app.dinhToan.set(commitRun(app.dinhToan.get(), r));
    if (res.ok) { setCommitted(true); setSaveErr(''); } else { setCommitted(false); setSaveErr(`Kết quả chưa được lưu: ${res.error}`); }
  }, [app.dinhToan]);

  const dispatch = useCallback((ev: { type: RunEvent['type']; choice?: string; elapsedMs?: number }) => {
    const cur = runRef.current;
    if (!cur) return;
    const q = qRef.current.find((x) => x.questionId === cur.questionIds[cur.index]);
    const next = stepRun(cur, { ...ev, correctAnswer: q?.correctAnswer ?? '' } as RunEvent);
    if (next === cur) return;
    runRef.current = next; setRun(next);
    if (ev.type !== 'tick' || next.phase !== cur.phase) {
      if (next.phase === 'done') {
        outcome.current ??= { before: stageBest(app.dinhToan.get(), key, n), hadNext: n < 5 && stageBest(app.dinhToan.get(), key, n)?.completed === true };
        setView('result'); commit(next);
      } else persist(next);
    }
    if (cur.phase === 'asking' && next.phase === 'feedback') {
      const a = next.answers[next.answers.length - 1];
      playEffect(a.correct ? correctSound : wrongSound);
    }
  }, [app.dinhToan, commit, key, n, persist]);

  const begin = () => {
    if (pool.missing > 0) return;
    const cur = app.dinhToan.get();
    const picked = pickQuestions(pool.valid, Math.random, cur.lastIds[`${key}#${n}`] ?? []);
    if (picked.length !== DT.questionsPerStage) return;
    const r = startRun(n, key, picked.map((q) => q.questionId), uid(), new Date().toISOString());
    outcome.current = null; setCommitted(false); setDropMsg('');
    runRef.current = r; setRun(r); persist(r); setView('play'); play(muted, startSound);
  };

  // Khôi phục lượt đang dở (sau khi tải lại trang hoặc quay lại): luôn vào ở trạng thái tạm dừng.
  const saved = st.inProgress && st.inProgress.scopeKey === key ? st.inProgress : null;
  const savedHere = saved && saved.stage === n ? saved : null;
  const ids = new Set(pool.valid.map((q) => q.questionId));
  const restorable = !!savedHere && savedHere.questionIds.every((id) => ids.has(id)) && new Set(savedHere.questionIds).size === DT.questionsPerStage;
  const resume = () => {
    if (!savedHere || !restorable) return;
    const r = savedHere.phase === 'asking' ? { ...savedHere, paused: true } : savedHere;
    outcome.current = null; setCommitted(false);
    runRef.current = r; setRun(r); setView('play');
  };
  const dropSaved = () => { persist(null); setDropMsg('Đã bỏ lượt chơi dở. Lượt đó không được tính kết quả.'); };

  // Đồng hồ: cộng thời gian thực đã trôi qua; không chạy khi tạm dừng, khi xem lời giải hoặc khi trang bị ẩn.
  useEffect(() => {
    if (view !== 'play') return;
    let last = performance.now(), since = 0;
    const id = setInterval(() => {
      const now = performance.now(), d = Math.min(now - last, 2000); last = now;
      const cur = runRef.current;
      if (!cur || cur.phase !== 'asking' || cur.paused) return;
      dispatch({ type: 'tick', elapsedMs: d });
      since += d;
      if (since >= 5000) { since = 0; if (runRef.current && runRef.current.phase !== 'done') persist(runRef.current); }
    }, 200);
    const onHide = () => { if (document.hidden) dispatch({ type: 'pause' }); };
    const onLeave = () => { const c = runRef.current; if (c && c.phase !== 'done') persist(c.phase === 'asking' ? { ...c, paused: true } : c); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onLeave); window.addEventListener('beforeunload', onLeave);
    return () => {
      clearInterval(id); document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onLeave); window.removeEventListener('beforeunload', onLeave);
      onLeave(); // rời màn hình giữa chừng: lưu lượt dở, không tính là kết quả
    };
  }, [view, dispatch, persist]);

  const sound = (
    <button type="button" className="small" onClick={() => { saveMuted(!muted); setMuted(!muted); }} aria-pressed={!muted}>{muted ? '🔇 Bật âm thanh' : '🔊 Tắt âm thanh'}</button>
  );
  // Nhạc nền phiêu lưu: chạy suốt lúc chơi (cả lúc xem phản hồi), tạm dừng khi Tạm dừng/hỏi thoát, dừng ở màn kết quả.
  useMusic('summit', view === 'play' && !!run && run.phase !== 'done', !!run?.paused || leaveAsk);
  const vars = { ['--dt-a' as string]: th.a, ['--dt-b' as string]: th.b, ['--dt-ink' as string]: th.ink, ['--dt-glow' as string]: th.glow } as React.CSSProperties;

  /* ---------- Màn hình giới thiệu chặng ---------- */
  if (view === 'intro') {
    const other = saved && saved.stage !== n ? saved : null;
    const blocked = !!other;
    return (
      <Screen title={`Chặng ${n}: ${stage.name}`} back={MAP}>
        <div className="dt-stage-intro" style={vars}>
          <SceneSvg stage={n} className="dt-stage-art" />
          <div className="dt-stage-body">
            <p className="dt-level">Mức độ: <b>{stage.level}</b></p>
            <p>{stage.feeling}</p>
            <ul className="dt-facts"><li><b>{DT.questionsPerStage}</b> câu hỏi</li><li><b>{DT.secondsPerQuestion}</b> giây mỗi câu</li><li>Tối đa <b>{MAX_STAGE_SCORE}</b> điểm</li><li>Đúng ít nhất <b>{DT.passCorrect}/{DT.questionsPerStage}</b> câu để qua chặng</li></ul>
            {stageBest(st, key, n) && <p className="dt-mini">Kỷ lục: <Stars n={stageBest(st, key, n)!.bestStars} size={18} /> · {stageBest(st, key, n)!.bestScore} điểm</p>}
            {dropMsg && <p className="note" role="status">{dropMsg}</p>}
            {savedHere && (restorable ? (
              <div className="note dt-resume" role="status">
                <p>Bạn có một lượt chơi dở ở chặng này (đang ở câu {Math.min(savedHere.index + 1, DT.questionsPerStage)}/{DT.questionsPerStage}). Lượt này chưa được tính kết quả.</p>
                <div className="actions"><button type="button" className="dt-cta" onClick={resume}>Tiếp tục lượt đang dở</button><button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở này?')) dropSaved(); }}>Bỏ lượt này</button></div>
              </div>
            ) : (
              <div className="note bad" role="alert">
                <p>Không khôi phục được lượt chơi dở: một số câu hỏi của lượt đó đã bị thay đổi, xóa hoặc không còn được duyệt. Lượt này <b>không</b> được tính kết quả.</p>
                <div className="actions"><button type="button" className="small" onClick={dropSaved}>Bỏ lượt hỏng này</button></div>
              </div>
            ))}
            {other && (
              <div className="note" role="status">
                <p>Bạn đang có một lượt chơi dở ở chặng {other.stage}. Hãy tiếp tục hoặc bỏ lượt đó trước khi chơi chặng này.</p>
                <div className="actions"><a className="small" href={`#/dinh-toan/chang/${other.stage}`}>Đến chặng {other.stage}</a><button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở ở chặng ' + other.stage + '?')) dropSaved(); }}>Bỏ lượt đó</button></div>
              </div>
            )}
            {pool.missing > 0 ? (
              <div className="note bad dt-short" role="alert">
                <p><strong>Chưa thể bắt đầu chặng này.</strong> Cần {pool.needed} câu hỏi đã được duyệt ở mức “{stage.level}” trong nội dung đã chọn; hiện có {pool.valid.length} câu, cần thêm {pool.missing} câu.</p>
                <p>Thầy/cô vui lòng vào Khu vực giáo viên để nhập hoặc duyệt thêm câu hỏi.</p>
                <p><a className="small" href="#/giao-vien/dinh-toan">Xem chi tiết (giáo viên)</a> <a className="small" href="#/giao-vien/ngan-hang">Ngân hàng câu hỏi</a></p>
              </div>
            ) : (
              <button type="button" className="dt-cta" disabled={blocked || (!!savedHere && restorable)} onClick={begin}>BẮT ĐẦU THỬ THÁCH</button>
            )}
            <p className="dt-mini">{sound}</p>
          </div>
        </div>
      </Screen>
    );
  }

  /* ---------- Màn hình kết quả chặng ---------- */
  if (view === 'result' && run) {
    const c = runCorrect(run), score = runScore(run), ok = c >= DT.passCorrect;
    const stars = c >= 3 ? 3 : c === 2 ? 2 : 0;
    const wrong = run.answers.filter((a) => !a.correct && !a.timedOut).length, late = run.answers.filter((a) => a.timedOut).length;
    const best = stageBest(st, key, n);
    const unlockedNext = ok && n < 5 && !outcome.current?.hadNext && committed;
    return <Result {...{ n, stage, vars, c, score, ok, stars, wrong, late, best, unlockedNext, saveErr, muted, pool, onAgain: begin, onRetrySave: () => commit(run) }} />;
  }

  /* ---------- Màn hình chơi ---------- */
  if (!run) return null;
  const q = app.questions.find((x) => x.questionId === run.questionIds[run.index]);
  if (!q) return (
    <Screen title={stage.name} back={MAP}><div className="note bad" role="alert"><p>Không tìm thấy câu hỏi của lượt này (có thể đã bị xóa). Lượt này không được tính kết quả.</p><p><button type="button" className="small" onClick={() => { persist(null); window.location.hash = MAP; }}>Bỏ lượt và về bản đồ</button></p></div></Screen>
  );
  const last = run.answers[run.answers.length - 1];
  const feedback = run.phase === 'feedback' && last;
  const secs = Math.max(0, Math.ceil(run.remainingMs / 1000));
  const frac = Math.max(0, Math.min(1, run.remainingMs / (DT.secondsPerQuestion * 1000)));
  const done = run.index + (run.phase === 'feedback' ? 1 : 0);
  const score = runScore(run);
  const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
  const pick = (id: string) => { play(muted, selectSound); dispatch({ type: 'answer', choice: id }); };
  return (
    <section className={`dt-play${run.paused ? ' paused' : ''}${secs <= 10 && run.phase === 'asking' ? ' urgent' : ''}`} style={vars}>
      <SceneSvg stage={n} className="dt-play-bg" />
      <div className="dt-play-top">
        <button type="button" className="small" onClick={() => { dispatch({ type: 'pause' }); setLeaveAsk(true); }}>← Thoát</button>
        <div className="dt-where"><strong>{stage.name}</strong><span>Chặng {n}/{STAGES.length} · {stage.level}</span></div>
        <div className="dt-score" aria-live="polite">⭐ {score} điểm</div>
      </div>
      <div className="dt-progress" role="progressbar" aria-valuemin={0} aria-valuemax={DT.questionsPerStage} aria-valuenow={done} aria-label="Tiến độ chặng"><i style={{ width: `${(done / DT.questionsPerStage) * 100}%` }} /></div>
      <div className="dt-bar">
        <span className="dt-count">Câu {run.index + 1}/{DT.questionsPerStage}</span>
        <div className={`dt-timer${secs <= 10 && run.phase === 'asking' ? ' low' : ''}`} role="timer" aria-label={`Còn ${secs} giây`}><i style={{ width: `${frac * 100}%` }} /><b>{secs}s</b></div>
        {sound}
        <button type="button" className="small" disabled={run.phase !== 'asking' || run.paused} onClick={() => dispatch({ type: 'pause' })}>⏸ Tạm dừng</button>
      </div>
      <div className={`dt-qcard${run.paused ? ' blur' : ''}`}>
        <p className="dt-q">{q.question}</p>
        <div className="dt-opts">
          {q.options.map((o) => {
            const chosen = feedback && last.choice === o.id, right = feedback && o.id === q.correctAnswer;
            return (
              <button key={o.id} type="button" className={`dt-opt${right ? ' right' : ''}${chosen && !right ? ' wrong' : ''}${feedback && !right && !chosen ? ' dim' : ''}`}
                disabled={run.phase !== 'asking' || run.paused} onClick={() => pick(o.id)} aria-label={`${o.id}. ${o.text}${right ? ' (đáp án đúng)' : ''}${chosen && !right ? ' (bạn đã chọn)' : ''}`}>
                <span className="dt-letter">{o.id}</span><span className="dt-ot">{o.text}</span>{right && <span aria-hidden="true">✓</span>}{chosen && !right && <span aria-hidden="true">✗</span>}
              </button>
            );
          })}
        </div>
      </div>
      {feedback && (
        <div className={`dt-feedback ${last.correct ? 'good' : 'bad'}`} role="status">
          {last.correct ? <p className="dt-fb-title">🎉 CHÍNH XÁC! +{last.points} điểm</p>
            : last.timedOut ? <p className="dt-fb-title">⏰ Hết giờ rồi! Câu này được 0 điểm.</p>
            : <p className="dt-fb-title">Chưa đúng rồi, câu này được 0 điểm.</p>}
          {!last.correct && <p>Đáp án đúng: <b>{q.correctAnswer}. {correctOpt?.text}</b>{last.choice && <> (bạn đã chọn {last.choice})</>}</p>}
          <p className="dt-expl"><b>Giải thích:</b> {q.explanation}</p>
          <button type="button" className="dt-cta" onClick={() => dispatch({ type: 'next' })}>{run.index + 1 >= DT.questionsPerStage ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
        </div>
      )}
      {saveErr && <p className="note bad" role="alert">{saveErr}</p>}
      {run.paused && !leaveAsk && (
        <Dialog title="Tạm dừng" onClose={() => dispatch({ type: 'resume' })}>
          <p>Đồng hồ đã dừng. Thời gian còn lại của câu này được giữ nguyên.</p>
          <div className="actions">
            <button type="button" className="dt-cta" onClick={() => dispatch({ type: 'resume' })}>Tiếp tục</button>
            <button type="button" className="small" onClick={() => setLeaveAsk(true)}>Thoát về bản đồ</button>
          </div>
        </Dialog>
      )}
      {leaveAsk && (
        <Dialog title="Thoát giữa chừng?" onClose={() => { setLeaveAsk(false); }}>
          <p>Lượt chơi này <b>chưa được tính</b> vào kết quả. Phần mềm sẽ lưu lượt đang dở để bạn tiếp tục hoặc bỏ đi sau.</p>
          <div className="actions">
            <button type="button" className="dt-cta" onClick={() => setLeaveAsk(false)}>Ở lại chơi tiếp</button>
            <button type="button" className="small" onClick={() => { const c = runRef.current; if (c) persist(c.phase === 'asking' ? { ...c, paused: true } : c); window.location.hash = MAP; }}>Thoát về bản đồ</button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

function Result({ n, stage, vars, c, score, ok, stars, wrong, late, best, unlockedNext, saveErr, muted, pool, onAgain, onRetrySave }: {
  n: number; stage: (typeof STAGES)[number]; vars: React.CSSProperties; c: number; score: number; ok: boolean; stars: number; wrong: number; late: number; best: StageBest | undefined;
  unlockedNext: boolean; saveErr: string; muted: boolean; pool: Pool; onAgain: () => void; onRetrySave: () => void;
}) {
  useEffect(() => {
    if (!ok || muted) return;
    const a = setTimeout(() => playEffect(finishSound), 50);
    const b = unlockedNext ? setTimeout(() => play(false, unlockSound), 1500) : undefined;
    return () => { clearTimeout(a); if (b) clearTimeout(b); };
  }, [ok, muted, unlockedNext]);
  const next = n < 5 ? STAGES[n] : null;
  return (
    <Screen title={`Kết quả: ${stage.name}`} back={MAP}>
      {ok && <Confetti />}
      <div className={`dt-result ${ok ? 'pass' : 'fail'}`} style={vars}>
        <SceneSvg stage={n} className="dt-stage-art" />
        <h2>{ok ? '🏆 Bạn đã vượt qua chặng!' : 'Chưa vượt qua chặng này'}</h2>
        <div className="dt-bigstars"><Stars n={stars} size={46} /></div>
        <ul className="dt-facts big">
          <li>Trả lời đúng: <b>{c}</b>/{DT.questionsPerStage}</li>
          <li>Trả lời sai: <b>{wrong}</b> · Hết giờ: <b>{late}</b></li>
          <li>Điểm lượt này: <b>{score}</b>/{MAX_STAGE_SCORE}</li>
        </ul>
        {best && <p className="dt-mini">Kỷ lục của chặng: <Stars n={best.bestStars} size={16} /> · {best.bestScore} điểm</p>}
        {ok ? <p>Đúng {c}/{DT.questionsPerStage} câu nên được {stars} sao.{unlockedNext && next && <> <b className="dt-unlock">🔓 Đã mở khóa: {next.name}!</b></>}{n === 5 && <> <b className="dt-unlock">Bạn đã hoàn thành cả hành trình!</b></>}</p>
          : <p>Đừng nản nhé! Cần đúng ít nhất {DT.passCorrect}/{DT.questionsPerStage} câu để qua chặng. Em có thể chơi lại bao nhiêu lần cũng được.</p>}
        {saveErr && <div className="note bad" role="alert"><p>{saveErr}</p><p><button type="button" className="small" onClick={onRetrySave}>Thử lưu lại</button></p></div>}
        <div className="actions">
          <button type="button" className="small" onClick={onAgain} disabled={pool.missing > 0}>↻ Chơi lại</button>
          {ok && <a className="dt-cta" href={n < 5 ? `#/dinh-toan/chang/${n + 1}` : '#/dinh-toan/hoan-thanh'}>Tiếp tục hành trình</a>}
          <a className="small" href={MAP}>Trở về bản đồ</a>
        </div>
      </div>
    </Screen>
  );
}
