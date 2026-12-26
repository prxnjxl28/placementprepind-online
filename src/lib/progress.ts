/**
 * Progress history + daily streak in localStorage — retention loop
 * without forcing signup. Call recordAttempt() when a mock finishes.
 */
export interface Attempt {
  track: string;
  score: number; // 0–10
  at: string; // ISO date
}

const KEY = "placementprep:attempts:v1";
const MAX = 200;

export function loadAttempts(): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Attempt[]) : [];
  } catch {
    return [];
  }
}

export function recordAttempt(track: string, score: number): Attempt[] {
  const next = [...loadAttempts(), { track, score, at: new Date().toISOString() }].slice(-MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full/blocked — progress is best-effort */
  }
  return next;
}

/** Consecutive days (ending today or yesterday) with at least one attempt. */
export function currentStreak(attempts: Attempt[], now = new Date()): number {
  const days = new Set(attempts.map((a) => a.at.slice(0, 10)));
  const cursor = new Date(now);
  if (!days.has(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Deterministic daily question index so everyone sees the same one each day. */
export function dailyIndex(poolSize: number, now = new Date()): number {
  const day = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86_400_000);
  return poolSize > 0 ? day % poolSize : 0;
}
