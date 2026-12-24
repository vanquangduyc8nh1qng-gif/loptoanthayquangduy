/** Tải một tệp JSON về máy (dùng cho xuất ngân hàng và sao lưu). */
export function downloadJson(name: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** Tải một tệp chữ về máy, có BOM để Notepad và Word mở đúng tiếng Việt. */
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([`\ufeff${text.replace(/\r?\n/g, '\r\n')}`], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url; a.download = name.replace(/[\\/:*?"<>|]/g, '-'); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
