import { useState, type JSX } from 'react';
import { Screen } from '../../components/ui';
import { BADGES, PHASE_NAME, caseBest, progressOf, runProblem, saveRun, totals, TT } from '../../core/thamtu';
import { Confetti } from '../phep-tinh/Confetti';
import { loadMuted, saveMuted } from '../phep-tinh/sound';
import { Stars, Lock } from '../dinh-toan/art';
import { CaseScene, CityArt, Clue, Detective } from './art';
import { HOME, MAP, NoScope, REPORT, TITLE, caseHref, playHref, startCase, useTT } from './shared';

function Guard({ children }: { children: (t: ReturnType<typeof useTT>) => JSX.Element }) {
  const t = useTT();
  if (!t.scope) return <NoScope reason="none" />;
  if (!t.info?.ok) return <NoScope reason="gone" />;
  return children(t);
}
export function SoundToggle() {
  const [muted, setM] = useState(loadMuted);
  return <button type="button" className="small" aria-pressed={!muted} onClick={() => { saveMuted(!muted); setM(!muted); }}>{muted ? '🔇 Bật âm thanh' : '🔊 Tắt âm thanh'}</button>;
}

/** Cảnh báo lượt dở hỏng: báo rõ, không tự hoàn thành, cho phép bỏ riêng lượt đó. */
function BadRun({ t }: { t: ReturnType<typeof useTT> }) {
  if (!t.savedProblem) return null;
  return (
    <div className="note bad" role="alert"><p><b>Lượt chơi đang dở bị lỗi dữ liệu:</b> {t.savedProblem}. Lượt này <b>không</b> được tính kết quả và các vụ án khác không bị ảnh hưởng.</p>
      <p><button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi lỗi này?')) t.app.thamTu.set(saveRun(t.app.thamTu.get(), null)); }}>Bỏ lượt lỗi</button></p></div>
  );
}

export function TtIntro() {
  return (
    <Guard>{(t) => {
      const tt = totals(t.st, t.key, t.cases); const ok = t.saved && !t.savedProblem ? t.saved : null;
      return (
        <Screen title={TITLE} back="#/tro-choi">
          <div className="tt-intro">
            <CityArt className="tt-cityart" />
            <div className="tt-intro-body">
              <p className="tt-story">Chào mừng bạn đến <b>Đội Thám tử Toán học</b> của thành phố Tri Thức! Mỗi vụ án có 5 câu hỏi toán. Mỗi câu trả lời giúp bạn có thêm một chứng cứ để tìm ra kết luận.</p>
              <p className="tt-scope">📘 {t.info!.text}</p>
              <p className="tt-mini">{TT.cases} vụ án · Đã phá {tt.completed}/{TT.cases} · {tt.stars}/{tt.maxStars} ⭐ · {tt.badges.length}/{BADGES.length} huy hiệu</p>
              <BadRun t={t} />
              {t.foreign && <p className="note">Có một lượt chơi dở thuộc nội dung khác; hãy đổi lại nội dung hoặc nhờ thầy/cô bỏ lượt đó.</p>}
              <div className="actions">
                <a className="tt-cta" href={MAP}>BẮT ĐẦU</a>
                {ok && <a className="tt-cta alt" href={playHref(ok.caseId)}>TIẾP TỤC LƯỢT ĐANG DỞ</a>}
                <a className="tt-cta ghost" href="#/tham-tu/huy-hieu">🏅 Huy hiệu</a>
              </div>
              <p className="tt-mini"><SoundToggle /></p>
            </div>
          </div>
        </Screen>
      );
    }}</Guard>
  );
}

