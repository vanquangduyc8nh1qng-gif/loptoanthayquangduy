import { useEffect } from 'react';
import type { Route } from '../app/routes';

// Used in the public build. Teacher components are excluded from that bundle.
export function TeacherPage({ route: _route }: { route: Route }) {
  useEffect(() => { window.location.replace(`/giao-vien${window.location.hash}`); }, []);
  return <p role="status">Đang mở trang đăng nhập giáo viên…</p>;
}
