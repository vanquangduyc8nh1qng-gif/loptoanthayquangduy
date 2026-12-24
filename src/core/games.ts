/** href: trò chơi có trang riêng. Không có href thì trò chơi mở theo từng bài học (#/choi/<bài>/<id>). */
export interface GameInfo { id: string; icon: string; name: string; text: string; phase: number; href?: string }
export const GAMES: readonly GameInfo[] = [
  { id: 'phep-tinh', icon: '🚀', name: 'Chinh phục phép tính', text: 'Trắc nghiệm bốn lựa chọn, có đồng hồ. Câu hỏi lấy theo bài đang học.', phase: 2 },
  { id: 'dinh-toan', icon: '🏔️', name: 'Chinh phục đỉnh Toán học', text: '5 vùng đất, 15 câu hỏi, nội dung do giáo viên chọn.', phase: 4, href: '#/dinh-toan' },
  { id: 'vuong-quoc', icon: '🏰', name: 'Giải cứu vương quốc', text: '4 vùng đất, 12 màn và trận trùm cuối, nội dung do giáo viên chọn.', phase: 4, href: '#/giai-cuu' },
  { id: 'tham-tu', icon: '🔍', name: 'Thám tử Toán học', text: '10 vụ án, 5 câu hỏi và 5 chứng cứ mỗi vụ, nội dung do giáo viên chọn.', phase: 4, href: '#/tham-tu' },
  // Trang tĩnh riêng trong public/dau-tri, có bộ câu hỏi riêng cho lớp 3-9.
  { id: 'dau-tri', icon: '⚔️', name: 'Đấu Trí', text: 'Vừa chạy đua vừa giải toán, đánh quái và so tài với bot. Có câu hỏi riêng cho từng lớp 3 đến 9.', phase: 5, href: '/dau-tri' },
];
