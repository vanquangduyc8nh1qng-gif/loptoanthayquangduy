import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, Screen } from '../../components/ui';
import { PHASE_NAME, TT, badgeName, caseBest, commitRun, newBadges, saveRun, stepRun, type Run, type RunEvent } from '../../core/thamtu';
import { Confetti } from '../phep-tinh/Confetti';
import { correctSound, finishSound, playEffect, saveMuted, wrongSound } from '../phep-tinh/sound';
import { useAudioLeave, useMusic, useMutedState } from '../audio-hooks';
import { Stars } from '../dinh-toan/art';
import { play, selectSound, startSound, unlockSound } from '../dinh-toan/sfx';
import { CaseScene, Clue, Detective } from './art';
import { HOME, MAP, NoScope, REPORT, TITLE, caseHref, playHref, startCase, useTT } from './shared';

export function TtPlay({ caseId }: { caseId: string }) {
  const t = useTT();
  // Giữ lượt đang chơi trên màn hình kể cả sau khi đã ghi kết quả (lúc đó lượt dở được xóa khỏi kho lưu).
  const held = useRef<Run | null>(null);
  if (!t.scope) return <NoScope reason="none" />;
  if (!t.info?.ok) return <NoScope reason="gone" />;
  const run = t.saved && t.saved.caseId === caseId ? t.saved : null;
  if (run && !t.savedProblem && held.current?.runId !== run.runId) held.current = run;
  if (t.savedProblem && t.saved?.caseId === caseId || (t.saved && !run))
    return (
      <Screen title={TITLE} back={MAP}>
        <div className="note bad" role="alert"><p>{t.savedProblem ? `Lượt chơi đang dở bị lỗi dữ liệu: ${t.savedProblem}. Lượt này không được tính kết quả.` : 'Đang có một lượt chơi dở ở vụ án khác.'}</p>
          <p>{t.saved && !t.savedProblem && <a className="small" href={playHref(t.saved.caseId)}>Đến lượt đang dở</a>} <button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở này? Lượt đó không được tính kết quả.')) t.app.thamTu.set(saveRun(t.app.thamTu.get(), null)); }}>Bỏ lượt này</button></p></div>
      </Screen>
    );
  const cur = held.current;
  if (!cur || cur.caseId !== caseId) return <Fresh caseId={caseId} />;
  return <Inner key={cur.runId} start={cur} />;
}

/** Không có lượt dở: chỉ cho vào từ hồ sơ vụ án (nơi kiểm tra khóa và đủ câu hỏi). */
function Fresh({ caseId }: { caseId: string }) {
  const c = REPORT.valid.find((x) => x.caseId === caseId);
  return <Screen title={TITLE} back={MAP}><div className="panel tt-msg" role="status"><p><strong>Chưa có lượt điều tra nào đang diễn ra cho vụ án này.</strong></p><p>Hãy mở hồ sơ vụ án và bấm “Bắt đầu điều tra”.</p>{c && <a className="tt-cta" href={caseHref(c.caseId)}>Mở hồ sơ vụ án</a>}</div></Screen>;
}

