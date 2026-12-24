import type { Program, Question } from './types';
import type { Scope } from './dinhtoan';

export interface SharedContent { questions: Question[]; programs: Program[]; scopes: { dt: Scope | null; gc: Scope | null; tt: Scope | null } }
export interface CloudDocument extends SharedContent { schema: 1; revision: number; updatedAt: string }
export interface Change<T> { before: T | null; after: T | null }
export interface ContentPatch {
  questions: { id: string; before: Question | null; after: Question | null }[];
  programs?: Change<Program[]>;
  scopes?: Change<SharedContent['scopes']>;
}
export const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function diffContent(before: SharedContent, after: SharedContent): ContentPatch {
  const a = new Map(before.questions.map((q) => [q.questionId, q]));
  const b = new Map(after.questions.map((q) => [q.questionId, q]));
  const questions = [...new Set([...a.keys(), ...b.keys()])].filter((id) => !equal(a.get(id), b.get(id)))
    .map((id) => ({ id, before: a.get(id) ?? null, after: b.get(id) ?? null }));
  return { questions, ...(!equal(before.programs, after.programs) ? { programs: { before: before.programs, after: after.programs } } : {}),
    ...(!equal(before.scopes, after.scopes) ? { scopes: { before: before.scopes, after: after.scopes } } : {}) };
}
export const hasChanges = (p: ContentPatch) => p.questions.length > 0 || !!p.programs || !!p.scopes;
export function mergeContent(current: SharedContent, patch: ContentPatch): { content: SharedContent; conflicts: string[] } {
  const map = new Map(current.questions.map((q) => [q.questionId, q]));
  const conflicts: string[] = [];
  const seen = new Set<string>();
  for (const change of patch.questions) {
    const value = map.get(change.id) ?? null;
    if (seen.has(change.id)) { conflicts.push(change.id); continue; }
    seen.add(change.id);
    if (!equal(value, change.before) && !equal(value, change.after)) { conflicts.push(change.id); continue; }
    if (change.after) map.set(change.id, change.after); else map.delete(change.id);
  }
  for (const key of ['programs', 'scopes'] as const) {
    const change = patch[key];
    if (change && !equal(current[key], change.before) && !equal(current[key], change.after)) conflicts.push(key);
  }
  return { conflicts, content: { questions: [...map.values()], programs: patch.programs?.after ?? current.programs, scopes: patch.scopes?.after ?? current.scopes } };
}
