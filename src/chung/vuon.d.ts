export type Mac = Partial<Record<'dau' | 'mat' | 'vai' | 'tay', string>>;
export interface Vuon { may: string; hat: number; quai: Record<string, number>; khac: { hat: number; quai: Record<string, number> }; do: string[]; mac: Mac; ngay: string; choi: number; hoc: number; bat: string[]; ban: boolean; gui: number; hoi: number }
export interface Thuong { v: Vuon; hat: number; het: boolean }
export const QUAI: [string, string, string][], MON: [string, string, number, keyof Mac][], BAC: [number, string][], HAN_CHOI: number, HAN_NGAY: number;
export function homNay(luc?: number): string;
export function chuanVuon(x: unknown): Vuon;
export function chuanQuai(x: unknown): Record<string, number>;
export function chuanDo(x: unknown): string[];
export function chuanMac(x: unknown, co: string[]): Mac;
export function tongHat(v: Vuon): number;
export function viHat(v: Vuon): number;
export function noHat(v: Vuon): number;
export function giaDo(ds: string[]): number;
export function daHa(v: Vuon, k: string): number;
export function bacCay(n: number): number;
export function haQuai(v: Vuon, x: { quai: string; thu: number; bot?: number; thap?: boolean }, luc?: number): Thuong & { moi: boolean };
export function thangTran(v: Vuon, x?: { thap?: boolean }, luc?: number): Thuong;
export function lamBai(v: Vuon, x: { bat: number | string; dung: number; diem: number; thay?: boolean; thap?: boolean }, luc?: number): Thuong;
export function doiDo(v: Vuon, k: string): Vuon;
export function macDo(v: Vuon, k: string): Vuon;
export function khoaVuon(id: string): string;
export function docVuon(id: string): Vuon;
export function suaVuon(id: string, lam: (v: Vuon) => Vuon): Vuon;
export function thuong<T extends Thuong>(id: string, lam: (v: Vuon) => T): T;
export function dongBo(id: string, ngay?: '' | 'doc' | 'gui'): Promise<boolean>;
