import { useMemo, useSyncExternalStore } from 'react';
import { ZONES, bossPool, describeScope, scopeKey, zonePool } from '../../core/giaicuu';
import { useApp } from '../../app/appContext';
import { Screen } from '../../components/ui';

export const HOME = '#/giai-cuu';
export const MAP = '#/giai-cuu/ban-do';

/** Dữ liệu dùng chung của mọi màn hình: tiến trình, phạm vi nội dung và số câu hỏi dùng được của từng vùng và trùm. */
export function useGC() {
  const app = useApp();
  const st = useSyncExternalStore(app.giaiCuu.subscribe, app.giaiCuu.get);
  const scope = st.scope;
  const info = useMemo(() => (scope ? describeScope(app.registry, scope) : null), [scope, app.registry]);
  const key = scope ? scopeKey(scope) : '';
  const pools = useMemo(() => (scope && info?.ok ? { zones: ZONES.map((z) => zonePool(app.questions, app.registry, scope, z)), boss: bossPool(app.questions, app.registry, scope) } : null), [scope, info, app.questions, app.registry]);
  return { app, st, scope, info, key, pools };
}

/** Chưa có nội dung do giáo viên đặt: học sinh chỉ thấy hướng dẫn, không chơi được. */
export function NoScope({ title, reason }: { title: string; reason: 'none' | 'gone' }) {
  return (
    <Screen title={title} back="#/tro-choi">
      <div className="panel gc-msg" role="status">
        <p><strong>{reason === 'none' ? 'Trò chơi này chưa có nội dung để chơi.' : 'Nội dung giáo viên đã chọn không còn trong chương trình.'}</strong></p>
        <p>{reason === 'none' ? 'Thầy/cô cần vào Khu vực giáo viên → “Game Giải cứu vương quốc” để chọn lớp, bộ sách và bài học. Phần mềm không tự chọn bài thay thầy/cô.' : 'Thầy/cô hãy vào Khu vực giáo viên → “Game Giải cứu vương quốc” để chọn lại nội dung.'}</p>
        <p><a className="small" href="#/giao-vien/giai-cuu">Mở trang thiết lập của giáo viên</a></p>
      </div>
    </Screen>
  );
}
