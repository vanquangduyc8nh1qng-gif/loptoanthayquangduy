import { isTeacherSession } from './server/auth.js';
import { KIEM_LAI, bayGio, docPhien } from './server/hs-phien.js';

// Cổng vào: chưa đăng nhập tài khoản và nhập mã vào lớp thì không tải được trang, trò chơi hay câu hỏi nào.
// Chỉ bỏ qua các trang đăng nhập, đăng kí, quên mật khẩu, nhập mã, khu giáo viên (tự kiểm tra riêng), biểu tượng, ảnh chia sẻ liên kết và ảnh của trò Đấu Trí.
export const config = { matcher: ['/((?!api/teacher$|api/hoc-sinh$|giao-vien$|giao-vien/|dang-nhap$|dang-ky$|quen-mat-khau$|nhap-ma$|favicon\\.svg$|bieu-tuong\\.png$|chia-se\\.png$|dau-tri/anh/[a-zA-Z0-9_-]+\\.webp$).*)'] };

const choQua = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
const chuyen = (url, trang, tiep) => { const u = new URL(trang, url); u.searchParams.set('tiep', tiep); return new Response(null, { status: 302, headers: { Location: u.pathname + u.search, 'Cache-Control': 'private, no-store' } }); };

export default async function middleware(req) {
  const url = new URL(req.url), cookie = req.headers.get('cookie') || '';
  if (await isTeacherSession({ headers: { cookie } })) return choQua();
  const phien = await docPhien(cookie), tuoi = phien ? bayGio() - phien.kt : Infinity;
  // máy đọc liên kết của Zalo, Facebook không nói mình cần trang HTML: chưa đăng nhập mà hỏi một địa chỉ trang thì cũng đưa sang trang đăng nhập để có tên và ảnh xem trước
  const mayDocLink = !phien && !req.headers.get('sec-fetch-dest') && !/\.[^/]*$/.test(url.pathname);
  const moTrang = (req.method === 'GET' || req.method === 'HEAD') && !url.pathname.startsWith('/api/') && (mayDocLink || req.headers.get('sec-fetch-dest') === 'document' || (req.headers.get('accept') || '').includes('text/html'));
  if (moTrang) return !phien ? chuyen(url, '/dang-nhap', url.pathname + url.search) : tuoi > KIEM_LAI ? chuyen(url, '/api/hoc-sinh?action=lam-moi', url.pathname + url.search) : phien.ma ? choQua() : chuyen(url, '/nhap-ma', url.pathname + url.search);
  // api/nop, api/de và api/vuon tự hỏi lại kho khi quá hạn kiểm lại; tệp khác chỉ tải ngay sau khi mở trang nên cho dư thêm một ít
  if (phien?.ma && (tuoi < KIEM_LAI * 2 || ['/api/nop', '/api/de', '/api/vuon'].includes(url.pathname))) return choQua();
  return new Response(JSON.stringify({ error: 'Hãy đăng nhập và nhập mã vào lớp thầy cô cấp.' }), { status: 401, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}