export function TtMap() {
  return (
    <Guard>{(t) => {
      const tt = totals(t.st, t.key, t.cases); const p = progressOf(t.st, t.key); const ok = t.saved && !t.savedProblem ? t.saved : null;
      return (
        <Screen title="Bản đồ 10 vụ án" back={HOME}>
          <div className="tt-status" aria-label="Tiến độ">
            <span><b>{tt.completed}/{TT.cases}</b> vụ án đã phá</span><span><b>{tt.stars}/{tt.maxStars}</b> ⭐</span>
            <span className="tt-badges-mini">{BADGES.map((b) => <i key={b.id} className={p.badges.includes(b.id) ? 'on' : ''} title={b.name + (p.badges.includes(b.id) ? ' (đã nhận)' : ' (chưa nhận)')} aria-label={b.name + (p.badges.includes(b.id) ? ' đã nhận' : ' chưa nhận')}>🏅</i>)}</span>
            <a className="small" href="#/tham-tu/huy-hieu">Xem huy hiệu</a>
          </div>
          <div className="tt-progress" role="progressbar" aria-valuemin={0} aria-valuemax={TT.cases} aria-valuenow={tt.completed} aria-label="Tiến độ tổng thể"><i style={{ width: `${(tt.completed / TT.cases) * 100}%` }} /></div>
          <BadRun t={t} />
          {ok && <p className="note">Bạn có một lượt chơi dở ở vụ án “{ok.caseData.title}”. <a href={playHref(ok.caseId)}>Tiếp tục</a></p>}
          {(REPORT.problems.length > 0 || REPORT.missingOrders.length > 0) && (
            <div className="note bad" role="alert"><p>Một số vụ án có dữ liệu lỗi nên chưa chơi được:</p>
              <ul>{REPORT.problems.map((x) => <li key={x.caseId}>Vụ án {x.order || '?'} ({x.caseId}): {x.problems.join('; ')}</li>)}{REPORT.missingOrders.map((n) => <li key={n}>Thiếu dữ liệu vụ án số {n}</li>)}</ul></div>
          )}
          <ol className="tt-grid">
            {REPORT.valid.map((c) => {
              const s = t.status(c), b = caseBest(t.st, t.key, c.caseId), r = t.ready?.[c.caseId];
              const label = `Vụ án ${c.order}: ${c.title}. ${s === 'locked' ? 'Chưa mở khóa' : s === 'completed' ? `Đã hoàn thành, ${b?.bestStars ?? 0} sao` : 'Đã mở, chưa hoàn thành'}`;
              const inner = (<>
                <CaseScene artKey={c.artKey} className="tt-thumb" />
                <span className="tt-no">{c.order}</span>
                <strong className="tt-ct">{c.title}</strong>
                <span className="tt-cs">{c.subtitle}</span>
                {s === 'locked' && <span className="tt-lock"><Lock size={26} /> Chưa mở khóa</span>}
                {s !== 'locked' && <span className="tt-state">{s === 'completed' ? <><Stars n={b?.bestStars ?? 0} size={20} /> Đã phá án</> : '🔍 Sẵn sàng điều tra'}</span>}
                {s !== 'locked' && r && !r.ready && <span className="tt-short">Chưa đủ câu hỏi (thiếu {r.missing})</span>}
              </>);
              return <li key={c.caseId}>{s === 'locked' ? <div className="tt-card locked" role="group" aria-label={label}>{inner}</div> : <a className={`tt-card${s === 'completed' ? ' done' : ''}`} href={caseHref(c.caseId)} aria-label={label}>{inner}</a>}</li>;
            })}
          </ol>
          {tt.allDone && <p><a className="tt-cta" href="#/tham-tu/chien-thang">🏆 Xem màn hình Huyền thoại phá án</a></p>}
        </Screen>
      );
    }}</Guard>
  );
}

/** Hồ sơ vụ án: cốt truyện, địa điểm, nhân vật, mục tiêu, kiểm tra đủ điều kiện rồi mới cho bắt đầu. */
export function TtCase({ caseId }: { caseId: string }) {
  return <Guard>{(t) => <CaseBody t={t} caseId={caseId} />}</Guard>;
}
function CaseBody({ t, caseId }: { t: ReturnType<typeof useTT>; caseId: string }) {
  {
    {
      const c = REPORT.valid.find((x) => x.caseId === caseId);
      const [err, setErr] = useState('');
      if (!c) return <Screen title="Hồ sơ vụ án" back={MAP}><p className="note bad" role="alert">Vụ án này không tồn tại hoặc dữ liệu bị lỗi nên chưa mở được.</p></Screen>;
      const s = t.status(c), r = t.ready?.[c.caseId], b = caseBest(t.st, t.key, c.caseId);
      if (s === 'locked') return <Screen title={c.title} back={MAP}><div className="panel tt-msg" role="status"><p><strong>Vụ án này chưa mở khóa.</strong></p><p>Hãy hoàn thành vụ án trước đó (không cần đạt sao) để mở hồ sơ này.</p><a className="small" href={MAP}>Về bản đồ</a></div></Screen>;
      const mine = t.saved && !t.savedProblem && t.saved.caseId === c.caseId ? t.saved : null;
      const other = t.st.inProgress && !mine ? t.st.inProgress : null;
      const go = () => { const res = startCase(t.app, c, t.key); if (res.ok) window.location.hash = playHref(c.caseId); else setErr(res.error); };
      return (
        <Screen title={`Hồ sơ vụ án ${c.order}`} back={MAP}>
          <article className="tt-file">
            <CaseScene artKey={c.artKey} className="tt-banner" />
            <div className="tt-file-body">
              <h2>{c.title}</h2><p className="tt-mini">{c.subtitle} · 📍 {c.location}</p>
              <p className="tt-story">{c.story}</p>
              <h3>Nhân vật</h3>
              <ul className="tt-chars">{c.characters.map((x) => <li key={x.id}><span aria-hidden="true">{x.icon}</span> <b>{x.name}</b> – {x.role}</li>)}</ul>
              <h3>Mục tiêu điều tra</h3><p>{c.objective}</p>
              <h3>Các bước điều tra</h3>
              <ol className="tt-steps">{c.questionSlots.map((q) => <li key={q.slotId}><i>{PHASE_NAME[q.phase]}</i> {q.task}</li>)}<li><i>Kết luận</i> Chọn 1 trong 3 kết luận từ các chứng cứ đã thu thập</li></ol>
              {b?.completed && <p className="tt-mini">Thành tích tốt nhất: <Stars n={b.bestStars} size={18} /> · {b.bestCorrect}/5 câu đúng lần đầu · kết luận lần đầu {b.firstConclusionOk ? 'đúng' : 'chưa đúng'}</p>}
              <BadRun t={t} />
              {other && <div className="note" role="status"><p>Đang có một lượt chơi dở ở vụ án khác. Hãy tiếp tục hoặc bỏ lượt đó trước.</p><p>{!t.savedProblem && t.saved && <a className="small" href={playHref(t.saved.caseId)}>Đến lượt đang dở</a>}</p></div>}
              {mine && <p className="note" role="status">Bạn có một lượt điều tra dở ở vụ án này (đã trả lời {mine.answers.length}/5 câu).</p>}
              {r && !r.ready && (
                <div className="note bad tt-short-box" role="alert"><p><strong>Chưa thể bắt đầu vụ án này.</strong> Cần ghép được {c.questionSlots.length} câu hỏi đã duyệt khác nhau; hiện thiếu {r.missing} câu.</p>
                  <ul>{r.slots.map((x) => <li key={x.slotId}>{x.task} (mức {x.levelText}): {x.valid} câu</li>)}</ul>
                  <p>Thầy/cô vui lòng vào Khu vực giáo viên để nhập hoặc duyệt thêm câu hỏi. <a href="#/giao-vien/tham-tu">Xem chi tiết (giáo viên)</a></p></div>
              )}
              {err && <p className="note bad" role="alert">{err}</p>}
              <div className="actions">
                {mine ? <a className="tt-cta" href={playHref(c.caseId)}>TIẾP TỤC ĐIỀU TRA</a>
                  : <button type="button" className="tt-cta" disabled={!r?.ready || !!other || !!t.savedProblem} onClick={go}>{b?.completed ? 'ĐIỀU TRA LẠI' : 'BẮT ĐẦU ĐIỀU TRA'}</button>}
                <a className="small" href={MAP}>Về bản đồ</a>
              </div>
            </div>
          </article>
        </Screen>
      );
    }
  }
}