function Inner({ start }: { start: Run }) {
  const t = useTT(); const app = t.app;
  const [run, setRun] = useState<Run>(start);
  const runRef = useRef<Run>(start);
  const [saveErr, setSaveErr] = useState('');
  const [committed, setCommitted] = useState(start.state === 'completed');
  const [badges, setBadges] = useState<string[]>([]);
  const [leave, setLeave] = useState(false); const [board, setBoard] = useState(false);
  const [muted, setMuted] = useMutedState();
  useAudioLeave();
  const nCases = REPORT.valid.length;

  const persist = useCallback((r: Run) => { const res = app.thamTu.set(saveRun(app.thamTu.get(), r)); setSaveErr(res.ok ? '' : `Chưa lưu được tiến trình: ${res.error}`); }, [app.thamTu]);
  /** Ghi kết quả (idempotent theo runId): nếu lỗi thì giữ lượt trong bộ nhớ và cho thử lại, không tạo thành tích trùng. */
  const commit = useCallback((r: Run) => {
    const before = app.thamTu.get();
    const after = commitRun(before, r, nCases);
    const res = app.thamTu.set(after);
    if (res.ok) { setCommitted(true); setSaveErr(''); setBadges(newBadges(before, after, r.scopeKey)); } else { setCommitted(false); setSaveErr(`Kết quả chưa được lưu: ${res.error}`); }
  }, [app.thamTu, nCases]);

  const dispatch = useCallback((ev: RunEvent) => {
    const cur = runRef.current; const next = stepRun(cur, ev);
    if (next === cur) return; // bấm lặp / sự kiện không hợp lệ không có tác dụng
    runRef.current = next; setRun(next);
    if (next.state === 'completed') commit(next); else persist(next);
    {
      if (ev.type === 'answer') playEffect(next.answers[next.answers.length - 1].correct ? correctSound : wrongSound);
      else if (ev.type === 'conclude') playEffect(next.state === 'completed' ? finishSound : wrongSound);
      else if (ev.type === 'next' && next.state === 'evidence') play(false, unlockSound);
    }
  }, [commit, persist]);

  useEffect(() => { // đóng trang đột ngột: lưu lượt đang dở lần cuối (lượt đã hoàn thành đã được ghi riêng)
    const onLeave = () => { const c = runRef.current; if (c.state !== 'completed') persist(c); };
    window.addEventListener('pagehide', onLeave); window.addEventListener('beforeunload', onLeave);
    return () => { window.removeEventListener('pagehide', onLeave); window.removeEventListener('beforeunload', onLeave); onLeave(); };
  }, [persist]);
  useEffect(() => { if (!muted) play(false, startSound); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const c = run.caseData, q = run.questions[run.index];
  // Nhạc nền điều tra bí ẩn: chậm, không nhịp đếm, không phụ thuộc thời gian; chạy cả lúc xem chứng cứ.
  useMusic('detective', run.state !== 'completed', run.paused || leave);
  const sound = <button type="button" className="small" aria-pressed={!muted} onClick={() => { saveMuted(!muted); setMuted(!muted); }}>{muted ? '🔇 Bật âm thanh' : '🔊 Tắt âm thanh'}</button>;
  const clue = (id: string) => c.clues.find((x) => x.clueId === id)!;
  const got = run.cluesGot.map(clue);

  if (run.state === 'completed' && run.result) return <Result run={run} committed={committed} saveErr={saveErr} badges={badges} muted={muted} onRetry={() => commit(run)} onAgain={() => { const r = startCase(app, c, run.scopeKey); if (r.ok) window.location.hash = playHref(c.caseId); else setSaveErr(r.error); }} nextHref={nextHref(run)} />;

  const slot = c.questionSlots[run.index]; const ans = run.answers.find((a) => a.slotId === q.slotId);
  const evidenceBoard = (
    <ul className="tt-board" aria-label="Chứng cứ đã thu thập">
      {c.clues.map((cl) => { const has = run.cluesGot.includes(cl.clueId); return <li key={cl.clueId} className={has ? 'got' : 'empty'}>{has ? <><Clue icon={cl.icon} size={26} /><div><strong>{cl.order}. {cl.title}</strong><p>{cl.text}</p></div></> : <><span className="tt-q" aria-hidden="true">?</span><div><strong>Chứng cứ {cl.order}</strong><p>Chưa thu thập</p></div></>}</li>; })}
    </ul>
  );
  const head = (
    <>
      <h1 className="tt-sr">{`Thám tử Toán học: ${c.title}`}</h1>
      <div className="tt-top">
        <button type="button" className="small" onClick={() => { dispatch({ type: 'pause' }); setLeave(true); }}>← Thoát</button>
        <div className="tt-where"><strong>{c.title}</strong><span>{run.state === 'deduction' || run.state === 'deductionFeedback' ? 'Bước kết luận' : `${PHASE_NAME[slot.phase]} · Câu ${run.index + 1}/${TT.slotsPerCase}`}</span></div>
        <div className="tt-actions"><button type="button" className="small" onClick={() => setBoard(true)}>📂 Chứng cứ ({run.cluesGot.length}/{TT.slotsPerCase})</button>
          <button type="button" className="small" disabled={run.paused} onClick={() => dispatch({ type: 'pause' })}>⏸ Tạm dừng</button>{sound}</div>
      </div>
      <ol className="tt-dots" aria-label="Tiến trình 5 câu hỏi">{c.questionSlots.map((s, i) => { const a = run.answers.find((x) => x.slotId === s.slotId); return <li key={s.slotId} className={`${a ? (a.correct ? 'ok' : 'bad') : ''}${i === run.index && run.state !== 'deduction' && run.state !== 'deductionFeedback' ? ' now' : ''}`} aria-label={`Câu ${i + 1}${a ? (a.correct ? ' đúng' : ' sai') : ''}`}>{i + 1}</li>; })}<li className={run.state === 'deduction' || run.state === 'deductionFeedback' ? 'now' : ''} aria-label="Kết luận">🔎</li></ol>
    </>
  );
  const dialogs = (
    <>
      {run.paused && !leave && !board && <Dialog title="Tạm dừng" onClose={() => dispatch({ type: 'resume' })}><p>Không có giới hạn thời gian. Bạn có thể nghỉ và quay lại bất cứ lúc nào.</p><div className="actions"><button type="button" className="tt-cta" onClick={() => dispatch({ type: 'resume' })}>Tiếp tục</button><button type="button" className="small" onClick={() => setLeave(true)}>Thoát vụ án</button></div></Dialog>}
      {leave && <Dialog title="Thoát giữa chừng?" onClose={() => { setLeave(false); dispatch({ type: 'resume' }); }}><p>Lượt điều tra này <b>chưa được tính</b> vào kết quả. Phần mềm sẽ lưu lượt đang dở để bạn tiếp tục sau.</p><div className="actions"><button type="button" className="tt-cta" onClick={() => { setLeave(false); dispatch({ type: 'resume' }); }}>Ở lại điều tra</button><button type="button" className="small" onClick={() => { persist(runRef.current); window.location.hash = MAP; }}>Thoát về bản đồ</button></div></Dialog>}
      {board && <Dialog title="Bảng chứng cứ" onClose={() => setBoard(false)}>{evidenceBoard}<div className="actions"><button type="button" className="tt-cta" onClick={() => setBoard(false)}>Đóng</button></div></Dialog>}
    </>
  );

  /* ----- Kết luận ----- */
  if (run.state === 'deduction' || run.state === 'deductionFeedback') {
    const lastTry = run.tries[run.tries.length - 1]; const lastCon = lastTry && c.conclusions.find((x) => x.id === lastTry.conclusionId);
    return (
      <section className="tt-play" aria-label="Kết luận vụ án">
        {head}
        <div className="tt-conclude">
          <h2>Bảng tổng hợp chứng cứ</h2>
          {evidenceBoard}
          <h2>Kết luận của bạn là gì?</h2>
          <p className="tt-mini">{c.objective}</p>
          {run.state === 'deductionFeedback' && lastCon && (
            <div className="tt-feedback bad" role="status"><p className="tt-fb-title">❌ Kết luận này chưa phù hợp với chứng cứ</p><p><b>{lastCon.text}</b></p><p>{lastCon.reason}</p><p className="tt-mini">Đừng lo, các chứng cứ vẫn còn nguyên. {c.feedback.hint}</p><button type="button" className="tt-cta" onClick={() => dispatch({ type: 'retry' })}>Chọn lại kết luận</button></div>
          )}
          <ul className="tt-cons">{c.conclusions.map((k, i) => { const tried = run.tries.some((x) => x.conclusionId === k.id); return (
            <li key={k.id}><button type="button" className={`tt-con${tried ? ' tried' : ''}`} disabled={run.state !== 'deduction' || tried || run.paused} aria-label={`Kết luận ${'ABC'[i]}: ${k.text}${tried ? ' (đã chọn, chưa phù hợp)' : ''}`} onClick={() => { play(muted, selectSound); dispatch({ type: 'conclude', conclusionId: k.id, at: new Date().toISOString() }); }}><span className="tt-letter">{'ABC'[i]}</span><span><b>{k.text}</b><small>{k.summary}</small></span>{tried && <span aria-hidden="true">✗</span>}</button></li>
          ); })}</ul>
          {saveErr && <p className="note bad" role="alert">{saveErr}</p>}
        </div>
        {dialogs}
      </section>
    );
  }

  /* ----- Chứng cứ vừa tìm được ----- */
  if (run.state === 'evidence') {
    const cl = clue(q.clueId); const lastQ = run.index + 1 >= TT.slotsPerCase;
    return (
      <section className="tt-play" aria-label="Chứng cứ mới">
        {head}
        <div className="tt-clue-card" role="status">
          <p className="tt-found">🔎 Bạn tìm thấy chứng cứ {cl.order}!</p>
          <Clue icon={cl.icon} size={64} /><h2>{cl.title}</h2><p className="tt-clue-text">{cl.text}</p>
          <p className="tt-mini">Chứng cứ {run.cluesGot.length}/{TT.slotsPerCase}{ans && !ans.correct ? ' · Bạn vẫn nhận được chứng cứ dù câu trả lời chưa đúng.' : ''}</p>
          <button type="button" className="tt-cta" onClick={() => dispatch({ type: 'next' })}>{lastQ ? 'Lập hồ sơ kết luận' : 'Điều tra tiếp'}</button>
        </div>
        {saveErr && <p className="note bad" role="alert">{saveErr}</p>}
        {dialogs}
      </section>
    );
  }

  /* ----- Câu hỏi + phản hồi ----- */
  const feedback = run.state === 'feedback' ? ans : undefined; const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
  return (
    <section className={`tt-play${run.paused ? ' paused' : ''}`}>
      {head}
      <div className="tt-scene"><CaseScene artKey={c.artKey} className="tt-scene-bg" /><Detective size={92} className="tt-det" /><p className="tt-task"><b>{slot.task}</b></p></div>
      <div className={`tt-qcard${run.paused ? ' blur' : ''}`}>
        <p className="tt-q-text">{q.question}</p>
        <div className="tt-opts">
          {q.options.map((o) => {
            const chosen = feedback && feedback.choice === o.id, right = feedback && o.id === q.correctAnswer;
            return (
              <button key={o.id} type="button" className={`tt-opt${right ? ' right' : ''}${chosen && !right ? ' wrong' : ''}${feedback && !right && !chosen ? ' dim' : ''}`} disabled={run.state !== 'asking' || run.paused}
                onClick={() => { play(muted, selectSound); dispatch({ type: 'answer', choice: o.id, at: new Date().toISOString() }); }}
                aria-label={`${o.id}. ${o.text}${right ? ' (đáp án đúng)' : ''}${chosen && !right ? ' (bạn đã chọn)' : ''}`}>
                <span className="tt-letter">{o.id}</span><span className="tt-ot">{o.text}</span>{right && <span aria-hidden="true">✓</span>}{chosen && !right && <span aria-hidden="true">✗</span>}
              </button>
            );
          })}
        </div>
      </div>
      {feedback && (
        <div className={`tt-feedback ${feedback.correct ? 'good' : 'bad'}`} role="status">
          <p className="tt-fb-title">{feedback.correct ? '🎉 Chính xác!' : '💡 Chưa đúng, nhưng bạn vẫn tiếp tục điều tra được.'}</p>
          {!feedback.correct && <p>Đáp án đúng: <b>{q.correctAnswer}. {correctOpt?.text}</b> (bạn đã chọn {feedback.choice})</p>}
          <p className="tt-expl"><b>Giải thích:</b> {q.explanation}</p>
          <button type="button" className="tt-cta" onClick={() => dispatch({ type: 'next' })}>Xem chứng cứ</button>
        </div>
      )}
      {saveErr && <p className="note bad" role="alert">{saveErr}</p>}
      {dialogs}
    </section>
  );
}

function nextHref(run: Run): string {
  const all = REPORT.valid; const i = all.findIndex((x) => x.caseId === run.caseId);
  if (i < 0) return MAP; if (i + 1 >= all.length) return '#/tham-tu/chien-thang'; return caseHref(all[i + 1].caseId);
}

function Result({ run, committed, saveErr, badges, muted, onRetry, onAgain, nextHref: next }: { run: Run; committed: boolean; saveErr: string; badges: string[]; muted: boolean; onRetry: () => void; onAgain: () => void; nextHref: string }) {
  const t = useTT(); const r = run.result!; const c = run.caseData;
  const best = caseBest(t.st, run.scopeKey, run.caseId); const last = REPORT.valid[REPORT.valid.length - 1]?.caseId === run.caseId;
  useEffect(() => { if (muted) return; const b = badges.length ? setTimeout(() => play(false, unlockSound), 1200) : undefined; return () => { if (b) clearTimeout(b); }; }, [muted, badges.length]);
  return (
    <Screen title={`Kết quả: ${c.title}`} back={MAP}>
      <Confetti />
      <div className="tt-result">
        <CaseScene artKey={c.artKey} className="tt-banner" />
        <div className="tt-file-body">
          <h2>🎉 PHÁ ÁN THÀNH CÔNG!</h2>
          <p className="tt-story">{c.feedback.success}</p>
          <div className="tt-bigstars"><Stars n={r.stars} size={46} /></div>
          <ul className="tt-facts">
            <li>Câu đúng ngay lần đầu: <b>{r.correct}/{TT.slotsPerCase}</b></li><li>Chứng cứ thu thập: <b>{r.clues}/{TT.slotsPerCase}</b></li>
            <li>Kết luận lần đầu: <b>{r.firstConclusionCorrect ? 'Đúng' : 'Chưa đúng'}</b>{r.attempts > 1 ? ` (chọn đúng ở lần thứ ${r.attempts})` : ''}</li><li>Số sao: <b>{r.stars}</b></li>
          </ul>
          {!r.firstConclusionCorrect && <p className="note">Kết luận lần đầu chưa đúng nên lượt này được 0 sao, nhưng vụ án vẫn hoàn thành và vụ án tiếp theo đã mở.</p>}
          {best && <p className="tt-mini">Thành tích tốt nhất: <Stars n={best.bestStars} size={18} /> · {best.bestCorrect}/5 câu đúng lần đầu</p>}
          {badges.map((b) => <p key={b} className="tt-unlock" role="status">🏅 Huy hiệu mới: {badgeName(b)}</p>)}
          {saveErr && <div className="note bad" role="alert"><p>{saveErr}</p>{!committed && <p><button type="button" className="small" onClick={onRetry}>Thử lưu lại</button></p>}</div>}
          <div className="actions">
            <button type="button" className="tt-cta alt" onClick={onAgain} disabled={!committed}>↻ CHƠI LẠI</button>
            {committed ? <a className="tt-cta" href={last ? '#/tham-tu/chien-thang' : next}>{last ? 'Xem chiến thắng' : 'Vụ án tiếp theo'}</a> : <span className="tt-cta off" role="note">Hãy lưu kết quả trước</span>}
            <a className="small" href={MAP}>Về bản đồ</a>
          </div>
        </div>
      </div>
    </Screen>
  );
}
void HOME;
