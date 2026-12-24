import { useState } from 'react';
import { Screen } from '../../components/ui';
import { STAGES, MAX_STAGE_SCORE, DT, isCompleted, isUnlocked, journeyComplete, stageBest, totals, saveRun } from '../../core/dinhtoan';
import { Confetti } from '../phep-tinh/Confetti';
import { HeroArt, MAP_NODES, MapBackdrop, SceneSvg, Stars, Lock, THEME } from './art';
import { GAME_HOME, MAP, NoScope, useDT } from './shared';
import { loadMuted } from '../phep-tinh/sound';
import { play, unlockSound } from './sfx';
import { useEffect } from 'react';

const statusOf = (done: boolean, open: boolean) => (done ? 'Đã hoàn thành' : open ? 'Đang mở khóa' : 'Chưa mở khóa');

export function Intro() {
  const { scope, info, key, st } = useDT();
  if (!scope) return <NoScope title="Chinh phục đỉnh Toán học" reason="none" />;
  if (!info?.ok) return <NoScope title="Chinh phục đỉnh Toán học" reason="gone" />;
  const t = totals(st, key);
  return (
    <Screen title="CHINH PHỤC ĐỈNH TOÁN HỌC" back="#/tro-choi">
      <div className="dt-intro">
        <HeroArt />
        <div className="dt-intro-body">
          <p className="dt-lead">Vượt qua 5 vùng đất kỳ thú để leo lên Thiên đỉnh vinh quang!</p>
          <p className="dt-scope">📘 {info.text}</p>
          <ul className="dt-facts">
            <li><b>{STAGES.length}</b> vùng đất</li><li><b>{STAGES.length * DT.questionsPerStage}</b> câu hỏi</li>
            <li>Tối đa <b>{STAGES.length * DT.maxStars}</b> ⭐</li><li>Mỗi chặng tối đa <b>{MAX_STAGE_SCORE}</b> điểm</li>
          </ul>
          <p className="dt-mini">Đã hoàn thành {t.completed}/{STAGES.length} chặng · {t.stars}/{STAGES.length * DT.maxStars} ⭐ · {t.score} điểm</p>
          <a className="dt-cta" href={MAP}>BẮT ĐẦU HÀNH TRÌNH</a>
        </div>
      </div>
    </Screen>
  );
}

