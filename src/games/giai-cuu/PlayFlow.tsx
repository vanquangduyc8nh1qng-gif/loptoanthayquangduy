import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, Screen } from '../../components/ui';
import {
  BOSS_BADGE, BOSS_NAME, CHALLENGES, CHALLENGE_NAME, GC, TOTAL_LEVELS, ZONES, bossExtra, bossNeedsMore, bossUnlocked, commitRun, crystals, levelBest, levelInZone, levelUnlocked, pickN, runCorrect, saveRun, startRun, starsFor, stepRun, zoneOfLevel,
  type Challenge, type Pool, type Run, type RunEvent,
} from '../../core/giaicuu';
import type { Question } from '../../core/types';
import { Confetti } from '../phep-tinh/Confetti';
import { correctSound, finishSound, playEffect, saveMuted, wrongSound } from '../phep-tinh/sound';
import { useAudioLeave, useMusic, useMutedState } from '../audio-hooks';
import { Stars } from '../dinh-toan/art';
import { play, selectSound, startSound, unlockSound } from '../dinh-toan/sfx';
import { BackdropSvg, BattleScene, Crystal, Hearts } from './art';
import { MAP, NoScope, useGC } from './shared';

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const STORY: Record<Challenge, (z: number) => string> = {
  fight: (z) => ['Lính canh bóng tối chặn đường. Trả lời đúng để tung đòn tấn công!', 'Một con thú rừng bị bỏ bùa lao tới. Trả lời đúng để đánh bại nó!', 'Quái vật dung nham gầm lên. Trả lời đúng để dập tắt nó!', 'Hiệp sĩ bóng đêm giương kiếm. Trả lời đúng để hạ gục hắn!'][z - 1],
  obstacle: (z) => ['Cổng thành bị khóa chặt. Trả lời đúng để mở cổng!', 'Bụi gai ma thuật chắn lối. Trả lời đúng để tìm đường!', 'Cầu đá đã gãy. Trả lời đúng để nối lại cây cầu!', 'Phong ấn ma thuật chặn cửa. Trả lời đúng để phá phong ấn!'][z - 1],
  rescue: () => 'Một người dân bị nhốt trong lồng. Trả lời đúng để mở lồng giải cứu!',
};
const WIN_TEXT: Record<Challenge, string> = { fight: 'Một đòn tuyệt vời! Quái vật bị đánh bại.', obstacle: 'Chướng ngại vật đã được vượt qua!', rescue: 'Lồng đã mở! Người dân được giải cứu.' };
const LOSE_TEXT: Record<Challenge, string> = { fight: 'Quái vật phản công! Bạn mất 1 trái tim.', obstacle: 'Chướng ngại vẫn còn đó. Bạn mất 1 trái tim.', rescue: 'Chiếc lồng vẫn khóa. Bạn mất 1 trái tim.' };
const ICON: Record<Challenge, string> = { fight: '⚔️', obstacle: '🚧', rescue: '🗝️' };

export function GcPlay({ n, boss = false }: { n: number; boss?: boolean }) {
  const { scope, info, key, st, pools } = useGC();
  const title = boss ? BOSS_NAME : `Màn ${zoneOfLevel(n)}-${levelInZone(n)}`;
  if (!scope) return <NoScope title={title} reason="none" />;
  if (!info?.ok || !pools) return <NoScope title={title} reason="gone" />;
  const open = boss ? bossUnlocked(st, key) : levelUnlocked(st, key, n);
  if (!open) return (
    <Screen title={title} back={MAP}>
      <div className="panel gc-msg" role="status"><p><strong>{boss ? 'Trận trùm cuối chưa mở khóa.' : 'Màn này chưa mở khóa.'}</strong></p>
        <p>{boss ? 'Hãy hoàn thành đủ 12 màn của bốn vùng đất trước.' : `Hãy hoàn thành màn trước đó (${n > 1 ? `màn ${zoneOfLevel(n - 1)}-${levelInZone(n - 1)}` : ''}) trước.`}</p><p><a className="small" href={MAP}>Trở về bản đồ</a></p></div>
    </Screen>
  );
  return <Inner n={n} boss={boss} pool={boss ? pools.boss : pools.zones[zoneOfLevel(n) - 1]} />;
}

