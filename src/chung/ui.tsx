import type { ReactNode } from 'react';
export function Screen({ title, back, children }: { title: string; back?: string; children: ReactNode }) {
  return <section className="screen">{back && <a className="back" href={back}>← Quay lại</a>}<h1 tabIndex={-1}>{title}</h1>{children}</section>;
}
/** Tải một tệp chữ về máy, có BOM để Notepad và Word mở đúng tiếng Việt. */
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([`\ufeff${text.replace(/\r?\n/g, '\r\n')}`], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url; a.download = name.replace(/[\\/:*?"<>|]/g, '-'); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const LOPS = [3, 4, 5, 6, 7, 8, 9];