export function MapView() {
  const { app, scope, info, key, st, pools } = useDT();
  const [msg, setMsg] = useState('');
  if (!scope) return <NoScope title="Bản đồ hành trình" reason="none" />;
  if (!info?.ok) return <NoScope title="Bản đồ hành trình" reason="gone" />;
  const t = totals(st, key);
  const ip = st.inProgress && st.inProgress.scopeKey === key ? st.inProgress : null;
  return (
    <Screen title="Bản đồ hành trình" back={GAME_HOME}>
      <p className="dt-scope">📘 {info.text}</p>
      <p className="dt-mini">Đã hoàn thành {t.completed}/{STAGES.length} chặng · {t.stars}/{STAGES.length * DT.maxStars} ⭐</p>
      {ip && (
        <div className="note dt-resume" role="status">
          <p>Bạn có một lượt chơi dở ở chặng {ip.stage} ({STAGES[ip.stage - 1].name}), đang ở câu {Math.min(ip.index + 1, DT.questionsPerStage)}/{DT.questionsPerStage}. Lượt này chưa được tính kết quả.</p>
          <div className="actions">
            <a className="small" href={`#/dinh-toan/chang/${ip.stage}`}>Tiếp tục lượt đang dở</a>
            <button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở này? Lượt này sẽ không được tính.')) { const r = app.dinhToan.set(saveRun(app.dinhToan.get(), null)); setMsg(r.ok ? 'Đã bỏ lượt chơi dở.' : r.error); } }}>Bỏ lượt này</button>
          </div>
        </div>
      )}
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="dt-map" aria-label="Bản đồ năm vùng đất">
        <svg className="dt-map-bg" viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true"><MapBackdrop /></svg>
        <ol className="dt-nodes">
          {STAGES.map((s, i) => {
            const open = isUnlocked(st, key, s.n), done = isCompleted(st, key, s.n), b = stageBest(st, key, s.n);
            const lack = pools ? pools[i].missing : 0;
            const th = THEME[s.n];
            const inner = (
              <>
                <span className="dt-orb" style={{ borderColor: th.glow }}>
                  <SceneSvg stage={s.n} className="dt-orb-art" />
                  {!open && <span className="dt-lockcover"><Lock /></span>}
                  <span className="dt-num">{s.n}</span>
                </span>
                <span className="dt-tag">
                  <strong>{s.name}</strong>
                  <span>{s.level}</span>
                  <Stars n={b?.bestStars ?? 0} size={18} />
                  <em className={done ? 'done' : open ? 'open' : 'locked'}>{statusOf(done, open)}</em>
                  {open && lack > 0 && <small className="dt-lack">Chưa đủ câu hỏi</small>}
                </span>
              </>
            );
            const pos = { left: `${(MAP_NODES[i].x / 800) * 100}%`, top: `${(MAP_NODES[i].y / 600) * 100}%` };
            return (
              <li key={s.n} className={`dt-node ${open ? (done ? 'done' : 'open') : 'locked'}`} style={pos}>
                {open ? <a href={`#/dinh-toan/chang/${s.n}`} aria-label={`Chặng ${s.n}: ${s.name}, ${s.level}, ${statusOf(done, open)}, ${b?.bestStars ?? 0} sao`}>{inner}</a>
                  : <div role="img" aria-label={`Chặng ${s.n}: ${s.name}, ${s.level}, chưa mở khóa. Hãy hoàn thành chặng ${s.n - 1} trước.`}>{inner}</div>}
              </li>
            );
          })}
        </ol>
      </div>
      {journeyComplete(st, key) && <p><a className="dt-cta small-cta" href="#/dinh-toan/hoan-thanh">🏆 Xem màn hình hoàn thành hành trình</a></p>}
    </Screen>
  );
}

export function Final() {
  const { scope, info, key, st } = useDT();
  const done = !!scope && journeyComplete(st, key);
  const [muted] = useState(loadMuted);
  useEffect(() => { if (done) play(muted, unlockSound); }, [done, muted]);
  if (!scope) return <NoScope title="Hoàn thành hành trình" reason="none" />;
  if (!info?.ok) return <NoScope title="Hoàn thành hành trình" reason="gone" />;
  if (!done) return (<Screen title="Hoàn thành hành trình" back={MAP}><p className="note">Hành trình chưa hoàn thành: cần vượt qua cả 5 chặng.</p><p><a className="small" href={MAP}>Trở về bản đồ</a></p></Screen>);
  const t = totals(st, key);
  return (
    <Screen title="CHÚC MỪNG! BẠN ĐÃ CHINH PHỤC ĐỈNH TOÁN HỌC" back={MAP}>
      <Confetti />
      <div className="dt-final">
        <SceneSvg stage={5} className="dt-final-art" />
        <p className="dt-lead">🏆 Hành trình đã hoàn thành!</p>
        <ul className="dt-facts big">
          <li>Tổng điểm cao nhất mỗi chặng: <b>{t.score}</b> / {STAGES.length * MAX_STAGE_SCORE}</li>
          <li>Tổng số sao cao nhất: <b>{t.stars}</b> / {STAGES.length * DT.maxStars} ⭐</li>
          <li>Số chặng đã hoàn thành: <b>{t.completed}</b> / {STAGES.length}</li>
        </ul>
        <div className="actions">
          <a className="dt-cta" href="#/dinh-toan/chang/1">Chơi lại hành trình</a>
          <a className="small" href={MAP}>Trở về bản đồ</a>
        </div>
      </div>
    </Screen>
  );
}
