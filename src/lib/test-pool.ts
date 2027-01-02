/**
 * test-pool — shared pool selection for every test setup on the site.
 *
 * Rule: a setup combination must never be a dead end. Exact difficulty
 * questions are always picked first; if there are fewer than requested,
 * the set is topped up from the nearest difficulty (Easy→Medium→Hard,
 * Hard→Medium→Easy) and the UI says so plainly. If a mode has no
 * questions at all in a bank (e.g. Code on a non-coding role), the
 * nearest other mode is used instead, also stated plainly.
 */

export type Difficulty = "All" | "Easy" | "Medium" | "Hard";
export type Level = Exclude<Difficulty, "All">;
export type TestKind = "interview" | "mcq" | "code";

/** Role/track data uses Beginner/Intermediate/Advanced — one language everywhere. */
export const toDifficulty = (level: string): Level =>
  level === "Beginner" || level === "Easy"
    ? "Easy"
    : level === "Advanced" || level === "Hard"
      ? "Hard"
      : "Medium";

/** Nearest-first difficulty order for topping up a short set. */
export const NEAREST: Record<Level, Level[]> = {
  Easy: ["Medium", "Hard"],
  Medium: ["Easy", "Hard"],
  Hard: ["Medium", "Easy"],
};

export interface FlowQuestionLike {
  topic: string;
  q: string;
}

/** Classify a bank question into a test mode: explicit coding/SQL → code,
 *  explicit MCQ → mcq, everything else (explain/viva/HR/essay) → interview. */
export function classifyQuestion(q: FlowQuestionLike): TestKind {
  const text = `${q.topic} ${q.q}`.toLowerCase();
  const prompt = q.q.toLowerCase();
  const topic = q.topic.toLowerCase();
  if (/essay|written english|email writing|letter writing|pr[ée]cis|paragraph writing|story writing|write (an? )?(essay|email|letter|paragraph|story)|\bviva\b/.test(text)) return "interview";
  if (/^(coding|advanced coding|machine coding|live coding|coderpad|sql|rapid sql)\b/.test(prompt)) return "code";
  if (/^write (sql|a query|the query|a program|code)\b|write (the |a )?query (to|for)|implement (a|an|the)\b|design an? (lru|rate limiter|url shortener|autocomplete)/.test(prompt)) return "code";
  if (/\bmcq\b|multiple choice|choose the correct|which of the following/.test(text)) return "mcq";
  if (/^(explain|describe|what|why|how|when|difference|compare|walk me|tell me|discuss)\b/.test(prompt)) return "interview";
  if (
    /\b(dsa|arrays?|strings?|linked list|trees?|graphs?|dp|dynamic programming|sliding window|two pointers|binary search|heap|stack|queue|recursion|greedy|sorting|hashmap|hashset|bit manipulation|matrix|backtracking|intervals?)\b/.test(topic) &&
    /^(find|given|design|detect|reverse|count|print|check|merge|sort|return|compute|implement|write|given an?)\b/.test(prompt)
  ) return "code";
  return "interview";
}

export interface PoolCandidate<T> {
  item: T;
  /** Difficulty of this item; null = unlevelled, eligible at any difficulty. */
  difficulty: Level | null;
}

export interface PoolSelection<T> {
  /** Items at the exact requested difficulty (all items when "All"). */
  exact: T[];
  /** Nearest-difficulty items, nearest first, used only to top up. */
  topUp: T[];
  /** Same items grouped by difficulty tier, nearest tier first. */
  topUpTiers: T[][];
  /** exact.length + topUp.length */
  available: number;
  /** Plain-English explanation when the set is not purely exact, else null. */
  note: string | null;
}

/**
 * Select a pool for one difficulty + count. Never returns empty unless
 * `candidates` itself is empty.
 */
