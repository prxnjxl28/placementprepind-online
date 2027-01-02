// Phase 9.2: local cache + pending-sync queue for question progress and
// bookmarks. Local data is never silently dropped: if the API is
// unreachable, changes stay in localStorage and in the pending queue,
// and the UI shows a retry state. On login the local state is merged
// into the account with union semantics (server wins on conflict), so
// empty local data can never wipe server data.
export type DoneMap = Record<string, boolean>;
export interface PendingOp { kind: "progress" | "bookmark"; stableId: string; correct?: boolean; selectedIndex?: number; bookmarked?: boolean; }
const load = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") ?? d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const loadDone = (): DoneMap => load("pp_done", {});
export const saveDone = (d: DoneMap) => save("pp_done", d);
export const loadMarks = (): string[] => load("pp_bookmarks", []);
export const saveMarks = (m: string[]) => save("pp_bookmarks", m);
export const loadPending = (): PendingOp[] => load("pp_pending_sync", []);
export function queuePending(op: PendingOp) {
  const rest = loadPending().filter(o => !(o.kind === op.kind && o.stableId === op.stableId));
  save("pp_pending_sync", [...rest, op]);
}
export const clearPending = () => save("pp_pending_sync", []);
// Merge server state into local view: union of both, server wins on a
// progress conflict (it is the cross-device source of truth).
export function mergeState(localDone: DoneMap, localMarks: string[], server: any): { done: DoneMap; marks: string[] } {
  const done: DoneMap = { ...localDone };
  for (const p of server?.progress ?? []) done[p.stableId] = !!p.correct;
  const marks = [...new Set([...localMarks, ...(server?.bookmarks ?? [])])];
  return { done, marks };
}
export function syncPayload(done: DoneMap, marks: string[]) {
  return {
    progress: Object.entries(done).map(([stableId, correct]) => ({ stableId, correct })),
    bookmarks: [...new Set(marks)],
  };
}
