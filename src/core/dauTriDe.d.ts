/** Khai báo kiểu cho dauTriDe.js, tệp do scripts/build.mjs chép từ public/dau-tri/bode.js. */
export interface CauDe { type: 'pick' | 'fill'; q: string; a: string; opts: string[]; unit: string; sol: string; kho: number }
export interface BoDe { ten: string; tron: number; giay: number; cau: CauDe[] }
export const DE_MAU: string;
export const DE_MAX: number;
export function docDe(txt: string): { ten: string; cau: CauDe[]; loi: string[]; nhac: string[] };
export function chuanDe(d: unknown): BoDe | null;
