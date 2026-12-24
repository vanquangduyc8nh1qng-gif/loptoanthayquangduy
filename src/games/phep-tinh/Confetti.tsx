const COLORS = ['#ffc83d', '#1d5fd1', '#1c7c36', '#ff6b6b', '#9b5de5'];

/** Pháo giấy trang trí; thông tin đúng/sai vẫn được viết bằng chữ. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 12) * 0.05}s`, animationDuration: `${1.4 + (i % 5) * 0.2}s` }} />
      ))}
    </div>
  );
}
