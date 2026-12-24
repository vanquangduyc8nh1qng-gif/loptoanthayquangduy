// ĐẤU TRÍ - nối 2 máy chung wifi. Chỉ có khi mở game từ may-chu.js
'use strict';
const MANG = (() => {
  const post = (b, ms = 3000) => fetch('phong', { method: 'POST', body: JSON.stringify(b), signal: globalThis.AbortSignal?.timeout?.(ms) }); // máy chủ không trả lời thì thôi chờ
  const vao = async ten => {
    const id = Math.random().toString(36).slice(2, 12); let ds = [], cho = null, ban = false, con = true, pending = Promise.resolve();
    const ve = await post({ id, ten, x: null }, 8000);
    if (!ve.ok) throw new Error(ve.status === 409 ? 'PHONG_DAY' : 'KHONG_KET_NOI');
    ds = await ve.json();
    const goi = async () => { if (ban || !cho || !con) return; const x = cho; cho = null; ban = true; try { const r = await post({ id, ten, x }); if (r.ok) ds = await r.json(); else ds = []; } catch { ds = []; } ban = false; if (cho) await goi(); };
    const rieng = async (b, loi) => { const r = await post({ id, ten, ...b }, 10000); if (!r.ok) throw new Error(loi); return r.json(); };
    return { luuDe: de => rieng({ de }, 'LUU_DE'), layDe: () => rieng({ lay: 1 }, 'LAY_DE'), peers: () => ds.map(p => ({ peer: p.id, kind: 'viewer', sameTab: false, presence: p.x })), presence: async x => { cho = x; if (!ban && con) pending = goi(); }, leave: async () => { con = false; cho = null; await pending; await fetch('phong', { method: 'POST', keepalive: true, body: JSON.stringify({ id, ten, roi: 1 }) }); } };
  };
  return { async tim() { if (globalThis.DAU_TRI_WEB || !location.protocol.startsWith('http')) return null; try { const r = await fetch('phong', { signal: globalThis.AbortSignal?.timeout?.(8000) }); return r.ok && (await r.text()) === 'dautri' ? { join: vao, onPeers() { } } : null; } catch { return null; } } };
})();
