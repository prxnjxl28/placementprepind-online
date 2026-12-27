"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, BookOpen, Check, ChevronDown, Eye, ListChecks,
  PenLine, Shuffle, Timer, Trophy, X, Zap,
} from "lucide-react";
import { toDifficulty } from "@/components/DifficultySelect";
import { MCQ_BANK, MCQ_POOLS } from "@/data/mcq-bank";

/**
 * CompanyFlow — two-mode company page body.
 * Step 1: pick Prepare (rounds timeline, focus chips, pattern note,
 * topic-wise accordion of the question bank) or Test (random timed set:
 * Interview / MCQ / Code × difficulty × 5/10, one question at a time).
 */

/** Normalized question shape — company bank (with source/basis) and role
 *  bank (Beginner/Intermediate/Advanced levels, no source) both fit. */
export interface FlowQuestion {
  topic: string;
  level: string;
  q: string;
  hint: string;
  source?: string;
  basis?: string;
}

export interface CompanyFlowProps {
  slug: string;
  name: string;
  category: string;
  rounds: string[];
  tip: string;
  focus: string[];
  questions: FlowQuestion[];
  /** "company" (default) or "role" — drives copy + /solve/ link type. */
  entity?: "company" | "role";
}

type View = "home" | "prepare" | "setup" | "run" | "result";
type TestKind = "interview" | "mcq" | "code";
type Difficulty = "All" | "Easy" | "Medium" | "Hard";
type Rating = "got" | "partly" | "missed";

interface McqQ {
  stem: string;
  options: string[];
  answer: number;
  explain: string;
  level?: string;
  topic?: string;
}

type TestItem =
  | { kind: "mcq"; mcq: McqQ }
  | { kind: "interview" | "code"; q: FlowQuestion };

interface AnswerState {
  selected: number | null; // MCQ choice (checked instantly on pick)
  text: string; // interview / code textarea
  hintShown: boolean;
  rating: Rating | null; // self rating for interview / code
}

const emptyAnswer = (): AnswerState => ({ selected: null, text: "", hintShown: false, rating: null });

/** Inline copy of SolveWorkspace.detectSolveMode's logic, mapped to test kinds:
 *  explicit coding/SQL/implement/write-query → code, explicit MCQ → mcq,
 *  everything else (explain/viva/HR/essay) → interview. */
function classify(q: FlowQuestion): TestKind {
  const text = `${q.topic} ${q.q}`.toLowerCase();
  const prompt = q.q.toLowerCase();
  const topic = q.topic.toLowerCase();
  // Writing/viva is spoken/typed, never code — even on coding topics.
  if (/essay|written english|email writing|letter writing|pr[ée]cis|paragraph writing|story writing|write (an? )?(essay|email|letter|paragraph|story)|\bviva\b/.test(text)) return "interview";
  // Explicit coding / SQL prompts.
  if (/^(coding|advanced coding|machine coding|live coding|coderpad|sql|rapid sql)\b/.test(prompt)) return "code";
  if (/^write (sql|a query|the query|a program|code)\b|write (the |a )?query (to|for)|implement (a|an|the)\b|design an? (lru|rate limiter|url shortener|autocomplete)/.test(prompt)) return "code";
  // Explicit MCQ only.
  if (/\bmcq\b|multiple choice|choose the correct|which of the following/.test(text)) return "mcq";
  // Explain/describe/why questions are interview answers, whatever the topic.
  if (/^(explain|describe|what|why|how|when|difference|compare|walk me|tell me|discuss)\b/.test(prompt)) return "interview";
  // DSA-topic imperative problems are coding problems.
  if (
    /\b(dsa|arrays?|strings?|linked list|trees?|graphs?|dp|dynamic programming|sliding window|two pointers|binary search|heap|stack|queue|recursion|greedy|sorting|hashmap|hashset|bit manipulation|matrix|backtracking|intervals?)\b/.test(topic) &&
    /^(find|given|design|detect|reverse|count|print|check|merge|sort|return|compute|implement|write|given an?)\b/.test(prompt)
  ) return "code";
  return "interview";
}

const POOL_KEYS = ["it-services", "product-saas", "fintech", "consulting-banks", "general"] as const;

/** "IT Services" → it-services, "Product & SaaS" → product-saas,
 *  "Fintech & E-commerce" → fintech (prefix), unknown → general. */
