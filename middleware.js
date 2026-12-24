import { isTeacherSession } from './server/auth.js';
import { KIEM_LAI, bayGio, docPhien } from './server/hs-phien.js';

// Cổng vào: chưa đăng nhập thì không tải được trang, trò chơi hay câu hỏi nào.
// Chỉ bỏ qua trang đăng nhập, khu giáo viên (tự kiểm tra riêng), biểu tượng và ảnh của trò Đấu Trí.
export const config = { matcher: ['/((?!api/teacher$|api/hoc-sinh$|giao-vien$|giao-vien/|dang-nhap$|favicon\\.svg$|dau-tri/anh/[a-zA-Z0-9_-]+\\.webp$).*)'] };

const choQua = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
const chuyen = (url, trang, tiep) => { const u = new URL(trang, url); u.searchParams.set('tiep', tiep); return new Response(null, { status: 302, headers: { Location: u.pathname + u.search, 'Cache-Control': 'private, no-store' } }); };

export default async function middleware(req) {
  const url = new URL(req.url), cookie = req.headers.get('cookie') || '';
  if (await isTeacherSession({ headers: { cookie } })) return choQua();
  const phien = await docPhien(cookie), tuoi = phien ? bayGio() - phien.kt : Infinity;
  const moTrang = (req.method === 'GET' || req.method === 'HEAD') && !url.pathname.startsWith('/api/') && (req.headers.get('sec-fetch-dest') === 'document' || (req.headers.get('accept') || '').includes('text/html'));
  if (moTrang) return !phien ? chuyen(url, '/dang-nhap', url.pathname + url.search) : tuoi > KIEM_LAI ? chuyen(url, '/api/hoc-sinh?action=lam-moi', url.pathname + url.search) : choQua();
  // api/bank và api/de tự hỏi lại kho khi quá 15 phút; tệp khác chỉ tải ngay sau khi mở trang nên cho dư thêm một ít
  if (phien && (tuoi < KIEM_LAI * 2 || ['/api/bank', '/api/de'].includes(url.pathname))) return choQua();
  return new Response(JSON.stringify({ error: 'Hãy đăng nhập bằng tài khoản thầy cô cấp.' }), { status: 401, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}
