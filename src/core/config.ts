/**
 * Thiết lập trò chơi tập trung một chỗ. Muốn đổi số câu, thời gian, điểm hay cơ cấu đề, sửa tại đây.
 * Không chứa dữ liệu chương trình học hay câu hỏi.
 */
export const GAME_CONFIG = {
  secondsPerQuestion: 60,
  questionCounts: [5, 10, 20] as const,
  defaultCount: 10,
  /** Số câu mỗi nhóm [cơ bản, trung bình, khó] theo tổng số câu. */
  quota: { 5: [3, 1, 1], 10: [5, 3, 2], 20: [10, 6, 4] } as Record<number, readonly [number, number, number]>,
  groups: [
    { id: 'basic', label: 'Cơ bản', levels: ['Nhận biết', 'Cơ bản'] },
    { id: 'medium', label: 'Trung bình', levels: ['Thông hiểu', 'Vận dụng'] },
    { id: 'hard', label: 'Khó', levels: ['Vận dụng cao'] },
  ] as const,
  scoring: { basePoints: 100, maxTimeBonus: 50 },
};
