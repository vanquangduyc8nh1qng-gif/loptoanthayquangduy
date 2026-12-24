/** Khai báo kiểu cho mayRaDe.js: máy ra đề của Đấu Trí, do scripts/build.mjs chép từ public/dau-tri/{kho-them,kho-hk,cauhoi}.js. */
export interface CauMay { type: 'pick' | 'fill'; q: string; a: string; opts?: string[]; unit: string; sol: string; lop: number; t: number; k: number; j: number }
export const CHU_DE: Record<number, string[]>;
export const CHUONG: Record<number, [string[], string[]]>;
export const HK: Record<number, string[]>;
export function MAU(lop: number, t: number, k: number): unknown[];
export function hocKy(lop: number, t: number, k: number, j: number): 1 | 2;
export function raCau(lop: number, t: number, k: number, chiChon?: boolean, j?: number): CauMay;
export function taoDe(seed?: string, hk?: 0 | 1 | 2): (lop: number, k: number, chiChon?: boolean) => CauMay;
