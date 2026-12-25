import type { ReactNode } from 'react';
import { dau, type TuThe } from './hat-dau.js';
import logo from './logo-nho.svg';

/** Hình trang trí: trình đọc màn hình bỏ qua. */
export const Ve = ({ s, c = '' }: { s: string; c?: string }) => <span className={`ve ${c}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: s }} />;
export const Dau = ({ the, lop, c }: { the?: TuThe; lop?: number; c?: string }) => <Ve c={c} s={dau(the, lop)} />;
export const Logo = () => <Ve s={logo} />;
/** Đầu mỗi trang: tên trang bên trái, một hạt đậu bên phải. */
export const DauTrang = ({ ten, the, lop, truoc, children }: { ten: string; the: TuThe; lop?: number; truoc?: ReactNode; children?: ReactNode }) => <header className="dau-trang"><div>{truoc}<h1 tabIndex={-1}>{ten}</h1>{children}</div><Dau the={the} lop={lop} /></header>;