type Phase = 'intro' | 'play' | 'result';

function Inner({ n, boss, pool }: { n: number; boss: boolean; pool: Pool }) {
  const { app, st, key } = useGC();
  const zone = boss ? 4 : zoneOfLevel(n), zdef = ZONES[zone - 1];
  const kindKey = boss ? 'boss' : String(n);
  const title = boss ? BOSS_NAME : `Màn ${zone}-${levelInZone(n)}: ${zdef.name}`;
  const [view, setView] = useState<Phase>('intro');
  const [run, setRun] = useState<Run | null>(null);
  const runRef = useRef<Run | null>(null);
  const qRef = useRef<Question[]>(app.questions); qRef.current = app.questions;
  const poolRef = useRef(pool); poolRef.current = pool;
  const before = useRef<{ crystals: number; badges: string[]; best?: ReturnType<typeof levelBest> } | null>(null);
  const [saveErr, setSaveErr] = useState('');
  const [committed, setCommitted] = useState(false);
  const [leaveAsk, setLeaveAsk] = useState(false);
  const [muted, setMuted] = useMutedState();
  useAudioLeave();
  const [dropMsg, setDropMsg] = useState('');

  const persist = useCallback((r: Run | null) => { const res = app.giaiCuu.set(saveRun(app.giaiCuu.get(), r)); setSaveErr(res.ok ? '' : res.error); }, [app.giaiCuu]);
  const commit = useCallback((r: Run) => {
    const res = app.giaiCuu.set(commitRun(app.giaiCuu.get(), r));
    if (res.ok) { setCommitted(true); setSaveErr(''); } else { setCommitted(false); setSaveErr(`Kết quả chưa được lưu: ${res.error}`); }
  }, [app.giaiCuu]);

  const dispatch = useCallback((ev: { type: RunEvent['type']; choice?: string; elapsedMs?: number }) => {
    const cur = runRef.current; if (!cur) return;
    const q = qRef.current.find((x) => x.questionId === cur.questionIds[cur.index]);
    let extraId: string | undefined;
    if (ev.type === 'next' && bossNeedsMore(cur)) extraId = bossExtra(poolRef.current.valid, cur, Math.random) ?? undefined;
    const next = stepRun(cur, { ...ev, correctAnswer: q?.correctAnswer ?? '', extraId } as RunEvent);
    if (next === cur) return;
    runRef.current = next; setRun(next);
    if (ev.type !== 'tick' || next.phase !== cur.phase) {
      if (next.phase === 'done') {
        if (!before.current) { const s0 = app.giaiCuu.get(); before.current = { crystals: crystals(s0, key), badges: s0.progress[key]?.badges ?? [] }; }
        setView('result'); commit(next);
      } else persist(next);
    }
    if (cur.phase === 'asking' && next.phase === 'feedback') playEffect(next.answers[next.answers.length - 1].correct ? correctSound : wrongSound);
  }, [app.giaiCuu, commit, key, persist]);

  const begin = () => {
    if (pool.missing > 0) return;
    const cur = app.giaiCuu.get();
    const picked = pickN(pool.valid, boss ? GC.bossQuestions : GC.questionsPerLevel, Math.random, cur.lastIds[`${key}#${kindKey}`] ?? []);
    if (!picked.length) return;
    const s0 = cur; before.current = { crystals: crystals(s0, key), badges: s0.progress[key]?.badges ?? [], best: levelBest(s0, key, n) };
    const r = startRun(boss ? 'boss' : 'level', boss ? 0 : n, key, picked.map((q) => q.questionId), uid(), new Date().toISOString());
    setCommitted(false); setDropMsg(''); runRef.current = r; setRun(r); persist(r); setView('play'); play(muted, startSound);
  };

  const saved = st.inProgress && st.inProgress.scopeKey === key ? st.inProgress : null;
  const savedHere = saved && saved.kind === (boss ? 'boss' : 'level') && saved.n === (boss ? 0 : n) ? saved : null;
  const ids = new Set(pool.valid.map((q) => q.questionId));
  const restorable = !!savedHere && savedHere.questionIds.every((id) => ids.has(id)) && new Set(savedHere.questionIds).size === savedHere.questionIds.length;
  const resume = () => {
    if (!savedHere || !restorable) return;
    const r = savedHere.phase === 'asking' ? { ...savedHere, paused: true } : savedHere;
    before.current = { crystals: crystals(app.giaiCuu.get(), key), badges: app.giaiCuu.get().progress[key]?.badges ?? [], best: levelBest(app.giaiCuu.get(), key, n) };
    setCommitted(false); runRef.current = r; setRun(r); setView('play');
  };
  const dropSaved = () => { persist(null); setDropMsg('Đã bỏ lượt chơi dở. Lượt đó không được tính kết quả.'); };

  useEffect(() => {
    if (view !== 'play') return;
    let last = performance.now(), since = 0;
    const id = setInterval(() => {
      const now = performance.now(), d = Math.min(now - last, 2000); last = now;
      const cur = runRef.current; if (!cur || cur.phase !== 'asking' || cur.paused) return;
      dispatch({ type: 'tick', elapsedMs: d }); since += d;
      if (since >= 5000) { since = 0; if (runRef.current && runRef.current.phase !== 'done') persist(runRef.current); }
    }, 200);
    const onHide = () => { if (document.hidden) dispatch({ type: 'pause' }); };
    const onLeave = () => { const c = runRef.current; if (c && c.phase !== 'done') persist(c.phase === 'asking' ? { ...c, paused: true } : c); };
    document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', onLeave); window.addEventListener('beforeunload', onLeave);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', onLeave); window.removeEventListener('beforeunload', onLeave); onLeave(); };
  }, [view, dispatch, persist]);

  useMusic('quest', view === 'play' && !!run && run.phase !== 'done', !!run?.paused || leaveAsk); // nhạc nền kỳ ảo, hành động
  const sound = <button type="button" className="small" onClick={() => { saveMuted(!muted); setMuted(!muted); }} aria-pressed={!muted}>{muted ? '🔇 Bật âm thanh' : '🔊 Tắt âm thanh'}</button>;
  const backTo = boss ? '#/giai-cuu/ban-do' : MAP;

  /* ---------- Giới thiệu nhiệm vụ ---------- */
  if (view === 'intro') {
    const other = saved && !savedHere ? saved : null;
    return (
      <Screen title={title} back={backTo}>
        <div className="gc-brief">
          <BackdropSvg zone={zone} className="gc-brief-art" />
          <div className="gc-brief-body">
            <p className="gc-story">{boss ? 'Đại điện của Chúa tể Bóng Đêm! Mỗi câu đúng làm hắn mất 1 máu. Hạ gục hắn để cứu vương quốc!' : zdef.story}</p>
            {boss ? (
              <ul className="gc-facts"><li>Trùm có <b>{GC.bossHp}</b> máu</li><li>Bạn có <b>{GC.hearts}</b> ❤</li><li><b>{GC.secondsPerQuestion}</b> giây mỗi câu</li><li>Mức độ: Vận dụng, Vận dụng cao</li></ul>
            ) : (<>
              <ol className="gc-goals">{CHALLENGES.map((c) => <li key={c}><span aria-hidden="true">{ICON[c]}</span> <b>{CHALLENGE_NAME[c]}:</b> {STORY[c](zone)}</li>)}</ol>
              <ul className="gc-facts"><li><b>{GC.questionsPerLevel}</b> câu hỏi</li><li><b>{GC.secondsPerQuestion}</b> giây mỗi câu</li><li><b>{GC.hearts}</b> ❤, sai mất 1 tim</li><li>Mức độ: {zdef.levelText}</li></ul>
            </>)}
            {!boss && levelBest(st, key, n) && <p className="gc-mini">Thành tích tốt nhất: <Stars n={levelBest(st, key, n)!.bestStars} size={18} />{levelBest(st, key, n)!.completed ? '' : ' (chưa hoàn thành)'}</p>}
            {boss && st.progress[key]?.boss && <p className="gc-mini">Đã đánh trùm {st.progress[key].boss!.plays} lần{st.progress[key].boss!.won ? ', đã chiến thắng' : ''}.</p>}
            {dropMsg && <p className="note" role="status">{dropMsg}</p>}
            {savedHere && (restorable ? (
              <div className="note gc-resume" role="status"><p>Bạn có một lượt chơi dở (câu {savedHere.index + 1}, còn {Math.max(0, savedHere.hearts)} tim{boss ? `, trùm còn ${savedHere.hp} máu` : ''}). Lượt này chưa được tính kết quả.</p>
                <div className="actions"><button type="button" className="gc-cta" onClick={resume}>TIẾP TỤC LƯỢT ĐANG DỞ</button><button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở này?')) dropSaved(); }}>Bỏ lượt này</button></div></div>
            ) : (
              <div className="note bad" role="alert"><p>Không khôi phục được lượt chơi dở: một số câu hỏi của lượt đó đã bị thay đổi, xóa hoặc không còn được duyệt. Lượt này <b>không</b> được tính kết quả.</p>
                <div className="actions"><button type="button" className="small" onClick={dropSaved}>Bỏ lượt hỏng này</button></div></div>
            ))}
            {other && (
              <div className="note" role="status"><p>Bạn đang có một lượt chơi dở ở {other.kind === 'boss' ? 'trận trùm cuối' : `màn ${zoneOfLevel(other.n)}-${levelInZone(other.n)}`}. Hãy tiếp tục hoặc bỏ lượt đó trước.</p>
                <div className="actions"><a className="small" href={other.kind === 'boss' ? '#/giai-cuu/trum' : `#/giai-cuu/man/${other.n}`}>Đến lượt đang dở</a><button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở kia?')) dropSaved(); }}>Bỏ lượt đó</button></div></div>
            )}
            {pool.missing > 0 ? (
              <div className="note bad gc-short" role="alert">
                <p><strong>Chưa thể bắt đầu {boss ? 'trận trùm' : 'màn này'}.</strong> Cần {pool.needed} câu hỏi đã được duyệt ở mức “{boss ? 'Vận dụng, Vận dụng cao' : zdef.levelText}” trong nội dung đã chọn; hiện có {pool.valid.length} câu, cần thêm {pool.missing} câu.</p>
                <p>Thầy/cô vui lòng vào Khu vực giáo viên để nhập hoặc duyệt thêm câu hỏi.</p>
                <p><a className="small" href="#/giao-vien/giai-cuu">Xem chi tiết (giáo viên)</a> <a className="small" href="#/giao-vien/ngan-hang">Ngân hàng câu hỏi</a></p>
              </div>
            ) : <button type="button" className="gc-cta" disabled={!!other || (!!savedHere && restorable)} onClick={begin}>BẮT ĐẦU</button>}
            <p className="gc-mini">{sound}</p>
          </div>
        </div>
      </Screen>
    );
  }

  /* ---------- Kết quả ---------- */
  if (view === 'result' && run) {
    const won = run.outcome === 'won', correct = runCorrect(run), stars = boss ? 0 : starsFor(correct, won);
    const sNow = app.giaiCuu.get(); const newCrystal = committed && !!before.current && crystals(sNow, key) > before.current.crystals;
    const newBadges = committed && before.current ? (sNow.progress[key]?.badges ?? []).filter((b) => !before.current!.badges.includes(b)) : [];
    return <Result {...{ n, boss, zone, title, won, correct, hearts: Math.max(0, run.hearts), stars, best: boss ? undefined : levelBest(sNow, key, n), newCrystal, newBadges, saveErr, muted, pool, onAgain: begin, onRetrySave: () => commit(run), answers: run.answers.length }} />;
  }

  /* ---------- Chơi ---------- */
  if (!run) return null;
  const q = app.questions.find((x) => x.questionId === run.questionIds[run.index]);
  if (!q) return (<Screen title={title} back={backTo}><div className="note bad" role="alert"><p>Không tìm thấy câu hỏi của lượt này (có thể đã bị xóa). Lượt này không được tính kết quả.</p><p><button type="button" className="small" onClick={() => { persist(null); window.location.hash = MAP; }}>Bỏ lượt và về bản đồ</button></p></div></Screen>);
  const kind: Challenge = boss ? 'fight' : CHALLENGES[run.index] ?? 'fight';
  const last = run.answers[run.answers.length - 1]; const feedback = run.phase === 'feedback' && last ? last : null;
  const secs = Math.max(0, Math.ceil(run.remainingMs / 1000)); const frac = Math.max(0, Math.min(1, run.remainingMs / (GC.secondsPerQuestion * 1000)));
  const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
  const total = boss ? GC.bossQuestions : GC.questionsPerLevel;
  const solved = !!feedback && feedback.correct;
  const mode = feedback ? (feedback.correct ? 'win' : 'lose') : 'idle';
  const pick = (id: string) => { play(muted, selectSound); dispatch({ type: 'answer', choice: id }); };
  const lastQ = !boss && run.index + 1 >= GC.questionsPerLevel;
  const finishing = feedback && (run.hearts <= 0 || (boss ? run.hp <= 0 : lastQ));
  return (
    <section className={`gc-play${run.paused ? ' paused' : ''}${secs <= 10 && run.phase === 'asking' ? ' urgent' : ''}`}>
      <div className="gc-top">
        <button type="button" className="small" onClick={() => { dispatch({ type: 'pause' }); setLeaveAsk(true); }}>← Thoát</button>
        <div className="gc-where"><strong>{title}</strong><span>{boss ? `Trận trùm · câu ${run.index + 1}` : `Câu ${run.index + 1}/${total} · ${CHALLENGE_NAME[kind]}`}</span></div>
        <div className={`gc-hearts-wrap${feedback && !feedback.correct ? ' shake' : ''}`}><Hearts n={run.hearts} /></div>
      </div>
      <div className="gc-bar">
        <div className={`gc-timer${secs <= 10 && run.phase === 'asking' ? ' low' : ''}`} role="timer" aria-label={`Còn ${secs} giây`}><i style={{ width: `${frac * 100}%` }} /><b>{secs}s</b></div>
        <button type="button" className="small" disabled={run.phase !== 'asking' || run.paused} onClick={() => dispatch({ type: 'pause' })}>⏸ Tạm dừng</button>
        {sound}
      </div>
      {boss ? (
        <div className="gc-bosshp" role="progressbar" aria-valuemin={0} aria-valuemax={GC.bossHp} aria-valuenow={run.hp} aria-label="Máu của trùm"><span>👑 {BOSS_NAME}</span><span className="gc-segs">{Array.from({ length: GC.bossHp }, (_, i) => <i key={i} className={i < run.hp ? 'on' : ''} />)}</span><b>{run.hp}/{GC.bossHp}</b></div>
      ) : (
        <ol className="gc-steps" aria-label="Tiến trình ba thử thách">{CHALLENGES.map((c, i) => { const a = run.answers[i]; const cls = a ? (a.correct ? 'ok' : 'bad') : i === run.index ? 'now' : ''; return <li key={c} className={cls}><span aria-hidden="true">{ICON[c]}</span> {CHALLENGE_NAME[c]}{a ? (a.correct ? ' ✓' : ' ✗') : ''}</li>; })}</ol>
      )}
      <BattleScene zone={zone} kind={kind} solved={solved} mode={mode} boss={boss} bossDown={boss && run.hp <= 0} />
      <p className="gc-narr" aria-live="polite">{feedback ? (feedback.correct ? (boss ? 'Đòn đánh trúng đích! Trùm mất 1 máu.' : WIN_TEXT[kind]) : (feedback.timedOut ? 'Hết giờ! ' : '') + (boss ? 'Trùm phản công! Bạn mất 1 trái tim.' : LOSE_TEXT[kind])) : boss ? 'Trả lời đúng để tấn công Chúa tể Bóng Đêm!' : STORY[kind](zone)}</p>
      <div className={`gc-qcard${run.paused ? ' blur' : ''}`}>
        <p className="gc-q">{q.question}</p>
        <div className="gc-opts">
          {q.options.map((o) => {
            const chosen = feedback && feedback.choice === o.id, right = feedback && o.id === q.correctAnswer;
            return (
              <button key={o.id} type="button" className={`gc-opt${right ? ' right' : ''}${chosen && !right ? ' wrong' : ''}${feedback && !right && !chosen ? ' dim' : ''}`} disabled={run.phase !== 'asking' || run.paused} onClick={() => pick(o.id)}
                aria-label={`${o.id}. ${o.text}${right ? ' (đáp án đúng)' : ''}${chosen && !right ? ' (bạn đã chọn)' : ''}`}>
                <span className="gc-letter">{o.id}</span><span className="gc-ot">{o.text}</span>{right && <span aria-hidden="true">✓</span>}{chosen && !right && <span aria-hidden="true">✗</span>}
              </button>
            );
          })}
        </div>
      </div>
      {feedback && (
        <div className={`gc-feedback ${feedback.correct ? 'good' : 'bad'}`} role="status">
          <p className="gc-fb-title">{feedback.correct ? '🎉 CHÍNH XÁC!' : feedback.timedOut ? '⏰ Hết giờ rồi! Bạn mất 1 trái tim.' : '💔 Chưa đúng. Bạn mất 1 trái tim.'}</p>
          {!feedback.correct && <p>Đáp án đúng: <b>{q.correctAnswer}. {correctOpt?.text}</b>{feedback.choice && <> (bạn đã chọn {feedback.choice})</>}</p>}
          <p className="gc-expl"><b>Giải thích:</b> {q.explanation}</p>
          <button type="button" className="gc-cta" onClick={() => dispatch({ type: 'next' })}>{finishing ? 'Xem kết quả' : 'Tiếp tục'}</button>
        </div>
      )}
      {saveErr && <p className="note bad" role="alert">{saveErr}</p>}
      {run.paused && !leaveAsk && (
        <Dialog title="Tạm dừng" onClose={() => dispatch({ type: 'resume' })}>
          <p>Đồng hồ đã dừng. Thời gian còn lại của câu này được giữ nguyên.</p>
          <div className="actions"><button type="button" className="gc-cta" onClick={() => dispatch({ type: 'resume' })}>Tiếp tục</button><button type="button" className="small" onClick={() => setLeaveAsk(true)}>Thoát màn chơi</button></div>
        </Dialog>
      )}
      {leaveAsk && (
        <Dialog title="Thoát giữa chừng?" onClose={() => setLeaveAsk(false)}>
          <p>Lượt chơi này <b>chưa được tính</b> vào kết quả, và các câu chưa trả lời cũng không bị tính sai. Phần mềm sẽ lưu lượt đang dở để bạn tiếp tục hoặc bỏ đi sau.</p>
          <div className="actions"><button type="button" className="gc-cta" onClick={() => setLeaveAsk(false)}>Ở lại chơi tiếp</button>
            <button type="button" className="small" onClick={() => { const c = runRef.current; if (c) persist(c.phase === 'asking' ? { ...c, paused: true } : c); window.location.hash = MAP; }}>Thoát về bản đồ</button></div>
        </Dialog>
      )}
    </section>
  );
}

