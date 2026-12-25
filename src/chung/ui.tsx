import type { FormEvent } from 'react';
import type { ReactNode } from 'react';
import { DauTrang } from './dau';
export function Screen({ title, back, children }: { title: string; back?: string; children: ReactNode }) {
  return <section className="screen"><DauTrang ten={title} the="thay" truoc={back && <a className="back" href={back}>← Quay lại</a>} />{children}</section>;
}
/** Tải một tệp chữ về máy, có BOM để Notepad và Word mở đúng tiếng Việt. */
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([`\ufeff${text.replace(/\r?\n/g, '\r\n')}`], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url; a.download = name.replace(/[\\/:*?"<>|]/g, '-'); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const LOPS = [3, 4, 5, 6, 7, 8, 9];

/** Đề giáo viên đang soạn, trong đó có đáp án. */
export const NHAP = 'lop-toan:nhap-de-dau-tri';
/** Gắn vào nút đăng xuất của giáo viên: xóa luôn đề đang soạn trên máy này, vì máy có thể là máy của học sinh. */
export const raVe = (e: FormEvent) => {
  let co = false; try { co = !!(JSON.parse(localStorage.getItem(NHAP) ?? 'null') as { txt?: string } | null)?.txt?.trim(); } catch { /* không đọc được thì cứ xóa */ }
  if (co && !confirm('Đăng xuất sẽ xóa đề đang soạn trong máy này để không lộ đáp án. Đề đã đăng vẫn còn. Đăng xuất?')) return e.preventDefault();
  try { localStorage.removeItem(NHAP); } catch { /* máy chặn bộ nhớ thì cũng không có gì để xóa */ }
};
