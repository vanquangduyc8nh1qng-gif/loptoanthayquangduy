export type TuThe = 'chao' | 'vui' | 'doc' | 'viet' | 'thay' | 'dongvien' | 'ngu';
export const DAU_LOP: Record<number, string>, CAY: string[], CAU_LOP: string;
export type Mac = Partial<Record<'dau' | 'mat' | 'vai' | 'tay', string>>;
export function dau(the?: TuThe, lop?: number, mac?: Mac): string;
export function canhLop(lop: number, mac?: Mac): string;
export function canhVuon(bac: number, lop: number, mac?: Mac): string;
