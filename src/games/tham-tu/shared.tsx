import { useMemo, useSyncExternalStore } from 'react';
import { CASES } from '../../core/thamtu-cases';
import { describeScope, matchSlots, readiness, runProblem, saveRun, scopeKey, slotPools, startRun, validateCaseSet, caseStatus, type CaseData, type Readiness, type Run } from '../../core/thamtu';
import { useApp, type App } from '../../app/appContext';
import { Screen } from '../../components/ui';

export const HOME = '#/tham-tu';
export const MAP = '#/tham-tu/ban-do';
export const TITLE = 'THÁM TỬ TOÁN HỌC';
export const caseHref = (id: string) => `#/tham-tu/vu-an/${id}`;
export const playHref = (id: string) => `#/tham-tu/dieu-tra/${id}`;
export const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** Bộ dữ liệu vụ án được kiểm tra một lần khi tải: vụ án lỗi bị loại và được báo cáo, vụ án khác vẫn dùng được. */
export const REPORT = validateCaseSet(CASES);

export function useTT() {
  const app = useApp();
  const st = useSyncExternalStore(app.thamTu.subscribe, app.thamTu.get);
  const scope = st.scope;
  const info = useMemo(() => (scope ? describeScope(app.registry, scope) : null), [scope, app.registry]);
  const key = scope ? scopeKey(scope) : '';
  const ready = useMemo(() => {
    if (!scope || !info?.ok) return null;
    const m: Record<string, Readiness> = {}; for (const c of REPORT.valid) m[c.caseId] = readiness(app.questions, app.registry, scope, c); return m;
  }, [scope, info, app.questions, app.registry]);
  const status = (c: CaseData) => caseStatus(st, key, REPORT.valid, c.caseId);
  const saved: Run | null = st.inProgress && (st.inProgress as Run).scopeKey === key ? st.inProgress : null;
  const savedProblem = saved ? runProblem(saved) : null;
  return { app, st, scope, info, key, ready, cases: REPORT.valid, status, saved, savedProblem, foreign: !!st.inProgress && !saved };
}

/** Tạo lượt chơi mới (snapshot độc lập) và lưu ngay. Không bao giờ đè lên lượt dở khác. */
export function startCase(app: App, c: CaseData, key: string): { ok: true; run: Run } | { ok: false; error: string } {
  const st = app.thamTu.get(); const scope = st.scope;
  if (!scope) return { ok: false, error: 'Chưa có nội dung do giáo viên chọn.' };
  if (st.inProgress) return { ok: false, error: 'Đang có một lượt chơi dở. Hãy tiếp tục hoặc bỏ lượt đó trước.' };
  const pools = slotPools(app.questions, app.registry, scope, c);
  const m = matchSlots(pools.map((p) => p.valid), Math.random, st.lastIds[`${key}#${c.caseId}`] ?? []);
  if (m.size !== c.questionSlots.length) return { ok: false, error: `Vụ án này còn thiếu ${c.questionSlots.length - m.size} câu hỏi đã duyệt.` };
  const chosen = m.assigned.map((id) => app.questions.find((q) => q.questionId === id)!);
  const run = startRun(c, chosen, key, uid(), new Date().toISOString());
  const res = app.thamTu.set(saveRun(st, run));
  return res.ok ? { ok: true, run } : { ok: false, error: res.error };
}

export function NoScope({ reason }: { reason: 'none' | 'gone' }) {
  return (
    <Screen title={TITLE} back="#/tro-choi">
      <div className="panel tt-msg" role="status">
        <p><strong>{reason === 'none' ? 'Trò chơi này chưa có nội dung để chơi.' : 'Nội dung giáo viên đã chọn không còn trong chương trình.'}</strong></p>
        <p>{reason === 'none' ? 'Thầy/cô cần vào Khu vực giáo viên → “Game Thám tử Toán học” để chọn lớp, bộ sách và bài học. Phần mềm không tự chọn bài thay thầy/cô.' : 'Thầy/cô hãy vào Khu vực giáo viên → “Game Thám tử Toán học” để chọn lại nội dung.'}</p>
        <p><a className="small" href="#/giao-vien/tham-tu">Mở trang thiết lập của giáo viên</a></p>
      </div>
    </Screen>
  );
}
