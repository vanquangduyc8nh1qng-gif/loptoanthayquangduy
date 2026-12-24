import { useEffect, useState } from 'react';
import { Screen } from '../../components/ui';
import { BOSS_BADGE, BOSS_NAME, GC, TOTAL_LEVELS, ZONES, badgesEarned, bossUnlocked, bossWon, crystals, levelBest, levelDone, levelUnlocked, saveRun, totals, zoneDone, zoneUnlocked } from '../../core/giaicuu';
import { Confetti } from '../phep-tinh/Confetti';
import { loadMuted } from '../phep-tinh/sound';
import { Stars, Lock } from '../dinh-toan/art';
import { play, unlockSound } from '../dinh-toan/sfx';
import { BackdropSvg, Crystal, KingdomArt, MAP_NODES, MapBackdrop } from './art';
import { HOME, MAP, NoScope, useGC } from './shared';

const TITLE = 'GIẢI CỨU VƯƠNG QUỐC';

export function GcIntro() {
  const { app, scope, info, key, st } = useGC();
  const [muted, setM] = useState(loadMuted);
  if (!scope) return <NoScope title={TITLE} reason="none" />;
  if (!info?.ok) return <NoScope title={TITLE} reason="gone" />;
  const t = totals(st, key); const ip = st.inProgress && st.inProgress.scopeKey === key ? st.inProgress : null;
  void muted; void setM; void app;
  return (
    <Screen title={TITLE} back="#/tro-choi">
      <div className="gc-intro">
        <KingdomArt />
        <div className="gc-intro-body">
          <p className="gc-story">Bóng tối đã cướp viên <b>Pha Lê Toán Học</b> và chia nó thành ba mảnh. Hãy cùng nhà thám hiểm trẻ cứu lấy vương quốc Ánh Sáng!</p>
          <p className="gc-scope">📘 {info.text}</p>
          <p className="gc-mini">{ZONES.length} vùng đất · {TOTAL_LEVELS} màn · 1 trận trùm cuối · Đã hoàn thành {t.completed}/{TOTAL_LEVELS} màn · {t.stars}/{TOTAL_LEVELS * 3} ⭐ · {t.crystals}/3 mảnh pha lê</p>
          <div className="actions">
            <a className="gc-cta" href={MAP}>BẮT ĐẦU HÀNH TRÌNH</a>
            {ip && <a className="gc-cta alt" href={ip.kind === 'boss' ? '#/giai-cuu/trum' : `#/giai-cuu/man/${ip.n}`}>TIẾP TỤC LƯỢT ĐANG DỞ</a>}
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function GcMap() {
  const { app, scope, info, key, st, pools } = useGC();
  const [msg, setMsg] = useState('');
  if (!scope) return <NoScope title="Bản đồ hành trình" reason="none" />;
  if (!info?.ok) return <NoScope title="Bản đồ hành trình" reason="gone" />;
  const t = totals(st, key); const ip = st.inProgress && st.inProgress.scopeKey === key ? st.inProgress : null;
  const bossOpen = bossUnlocked(st, key);
  return (
    <Screen title="Bản đồ hành trình" back={HOME}>
      <p className="gc-scope">📘 {info.text}</p>
      <div className="gc-status">
        <span className="gc-crystals" aria-label={`${t.crystals} trên 3 mảnh pha lê`}>{[1, 2, 3].map((n) => <Crystal key={n} n={n} on={n <= t.crystals} />)}</span>
        <span>{t.completed}/{TOTAL_LEVELS} màn · {t.stars}/{TOTAL_LEVELS * 3} ⭐ · {t.crystals}/3 mảnh pha lê</span>
      </div>
      {ip && (
        <div className="note gc-resume" role="status">
          <p>Bạn có một lượt chơi dở ở {ip.kind === 'boss' ? 'trận trùm cuối' : `màn ${Math.ceil(ip.n / 3)}-${((ip.n - 1) % 3) + 1}`} (câu {ip.index + 1}, còn {Math.max(0, ip.hearts)} tim). Lượt này chưa được tính kết quả.</p>
          <div className="actions">
            <a className="small" href={ip.kind === 'boss' ? '#/giai-cuu/trum' : `#/giai-cuu/man/${ip.n}`}>Tiếp tục lượt đang dở</a>
            <button type="button" className="small" onClick={() => { if (window.confirm('Bỏ lượt chơi dở này? Lượt này sẽ không được tính.')) { const r = app.giaiCuu.set(saveRun(app.giaiCuu.get(), null)); setMsg(r.ok ? 'Đã bỏ lượt chơi dở.' : r.error); } }}>Bỏ lượt này</button>
          </div>
        </div>
      )}
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="gc-map">
        <svg className="gc-map-bg" viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true"><MapBackdrop /></svg>
        <ol className="gc-nodes">
          {ZONES.map((z, i) => {
            const open = zoneUnlocked(st, key, z.n), done = zoneDone(st, key, z.n); const lack = pools ? pools.zones[i].missing : 0;
            const stars = [1, 2, 3].reduce((a, k) => a + (levelBest(st, key, (z.n - 1) * 3 + k)?.bestStars ?? 0), 0);
            return (
              <li key={z.n} className={`gc-node ${open ? (done ? 'done' : 'open') : 'locked'}`} style={{ left: `${(MAP_NODES[i].x / 800) * 100}%`, top: `${(MAP_NODES[i].y / 600) * 100}%` }}>
                <div className="gc-card">
                  <span className="gc-orb"><BackdropSvg zone={z.n} className="gc-orb-art" />{!open && <span className="gc-lockcover"><Lock /></span>}<span className="gc-num">{z.n}</span></span>
                  <span className="gc-tag">
                    <strong>{z.name}</strong><span>{z.levelText}</span>
                    <span className="gc-zstars">{done ? '✔ ' : ''}{stars}/9 ⭐{z.n <= 3 && <> · <Crystal on={done} n={z.n} size={16} /></>}</span>
                    <em className={done ? 'done' : open ? 'open' : 'locked'}>{done ? 'Đã hoàn thành' : open ? 'Đang mở khóa' : 'Chưa mở khóa'}</em>
                    {open && lack > 0 && <small className="gc-lack">Chưa đủ câu hỏi</small>}
                    <span className="gc-chips">{[1, 2, 3].map((k) => { const n = (z.n - 1) * 3 + k; const ok = levelUnlocked(st, key, n), dn = levelDone(st, key, n); const b = levelBest(st, key, n);
                      const label = `Màn ${z.n}-${k}${dn ? ', đã hoàn thành' : ok ? '' : ', chưa mở khóa'}${b?.bestStars ? `, ${b.bestStars} sao` : ''}`;
                      return ok ? <a key={k} className={`gc-chip${dn ? ' done' : ''}`} href={`#/giai-cuu/man/${n}`} aria-label={label}>{z.n}-{k}{dn && <i aria-hidden="true">{'★'.repeat(b?.bestStars ?? 0)}</i>}</a>
                        : <span key={k} className="gc-chip off" role="img" aria-label={label}>🔒</span>; })}</span>
                  </span>
                </div>
              </li>
            );
          })}
          <li className={`gc-node boss ${bossWon(st, key) ? 'done' : bossOpen ? 'open' : 'locked'}`} style={{ left: `${(MAP_NODES[4].x / 800) * 100}%`, top: `${(MAP_NODES[4].y / 600) * 100}%` }}>
            <div className="gc-card">
              <span className="gc-orb"><BackdropSvg zone={4} className="gc-orb-art" />{!bossOpen && <span className="gc-lockcover"><Lock /></span>}<span className="gc-num">👑</span></span>
              <span className="gc-tag">
                <strong>{BOSS_NAME}</strong><span>Trận trùm cuối · 5 câu</span>
                <em className={bossWon(st, key) ? 'done' : bossOpen ? 'open' : 'locked'}>{bossWon(st, key) ? 'Đã đánh bại' : bossOpen ? 'Đang mở khóa' : 'Hoàn thành 12 màn để mở'}</em>
                {bossOpen && pools && pools.boss.missing > 0 && <small className="gc-lack">Chưa đủ câu hỏi</small>}
                {bossOpen ? <a className="gc-chip boss" href="#/giai-cuu/trum">⚔️ Chiến đấu</a> : <span className="gc-chip off" role="img" aria-label="Trận trùm cuối chưa mở khóa">🔒</span>}
              </span>
            </div>
          </li>
        </ol>
      </div>
      {bossWon(st, key) && <p><a className="gc-cta small-cta" href="#/giai-cuu/chien-thang">🏆 Xem màn hình chiến thắng</a></p>}
    </Screen>
  );
}

export function GcFinal() {
  const { scope, info, key, st } = useGC();
  const won = !!scope && bossWon(st, key);
  const [muted] = useState(loadMuted);
  useEffect(() => { if (won) play(muted, unlockSound); }, [won, muted]);
  if (!scope) return <NoScope title="Chiến thắng" reason="none" />;
  if (!info?.ok) return <NoScope title="Chiến thắng" reason="gone" />;
  if (!won) return (<Screen title="Chiến thắng" back={MAP}><p className="note">Chưa đánh bại {BOSS_NAME}. Hãy hoàn thành 12 màn và vào trận trùm cuối.</p><p><a className="small" href={MAP}>Trở về bản đồ</a></p></Screen>);
  const t = totals(st, key); const badges = badgesEarned(st, key);
  return (
    <Screen title="VƯƠNG QUỐC ĐÃ ĐƯỢC CỨU!" back={MAP}>
      <Confetti />
      <div className="gc-final">
        <KingdomArt restored />
        <div className="gc-final-body">
          <p className="gc-story">Ba mảnh Pha Lê hợp nhất, ánh sáng trở lại vương quốc và mọi người dân đều được tự do. Cảm ơn nhà thám hiểm dũng cảm!</p>
          <p className="gc-crystals big">{[1, 2, 3].map((n) => <Crystal key={n} n={n} on size={44} />)}</p>
          <ul className="gc-facts"><li>Màn đã hoàn thành: <b>{t.completed}</b>/{TOTAL_LEVELS}</li><li>Tổng số sao tốt nhất: <b>{t.stars}</b>/{TOTAL_LEVELS * 3} ⭐</li><li>Mảnh pha lê: <b>{t.crystals}</b>/3</li></ul>
          <h2>Huy hiệu đạt được</h2>
          <ul className="gc-badges">{[...ZONES.map((z) => z.badge), BOSS_BADGE].map((b) => <li key={b} className={badges.includes(b) ? 'on' : ''}>{badges.includes(b) ? '🏅' : '▫️'} {b}</li>)}</ul>
          <div className="actions"><a className="gc-cta" href={MAP}>Quay lại bản đồ</a></div>
        </div>
      </div>
    </Screen>
  );
}
export { GC, Stars };