export function TtBadges() {
  return (
    <Guard>{(t) => {
      const p = progressOf(t.st, t.key);
      return (
        <Screen title="Bộ sưu tập huy hiệu" back={HOME}>
          <ul className="tt-badges">{BADGES.map((b) => { const has = p.badges.includes(b.id); return <li key={b.id} className={has ? 'on' : ''}><span className="tt-medal" aria-hidden="true">{has ? '🏅' : '🔒'}</span><div><strong>{b.name}</strong><p>{b.how}</p><em>{has ? 'Đã nhận' : 'Chưa nhận'}</em></div></li>; })}</ul>
          <p><a className="small" href={MAP}>Về bản đồ</a></p>
        </Screen>
      );
    }}</Guard>
  );
}

/** Chỉ hiện khi đã HOÀN THÀNH vụ án 10 (không chỉ mở khóa). */
export function TtFinal() {
  return (
    <Guard>{(t) => {
      const tt = totals(t.st, t.key, t.cases); const p = progressOf(t.st, t.key);
      if (!tt.allDone || t.cases.length !== TT.cases) return <Screen title="Huyền thoại phá án" back={MAP}><div className="panel tt-msg" role="status"><p><strong>Bạn chưa phá hết 10 vụ án.</strong></p><p>Hoàn thành cả 10 vụ án để nhận danh hiệu Huyền thoại phá án.</p><a className="small" href={MAP}>Về bản đồ</a></div></Screen>;
      return (
        <Screen title="Huyền thoại phá án" back={MAP}>
          <Confetti />
          <div className="tt-final">
            <CityArt className="tt-cityart" />
            <div className="tt-intro-body">
              <h2>🏆 HUYỀN THOẠI PHÁ ÁN!</h2>
              <p className="tt-story">Bạn đã giải quyết cả 10 vụ án và giữ cho thành phố Tri Thức bình yên. Cảm ơn thám tử!</p>
              <p className="tt-mini">Tổng số sao: <b>{tt.stars}/{tt.maxStars}</b> ⭐ · Huy hiệu: <b>{p.badges.length}/{BADGES.length}</b></p>
              <ul className="tt-sum">{t.cases.map((c) => { const b = caseBest(t.st, t.key, c.caseId); return <li key={c.caseId}><span>{c.order}. {c.title}</span><Stars n={b?.bestStars ?? 0} size={16} /></li>; })}</ul>
              <p className="tt-chips">{BADGES.filter((b) => p.badges.includes(b.id)).map((b) => <span key={b.id}>🏅 {b.name}</span>)}</p>
              <div className="actions"><a className="tt-cta" href={MAP}>Về bản đồ</a><a className="tt-cta ghost" href="#/">Về trang chính</a></div>
            </div>
          </div>
        </Screen>
      );
    }}</Guard>
  );
}
void Clue; void Detective; void runProblem;
