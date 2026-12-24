import { useMemo, useSyncExternalStore } from 'react';
import { DT, STAGES, describeScope, scopeKey, stagePool } from '../../core/dinhtoan';
import { useApp } from '../../app/appContext';
import { Screen } from '../../components/ui';

export const GAME_HOME = '#/dinh-toan';
export const MAP = '#/dinh-toan/ban-do';

/** Dữ liệu dùng chung của mọi màn hình trong game: thành tích, phạm vi và số câu hỏi dùng được của từng chặng. */
export function useDT() {
  const app = useApp();
  const st = useSyncExternalStore(app.dinhToan.subscribe, app.dinhToan.get);
  const scope = st.scope;
  const info = useMemo(() => (scope ? describeScope(app.registry, scope) : null), [scope, app.registry]);
  const key = scope ? scopeKey(scope) : '';
  const pools = useMemo(() => (scope && info?.ok ? STAGES.map((s) => stagePool(app.questions, app.registry, scope, s)) : null), [scope, info, app.questions, app.registry]);
  return { app, st, scope, info, key, pools };
}

/** Khi giáo viên chưa đặt (hoặc không còn dùng được) phạm vi nội dung, học sinh chỉ thấy hướng dẫn này, không chơi được. */
export function NoScope({ title, reason }: { title: string; reason: 'none' | 'gone' }) {
  return (
    <Screen title={title} back="#/tro-choi">
      <div className="panel dt-msg" role="status">
        <p><strong>{reason === 'none' ? 'Trò chơi này chưa có nội dung để chơi.' : 'Nội dung giáo viên đã chọn không còn trong chương trình.'}</strong></p>
        <p>{reason === 'none'
          ? 'Thầy/cô cần vào Khu vực giáo viên → “Game Chinh phục đỉnh Toán học” để chọn lớp, bộ sách và bài học cho trò chơi. Phần mềm không tự chọn bài thay thầy/cô.'
          : 'Thầy/cô hãy vào Khu vực giáo viên → “Game Chinh phục đỉnh Toán học” để chọn lại nội dung.'}</p>
        <p><a className="small" href="#/giao-vien/dinh-toan">Mở trang thiết lập của giáo viên</a></p>
      </div>
    </Screen>
  );
}
export { DT };
