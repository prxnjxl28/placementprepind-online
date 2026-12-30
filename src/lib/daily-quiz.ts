/**
 * Daily Quiz — one 10-question set per day, identical for every visitor.
 *
 * The set is derived deterministically from the IST calendar date (seeded
 * PRNG over the existing aptitude + MCQ banks), so no backend is needed and
 * friends can compare scores on the same questions. A fresh set unlocks at
 * midnight IST. One scored attempt per day; streak + history live in
 * localStorage on the device (no signup, same as the rest of the site).
 */
import { APTITUDE_BANK } from "@/data/aptitude";
import { MCQ_BANK, MCQ_POOLS } from "@/data/mcq-bank";

export interface DailyQuizItem {
  /** Display bucket, e.g. "Quant", "Logical", "Technical MCQ". */
  source: string;
  topic: string;
  level: string;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
}

export const DAILY_QUIZ_SIZE = 10;
const STORAGE_KEY = "ppi-daily-quiz:v1";
/** Quiz #1 = 27 Dec 2026 IST, the day the feature shipped. */
const EPOCH_UTC = Date.UTC(2026, 11, 27);

/** Today's date in IST as YYYY-MM-DD (the quiz resets at IST midnight). */
export function istDateKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Human label like "Sunday, 27 December 2026" in IST. */
export function istDateLabel(now = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
}

export function quizNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const days = Math.floor((Date.UTC(y, m - 1, d) - EPOCH_UTC) / 86_400_000);
  return Math.max(1, days + 1);
}

/** Seconds until the next IST midnight (when the next quiz unlocks). */
export function secondsToNextQuiz(now = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const elapsed = (get("hour") % 24) * 3600 + get("minute") * 60 + get("second");
  return 86_400 - elapsed;
}

/* ---------------- deterministic selection ---------------- */

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: readonly T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SECTION_LABEL: Record<string, string> = {
  quant: "Quant",
  logical: "Logical",
  verbal: "Verbal",
};

function aptitudePool(): DailyQuizItem[] {
  return APTITUDE_BANK.map((q) => ({
    source: SECTION_LABEL[q.section] ?? "Aptitude",
    topic: q.topic,
    level: q.level,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    explain: q.explain,
  }));
}

function technicalPool(): DailyQuizItem[] {
  const fromPools = Object.values(MCQ_POOLS)
    .flat()
    .map((q) => ({
      source: "Technical MCQ",
      topic: q.topic,
      level: q.level,
      stem: q.stem,
      options: q.options,
      answer: q.answer,
      explain: q.explain,
    }));
  const fromBank = MCQ_BANK.map((q) => ({
    source: "Technical MCQ",
    topic: "CS fundamentals",
    level: "Medium",
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    explain: q.explain,
  }));
  return [...fromPools, ...fromBank];
}

/**
 * The day's set: 5 aptitude (Quant/Logical/Verbal mix) + 5 technical MCQ,
 * interleaved, with option order reshuffled per day so the correct slot
 * moves. Same input date → same output, on every device.
 */
export function dailyQuizItems(dateKey: string): DailyQuizItem[] {
  const rand = mulberry32(hashSeed(`placementprep-daily-${dateKey}`));
  const aptitude = seededShuffle(aptitudePool(), rand).slice(0, DAILY_QUIZ_SIZE / 2);
  const technical = seededShuffle(technicalPool(), rand).slice(0, DAILY_QUIZ_SIZE / 2);

  const mixed: DailyQuizItem[] = [];
  for (let i = 0; i < DAILY_QUIZ_SIZE / 2; i++) {
    mixed.push(aptitude[i], technical[i]);
  }

  return mixed.map((item) => {
    const order = seededShuffle([0, 1, 2, 3] as const, rand);
    return {
      ...item,
      options: order.map((i) => item.options[i]) as DailyQuizItem["options"],
      answer: order.indexOf(item.answer) as DailyQuizItem["answer"],
    };
  });
}

/* ---------------- device-local record / streak ---------------- */

export interface DailyQuizDay {
  date: string; // IST YYYY-MM-DD
  picks: (number | null)[];
  score: number;
  total: number;
  seconds: number;
}

export interface DailyQuizRecord {
  days: DailyQuizDay[]; // oldest → newest, capped
}

const MAX_DAYS = 365;

export function loadDailyQuizRecord(): DailyQuizRecord {
  if (typeof window === "undefined") return { days: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as DailyQuizRecord).days)) {
      return parsed as DailyQuizRecord;
    }
  } catch {
    /* private mode / corrupt value — start fresh */
  }
  return { days: [] };
}

export function saveDailyQuizDay(day: DailyQuizDay): DailyQuizRecord {
  const record = loadDailyQuizRecord();
  const days = [...record.days.filter((d) => d.date !== day.date), day]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_DAYS);
  const next = { days };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked — streak is best-effort */
  }
  return next;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
}

/** Consecutive days played, ending today (or yesterday if today is pending). */
export function dailyQuizStreak(record: DailyQuizRecord, todayKey: string): number {
  const played = new Set(record.days.map((d) => d.date));
  let cursor = played.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  let streak = 0;
  while (played.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function bestDailyQuizStreak(record: DailyQuizRecord): number {
  const dates = [...new Set(record.days.map((d) => d.date))].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const date of dates) {
    run = prev !== null && shiftDateKey(prev, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** Wordle-style share text: score grid without spoiling the questions. */
export function dailyQuizShareText(
  dateKey: string,
  day: DailyQuizDay,
  items: DailyQuizItem[],
  streak: number,
): string {
  const grid = items
    .map((q, i) => (day.picks[i] === q.answer ? "🟩" : "🟥"))
    .join("");
  const lines = [
    `PlacementPrep Daily Quiz #${quizNumber(dateKey)} — ${day.score}/${day.total}`,
    grid,
  ];
  if (streak > 1) lines.push(`🔥 ${streak}-day streak`);
  lines.push("Same 10 questions for everyone today: https://placementprepind.online/daily-quiz/");
  return lines.join("\n");
}
