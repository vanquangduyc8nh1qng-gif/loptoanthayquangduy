import { createContext, useContext } from 'react';
import type { Program, Question } from '../core/types';
import type { BankStore } from '../core/store';
import type { KV } from '../core/kv';
import type { Persistence } from '../core/persist';
import type { DinhToanState } from '../core/dinhtoan';
import type { GiaiCuuState } from '../core/giaicuu';
import type { ThamTuState } from '../core/thamtu';
import type { CurriculumState, HistoryState, SettingsState, Backup } from '../core/appData';

export interface App {
  version: string;
  registry: Program[];
  questions: Question[];
  bank: BankStore;
  curriculum: KV<CurriculumState>;
  history: KV<HistoryState>;
  settings: KV<SettingsState>;
  dinhToan: KV<DinhToanState>;
  giaiCuu: KV<GiaiCuuState>;
  thamTu: KV<ThamTuState>;
  builtinPrograms: Program[];
  builtinQuestions: Question[];
  persistent: boolean;
  /** Khôi phục toàn bộ từ bản sao lưu đã kiểm tra; không để dữ liệu dở dang. */
  restore: (b: Backup) => Promise<{ ok: true } | { ok: false; error: string }>;
  persistence: Persistence;
  /** Dung lượng lưu trữ đang dùng (byte) của từng loại dữ liệu. */
  usage: () => { name: string; bytes: number }[];
}
export const AppCtx = createContext<App>(null as unknown as App);
export const useApp = () => useContext(AppCtx);