function Result({ n, boss, zone, title, won, correct, hearts, stars, best, newCrystal, newBadges, saveErr, muted, pool, answers, onAgain, onRetrySave }: {
  n: number; boss: boolean; zone: number; title: string; won: boolean; correct: number; hearts: number; stars: number; best: ReturnType<typeof levelBest>; newCrystal: boolean; newBadges: string[];
  saveErr: string; muted: boolean; pool: Pool; answers: number; onAgain: () => void; onRetrySave: () => void;
}) {
  useEffect(() => {
    if (!won || muted) return;
    const a = setTimeout(() => playEffect(finishSound), 50);
    const b = newCrystal || newBadges.length ? setTimeout(() => play(false, unlockSound), 1500) : undefined;
    return () => { clearTimeout(a); if (b) clearTimeout(b); };
  }, [won, muted, newCrystal, newBadges.length]);
  const next = boss ? '#/giai-cuu/chien-thang' : n >= TOTAL_LEVELS ? '#/giai-cuu/trum' : `#/giai-cuu/man/${n + 1}`;
  const nextText = boss ? 'Xem chiến thắng' : n >= TOTAL_LEVELS ? 'Đến trận trùm cuối' : 'TIẾP TỤC';
  return (
    <Screen title={`Kết quả: ${title}`} back={MAP}>
      {won && <Confetti />}
      <div className={`gc-result ${won ? 'pass' : 'fail'}`}>
        <BackdropSvg zone={zone} className="gc-brief-art" />
        <h2>{won ? (boss ? '🏆 Bạn đã đánh bại Chúa tể Bóng Đêm!' : '🏆 Hoàn thành màn!') : (boss ? 'Chúa tể Bóng Đêm đã thắng lần này' : 'Chưa hoàn thành màn')}</h2>
        {!boss && <div className="gc-bigstars"><Stars n={stars} size={46} /></div>}
        <ul className="gc-facts big"><li>Trả lời đúng: <b>{correct}</b>/{answers}</li><li>Trái tim còn lại: <b>{hearts}</b>/{GC.hearts} <Hearts n={hearts} /></li>{!boss && <li>Số sao nhận được: <b>{stars}</b></li>}</ul>
        {!boss && best && <p className="gc-mini">Thành tích tốt nhất: <Stars n={best.bestStars} size={16} /> · {best.bestCorrect} câu đúng · {best.bestHearts} tim</p>}
        {won ? <p>{boss ? 'Ba mảnh pha lê hợp nhất và ánh sáng trở lại vương quốc!' : `Bạn vẫn còn ${hearts} trái tim sau khi trả lời cả ${answers} câu.`}</p>
          : <p>{boss ? 'Đừng nản! Pha lê và thành tích của bạn vẫn còn nguyên. Bạn có thể thách đấu lại ngay: trùm đầy 5 máu, bạn có đủ 3 tim.' : 'Bạn đã hết trái tim. Đừng nản, hãy thử lại màn này, các màn đã qua vẫn giữ nguyên.'}</p>}
        {newCrystal && <p className="gc-unlock"><Crystal on n={Math.min(3, zone)} size={26} /> Bạn nhận được {ZONES[zone - 1].crystal}!</p>}
        {newBadges.map((b) => <p key={b} className="gc-unlock">🏅 Huy hiệu mới: {b}</p>)}
        {saveErr && <div className="note bad" role="alert"><p>{saveErr}</p><p><button type="button" className="small" onClick={onRetrySave}>Thử lưu lại</button></p></div>}
        <div className="actions">
          <button type="button" className="gc-cta alt" onClick={onAgain} disabled={pool.missing > 0}>↻ CHƠI LẠI</button>
          {won && <a className="gc-cta" href={next}>{nextText}</a>}
          <a className="small" href={MAP}>Trở về bản đồ</a>
        </div>
      </div>
    </Screen>
  );
}
export { BOSS_BADGE };