export function selectByDifficulty<T>(
  candidates: PoolCandidate<T>[],
  difficulty: Difficulty,
  count: number,
  label: string,
): PoolSelection<T> {
  if (difficulty === "All") {
    const all = candidates.map((c) => c.item);
    return {
      exact: all,
      topUp: [],
      topUpTiers: [],
      available: all.length,
      note: all.length > 0 && all.length < count
        ? `Only ${all.length} ${label} available — you'll get all of them.`
        : null,
    };
  }
  const exact = candidates
    .filter((c) => c.difficulty === null || c.difficulty === difficulty)
    .map((c) => c.item);
  const topUp: T[] = [];
  const topUpTiers: T[][] = [];
  const usedLevels: Level[] = [];
  for (const level of NEAREST[difficulty]) {
    const tier = candidates.filter((c) => c.difficulty === level).map((c) => c.item);
    if (tier.length) {
      usedLevels.push(level);
      topUpTiers.push(tier);
    }
    topUp.push(...tier);
  }
  const available = exact.length + topUp.length;
  let note: string | null = null;
  if (exact.length === 0 && topUp.length > 0) {
    note = `No ${difficulty} ${label} in this bank yet — nearest level (${usedLevels[0]}) will be used instead.`;
  } else if (exact.length < count && topUp.length > 0) {
    note = available < count
      ? `Only ${exact.length} ${difficulty} ${label} here — topped up with nearest level, ${available} in total.`
      : `Only ${exact.length} ${difficulty} ${label} here — topped up with nearest level to reach ${count}.`;
  } else if (exact.length < count) {
    note = `Only ${exact.length} ${difficulty} ${label} available — you'll get all of them.`;
  }
  return { exact, topUp, topUpTiers, available, note };
}

/** Pick `count` items: exact tier first (shuffled), then nearest tiers. */
export function pickFromSelection<T>(
  selection: PoolSelection<T>,
  count: number,
  shuffle: <U>(arr: U[]) => U[],
): T[] {
  const picked = shuffle(selection.exact).slice(0, count);
  for (const tier of selection.topUpTiers) {
    if (picked.length >= count) break;
    picked.push(...shuffle(tier).slice(0, count - picked.length));
  }
  return shuffle(picked);
}

export interface KindCandidate<T> extends PoolCandidate<T> {
  kind: TestKind;
}

export interface KindSelection<T> extends PoolSelection<T> {
  /** Set when the requested mode had zero questions and another mode is used. */
  fallbackKind: TestKind | null;
}

const KIND_LABEL: Record<TestKind, string> = {
  interview: "Interview",
  mcq: "MCQ",
  code: "Code",
};

/**
 * Select a pool for one mode × difficulty × count. If the mode has zero
 * questions in this bank, falls back to the nearest other mode present
 * (Code→Interview first) instead of dead-ending.
 */
export function selectByKindAndDifficulty<T>(
  candidates: KindCandidate<T>[],
  kind: TestKind,
  difficulty: Difficulty,
  count: number,
): KindSelection<T> {
  let pool = candidates.filter((c) => c.kind === kind);
  let fallbackKind: TestKind | null = null;
  if (pool.length === 0 && candidates.length > 0) {
    const preference: TestKind[] =
      kind === "code" ? ["interview", "mcq"] : kind === "interview" ? ["code", "mcq"] : ["interview", "code"];
    for (const alt of preference) {
      const altPool = candidates.filter((c) => c.kind === alt);
      if (altPool.length) {
        pool = altPool;
        fallbackKind = alt;
        break;
      }
    }
  }
  const effectiveKind = fallbackKind ?? kind;
  const selection = selectByDifficulty(pool, difficulty, count, `${KIND_LABEL[effectiveKind]} questions`);
  const notes: string[] = [];
  if (fallbackKind) {
    notes.push(
      `No ${KIND_LABEL[kind]} questions in this bank yet — you'll get ${KIND_LABEL[fallbackKind]} prompts instead, so the test still runs.`,
    );
  }
  if (selection.note) notes.push(selection.note);
  return { ...selection, fallbackKind, note: notes.length ? notes.join(" ") : null };
}