function categoryKey(category: string): string {
  const slug = category.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if ((POOL_KEYS as readonly string[]).includes(slug)) return slug;
  const prefix = POOL_KEYS.find((k) => slug.startsWith(k) || k.startsWith(slug));
  return prefix ?? "general";
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function sourceHost(source: string): string {
  try { return new URL(source).hostname.replace(/^www\./, ""); } catch { return "source"; }
}

const KIND_META: { kind: TestKind; label: string; blurb: string; Icon: typeof PenLine }[] = [
  { kind: "interview", label: "Interview", blurb: "Explain / HR / viva prompts — type your answer, rate yourself.", Icon: PenLine },
  { kind: "mcq", label: "MCQ", blurb: "Four options, instant check with explanation and live score.", Icon: ListChecks },
  { kind: "code", label: "Code", blurb: "Coding / SQL problems — open the exam IDE in a new tab to write and run code.", Icon: Zap },
];

export default function CompanyFlow({ slug, name, category, rounds, tip, focus, questions, entity = "company" }: CompanyFlowProps) {
  const [view, setView] = useState<View>("home");
  const [kind, setKind] = useState<TestKind>("interview");
  const [difficulty, setDifficulty] = useState<Difficulty>("All");
  const [count, setCount] = useState<5 | 10>(5);
  const [items, setItems] = useState<TestItem[]>([]);
  const [answers, setAnswers] = useState<AnswerState[]>([]);
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef<number | null>(null);

  // Fresh company → back to step 1.
  useEffect(() => { setView("home"); setItems([]); setAnswers([]); setIdx(0); }, [slug]);

  // Elapsed timer while a test runs.
  useEffect(() => {
    if (view !== "run") return;
    const t = setInterval(() => {
      if (startedAt.current) setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 500);
    return () => clearInterval(t);
  }, [view]);

  const classified = useMemo(
    () => questions.map((q) => ({ q, kind: classify(q) })),
    [questions],
  );

  /** Full eligible pool for the current setup selection (pre-shuffle). */
  const pool = useMemo<TestItem[]>(() => {
    if (kind === "mcq") {
      const fromPool: McqQ[] = MCQ_POOLS[categoryKey(category)] ?? [];
      const seen = new Set<string>();
      const merged: McqQ[] = [];
      const bank: McqQ[] = MCQ_BANK.map((m) => ({ stem: m.stem, options: [...m.options], answer: m.answer, explain: m.explain }));
      for (const m of [...fromPool, ...bank]) {
        if (seen.has(m.stem)) continue;
        seen.add(m.stem);
        // MCQ_BANK items carry no level — they stay eligible at any difficulty.
        if (difficulty !== "All" && m.level && m.level !== difficulty) continue;
        merged.push(m);
      }
      return merged.map((mcq) => ({ kind: "mcq" as const, mcq }));
    }
    return classified
      .filter((c) => c.kind === kind && (difficulty === "All" || toDifficulty(c.q.level) === difficulty))
      .map((c) => ({ kind, q: c.q }));
  }, [kind, difficulty, category, classified]);

  const startTest = () => {
    const picked = shuffle(pool).slice(0, count);
    if (!picked.length) return;
    setItems(picked);
    setAnswers(picked.map(emptyAnswer));
    setIdx(0);
    setElapsed(0);
    startedAt.current = Date.now();
    setView("run");
  };

  const patchAnswer = (patch: Partial<AnswerState>) =>
    setAnswers((prev) => prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)));

  const current = items[idx];
  const currentAnswer = answers[idx] ?? emptyAnswer();
  const mcqScore = items.reduce(
    (n, it, i) => (it.kind === "mcq" && answers[i]?.selected === it.mcq.answer ? n + 1 : n),
    0,
  );
  const canAdvance = current
    ? current.kind === "mcq"
      ? currentAnswer.selected !== null
      : currentAnswer.rating !== null
    : false;

  const next = () => {
    if (idx + 1 < items.length) setIdx(idx + 1);
    else setView("result");
  };

  const backBtn = (to: View, label: string) => (
    <button
      onClick={() => setView(to)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-50"
    >
      <ArrowLeft size={15} /> {label}
    </button>
  );

  /* ---------------- Step 1: choose mode ---------------- */
  if (view === "home") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => setView("prepare")}
          className="rounded-2xl border border-border bg-surface p-6 text-left shadow-soft transition hover:border-brand-700"
        >
          <BookOpen size={28} className="text-brand-300" />
          <h2 className="mt-3 text-xl font-bold text-ink">Prepare</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {entity === "role"
              ? "How this role is tested, focus areas and the full question bank — grouped topic-wise with hints."
              : `${name}'s rounds, focus areas and the full question bank — grouped topic-wise with hints and sources.`}
          </p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-brand-300">
            {rounds.length} rounds · {questions.length} questions
          </p>
        </button>
        <button
          onClick={() => setView("setup")}
          className="rounded-2xl border border-border bg-surface p-6 text-left shadow-soft transition hover:border-brand-700"
        >
          <Zap size={28} className="text-brand-300" />
          <h2 className="mt-3 text-xl font-bold text-ink">Test</h2>
          <p className="mt-1 text-sm text-ink-muted">
            A random timed set — Interview, MCQ or Code. One question at a time, scored at the end.
          </p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-brand-300">
            5 or 10 questions · reshuffle anytime
          </p>
        </button>
      </div>
    );
  }

  /* ---------------- Prepare ---------------- */
  if (view === "prepare") {
    const byTopic = new Map<string, FlowQuestion[]>();
    for (const q of questions) {
      const list = byTopic.get(q.topic) ?? [];
      list.push(q);
      byTopic.set(q.topic, list);
    }
    return (
      <div className="space-y-6">
        {backBtn("home", "Back")}

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-bold text-ink">{entity === "role" ? "How this role is tested" : `How ${name} hires`}</h2>
          <ol className="relative ml-2 mt-4 space-y-4 border-l border-border pl-6">
            {rounds.map((round, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[31px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-sm font-semibold text-ink">{round}</p>
              </li>
            ))}
          </ol>
          {focus.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {focus.map((f) => (
                <span key={f} className="rounded-md bg-brand-50 px-2 py-1 text-xs font-bold text-brand-200">
                  {f}
                </span>
              ))}
            </div>
          )}
          {tip && (
            <p className="mt-5 rounded-xl bg-canvas p-4 text-sm text-ink-muted ring-1 ring-border">
              <span className="font-bold text-ink">Pattern note: </span>{tip}
            </p>
          )}
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">Question bank by topic</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {questions.length} questions across {byTopic.size} topics — open a topic to see its questions and hints{entity === "company" ? " and sources" : ""}.
          </p>
          <div className="mt-4 space-y-3">
            {[...byTopic.entries()].map(([topic, qs]) => (
              <details key={topic} className="group rounded-2xl border border-border bg-surface shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="font-bold text-ink">{topic}</span>
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-subtle">
                    {qs.length} {qs.length === 1 ? "question" : "questions"}
                    <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <div className="space-y-4 border-t border-border p-4">
                  {qs.map((q, i) => (
                    <article key={i}>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
                        <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{q.level}</span>
                        {q.basis && (
                          <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">
                            {q.basis === "official" ? "Official prep" : "Reported pattern"}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-semibold text-ink">{q.q}</h3>
                      <p className="mt-1 text-sm text-ink-muted">Hint: {q.hint}</p>
                      {q.source && (
                        <p className="mt-1 text-xs text-ink-subtle">
                          Source:{" "}
                          <a href={q.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-300 hover:underline">
                            {sourceHost(q.source)}
                          </a>
                        </p>
                      )}
                      <a
                        href={`/solve/?type=${entity}&slug=${slug}&q=${questions.indexOf(q)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800"
                      >
                        Solve in exam IDE ↗
                      </a>
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- Test setup ---------------- */
  if (view === "setup") {
    const seg = (active: boolean) =>
      `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
        active ? "bg-brand-700 text-white" : "border border-border text-ink hover:bg-brand-50"
      }`;
    return (
      <div className="space-y-6">
        {backBtn("home", "Back")}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-bold text-ink">Test yourself — {name}</h2>
          <p className="mt-1 text-sm text-ink-muted">Random set, one question at a time, timer running.</p>

          <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-subtle">Type</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {KIND_META.map(({ kind: k, label, blurb, Icon }) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`rounded-xl p-4 text-left transition ${
                  kind === k
                    ? "bg-brand-700 text-white"
                    : "border border-border bg-canvas text-ink hover:border-brand-700"
                }`}
              >
                <Icon size={20} className={kind === k ? "text-white" : "text-brand-300"} />
                <p className="mt-2 font-bold">{label}</p>
                <p className={`mt-1 text-xs ${kind === k ? "text-brand-200" : "text-ink-muted"}`}>{blurb}</p>
              </button>
            ))}
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-subtle">Difficulty</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["All", "Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
              <button key={d} onClick={() => setDifficulty(d)} className={seg(difficulty === d)}>{d}</button>
            ))}
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-subtle">Questions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {([5, 10] as const).map((n) => (
              <button key={n} onClick={() => setCount(n)} className={seg(count === n)}>{n}</button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={startTest}
              disabled={pool.length === 0}
              className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Start test
            </button>
            <p className="text-sm text-ink-muted">
              {pool.length === 0
                ? "No questions match this combination — try All difficulty."
                : pool.length < count
                  ? `Only ${pool.length} available for this combination — you'll get all of them.`
                  : `${pool.length} in the bank for this combination.`}
            </p>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- Test run ---------------- */
  if (view === "run" && current) {
    const answeredCount = answers.filter((a, i) =>
      items[i].kind === "mcq" ? a.selected !== null : a.rating !== null,
    ).length;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backBtn("setup", "Quit test")}
          <div className="flex items-center gap-3 text-sm font-semibold text-ink-muted">
            {current.kind === "mcq" && <span>Score {mcqScore}/{answeredCount}</span>}
            <span className="inline-flex items-center gap-1.5">
              <Timer size={15} /> {fmtTime(elapsed)}
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold uppercase tracking-wide text-ink-subtle">
            <span>Question {idx + 1} of {items.length}</span>
            <span>{KIND_META.find((k) => k.kind === current.kind)?.label} · {difficulty}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas ring-1 ring-border">
            <div
              className="h-full rounded-full bg-brand-700 transition-all"
              style={{ width: `${((idx + (canAdvance ? 1 : 0)) / items.length) * 100}%` }}
            />
          </div>
        </div>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
          {current.kind === "mcq" ? (
            <>
              <div className="flex flex-wrap gap-2 text-[11px] font-bold uppercase">
                {current.mcq.topic && (
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-200">{current.mcq.topic}</span>
                )}
                {current.mcq.level && (
                  <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{current.mcq.level}</span>
                )}
              </div>
              <h3 className="mt-2 text-lg font-bold text-ink">{current.mcq.stem}</h3>
              <div className="mt-4 grid gap-2">
                {current.mcq.options.map((opt, oi) => {
                  const picked = currentAnswer.selected === oi;
                  const checked = currentAnswer.selected !== null;
                  const isRight = oi === current.mcq.answer;
                  const cls = !checked
                    ? "border-border hover:border-brand-700 hover:bg-brand-50"
                    : isRight
                      ? "border-brand-700 bg-brand-50"
                      : picked
                        ? "border-red-800 bg-red-950/40"
                        : "border-border opacity-60";
                  return (
                    <button
                      key={oi}
                      disabled={checked}
                      onClick={() => patchAnswer({ selected: oi })}
                      className={`flex items-center justify-between gap-3 rounded-xl border bg-canvas px-4 py-3 text-left text-sm font-semibold text-ink transition ${cls}`}
                    >
                      <span><span className="mr-2 text-ink-subtle">{"ABCD"[oi]}.</span>{opt}</span>
                      {checked && isRight && <Check size={17} className="shrink-0 text-brand-300" />}
                      {checked && picked && !isRight && <X size={17} className="shrink-0 text-red-400" />}
                    </button>
                  );
                })}
              </div>
              {currentAnswer.selected !== null && (
                <p className="mt-4 rounded-xl bg-canvas p-4 text-sm text-ink-muted ring-1 ring-border">
                  <span className={`font-bold ${currentAnswer.selected === current.mcq.answer ? "text-brand-300" : "text-red-400"}`}>
                    {currentAnswer.selected === current.mcq.answer ? "Correct. " : "Not quite. "}
                  </span>
                  {current.mcq.explain}
                </p>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 text-[11px] font-bold uppercase">
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-200">{current.q.topic}</span>
                <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{current.q.level}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-ink">{current.q.q}</h3>
              <textarea
                value={currentAnswer.text}
                onChange={(e) => patchAnswer({ text: e.target.value })}
                rows={current.kind === "code" ? 10 : 6}
                placeholder={current.kind === "code" ? "Write your solution here — approach, code/SQL, complexity…" : "Type your answer as you'd say it in the room…"}
                className={`mt-4 w-full rounded-xl border border-border bg-canvas p-4 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-700 focus:outline-none ${
                  current.kind === "code" ? "font-mono" : ""
                }`}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {current.kind === "code" && (
                  <a
                    href={`/solve/?type=${entity}&slug=${slug}&q=${questions.indexOf(current.q)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    Open in exam IDE ↗
                  </a>
                )}
                {!currentAnswer.hintShown ? (
                  <button
                    onClick={() => patchAnswer({ hintShown: true })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-50"
                  >
                    <Eye size={15} /> Reveal hint
                  </button>
                ) : (
                  <p className="rounded-xl bg-canvas px-4 py-2.5 text-sm text-ink-muted ring-1 ring-border">
                    <span className="font-bold text-ink">Hint: </span>{current.q.hint}
                  </p>
                )}
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-subtle">How did you do?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {([
                  ["got", "Got it"],
                  ["partly", "Partly"],
                  ["missed", "Missed"],
                ] as [Rating, string][]).map(([r, label]) => (
                  <button
                    key={r}
                    onClick={() => patchAnswer({ rating: r })}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      currentAnswer.rating === r
                        ? "bg-brand-700 text-white"
                        : "border border-border text-ink hover:bg-brand-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={next}
              disabled={!canAdvance}
              className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {idx + 1 === items.length ? "See result" : "Next question"}
            </button>
          </div>
          {!canAdvance && (
            <p className="mt-2 text-right text-xs text-ink-subtle">
              {current.kind === "mcq" ? "Pick an option to continue." : "Rate yourself to continue."}
            </p>
          )}
        </section>
      </div>
    );
  }

  /* ---------------- Result ---------------- */
  const got = answers.filter((a) => a.rating === "got").length;
  const partly = answers.filter((a) => a.rating === "partly").length;
  const missed = answers.filter((a) => a.rating === "missed").length;
  const isMcq = items[0]?.kind === "mcq";
  const headline = isMcq
    ? `${mcqScore}/${items.length} correct`
    : `${got} got · ${partly} partly · ${missed} missed`;

  /* ---- Result overview: topic-wise strong / weak areas ---- */
  const scoreOf = (i: number): number => {
    const it = items[i];
    const a = answers[i] ?? emptyAnswer();
    if (it.kind === "mcq") return a.selected === it.mcq.answer ? 1 : 0;
    return a.rating === "got" ? 1 : a.rating === "partly" ? 0.5 : 0;
  };
  const topicOf = (i: number): string => {
    const it = items[i];
    return it.kind === "mcq" ? it.mcq.topic ?? "General" : it.q.topic;
  };
  const byTopicResult = new Map<string, { earned: number; total: number }>();
  items.forEach((_, i) => {
    const t = topicOf(i);
    const row = byTopicResult.get(t) ?? { earned: 0, total: 0 };
    row.earned += scoreOf(i);
    row.total += 1;
    byTopicResult.set(t, row);
  });
  const topicRows = [...byTopicResult.entries()]
    .map(([topic, r]) => ({ topic, ...r, pct: Math.round((r.earned / r.total) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.total - a.total);
  const strongAreas = topicRows.filter((r) => r.pct === 100);
  const weakAreas = topicRows.filter((r) => r.pct < 100).sort((a, b) => a.pct - b.pct);
  const totalEarned = items.reduce((n, _, i) => n + scoreOf(i), 0);
  const overallPct = items.length ? Math.round((totalEarned / items.length) * 100) : 0;
  const perQuestionSec = items.length ? Math.round(elapsed / items.length) : 0;
  const verdict =
    overallPct >= 80
      ? "Strong set — this level looks comfortable. Push to a harder difficulty or a 10-question set."
      : overallPct >= 50
        ? "Decent base with clear gaps. Fix the weak areas below, then retake a fresh set."
        : "This set exposed gaps worth fixing first. Revise the weak areas in Prepare, then test again.";
  const nextSteps: string[] = [
    ...weakAreas.slice(0, 3).map(
      (r) => `Revise ${r.topic} in Prepare (${r.earned}/${r.total} here), then run a new random set.`,
    ),
    ...(weakAreas.length === 0
      ? ["No weak area in this set — try Hard difficulty or switch test type to find your ceiling."]
      : []),
    ...(perQuestionSec > 90
      ? [`Pace was ${perQuestionSec}s per question — real OAs rarely allow that. Aim to halve it.`]
      : []),
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-soft">
        <Trophy size={32} className="mx-auto text-brand-300" />
        <h2 className="mt-3 text-2xl font-bold text-ink">{headline}</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {name} · {KIND_META.find((k) => k.kind === items[0]?.kind)?.label} · {difficulty} · {fmtTime(elapsed)}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={startTest}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
          >
            <Shuffle size={15} /> New random set
          </button>
          {backBtn("setup", "Change setup")}
          {backBtn("home", "Back")}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h3 className="font-bold text-ink">Overview</h3>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{overallPct}%</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-subtle">Overall</p>
          </div>
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{fmtTime(elapsed)}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-subtle">Time taken</p>
          </div>
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{perQuestionSec}s</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-subtle">Per question</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-muted">{verdict}</p>
        <p className="mt-2 text-xs text-ink-subtle">
          {isMcq
            ? "Scored instantly against the answer key, with explanations in the review below."
            : "Self-rated against the hint — honest ratings make this overview useful. The spoken-answer scoring rubric lives on the Rubric page."}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-sm font-bold text-brand-300">Strong areas</h4>
            {strongAreas.length ? (
              <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                {strongAreas.map((r) => (
                  <li key={r.topic} className="flex items-center gap-2">
                    <Check size={15} className="shrink-0 text-brand-300" />
                    <span><span className="font-semibold text-ink">{r.topic}</span> — {r.earned}/{r.total}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">None fully correct in this set yet.</p>
            )}
          </div>
          <div>
            <h4 className="text-sm font-bold text-red-400">Areas to work on</h4>
            {weakAreas.length ? (
              <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                {weakAreas.map((r) => (
                  <li key={r.topic} className="flex items-center gap-2">
                    <X size={15} className="shrink-0 text-red-400" />
                    <span><span className="font-semibold text-ink">{r.topic}</span> — {r.earned}/{r.total} ({r.pct}%)</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">Nothing missed — raise the difficulty.</p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {topicRows.map((r) => (
            <div key={r.topic}>
              <div className="flex justify-between text-xs font-semibold text-ink-muted">
                <span>{r.topic}</span>
                <span>{r.earned}/{r.total} · {r.pct}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas ring-1 ring-border">
                <div
                  className={`h-full rounded-full ${r.pct === 100 ? "bg-brand-700" : r.pct >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                  style={{ width: `${r.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <h4 className="mt-5 text-sm font-bold text-ink">Next steps</h4>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
          {nextSteps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <button
          onClick={() => setView("prepare")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-50"
        >
          <BookOpen size={15} /> Open Prepare for {name}
        </button>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h3 className="font-bold text-ink">Review</h3>
        <ol className="mt-3 space-y-3">
          {items.map((it, i) => {
            const a = answers[i] ?? emptyAnswer();
            const ok = it.kind === "mcq" ? a.selected === it.mcq.answer : a.rating === "got";
            const half = it.kind !== "mcq" && a.rating === "partly";
            return (
              <li key={i} className="flex gap-3 text-sm">
                <span className={`mt-0.5 shrink-0 ${ok ? "text-brand-300" : half ? "text-amber-400" : "text-red-400"}`}>
                  {ok ? <Check size={16} /> : half ? <Eye size={16} /> : <X size={16} />}
                </span>
                <span className="text-ink-muted">
                  <span className="font-semibold text-ink">{it.kind === "mcq" ? it.mcq.stem : it.q.q}</span>
                  {it.kind === "mcq" && a.selected !== it.mcq.answer && (
                    <> — correct: <span className="font-semibold text-ink">{it.mcq.options[it.mcq.answer]}</span></>
                  )}
                  {it.kind !== "mcq" && a.rating !== "got" && <> — hint: {it.q.hint}</>}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
