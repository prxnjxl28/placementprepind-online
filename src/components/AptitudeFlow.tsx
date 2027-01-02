"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, BookOpen, Brain, Calculator, Check, Languages,
  LayoutGrid, Shuffle, Timer, Trophy, X, Zap,
} from "lucide-react";
import {
  APTITUDE_BANK, APTITUDE_SECTIONS,
  type AptitudeItem, type AptitudeLevel, type AptitudeSection,
} from "@/data/aptitude";
import { pickFromSelection, selectByDifficulty } from "@/lib/test-pool";

/**
 * AptitudeFlow — Quant / Logical / Verbal test runner.
 * Setup: section (or Mixed OA) × difficulty × 5/10/20 × mode.
 * Practice mode checks instantly with explanations; OA mode hides answers
 * behind a 60s-per-question countdown with a question palette, auto-submits
 * at zero — the sectional-timer feel of a real campus test.
 * Result: score, overview, strong/weak topics, full review.
 */

type View = "setup" | "run" | "result";
type SectionChoice = AptitudeSection | "mixed";
type Difficulty = "All" | AptitudeLevel;
type Mode = "practice" | "oa";

const SECTION_ICONS: Record<SectionChoice, typeof Calculator> = {
  mixed: LayoutGrid,
  quant: Calculator,
  logical: Brain,
  verbal: Languages,
};

const SECTION_LABEL: Record<AptitudeSection, string> = {
  quant: "Quant",
  logical: "Logical",
  verbal: "Verbal",
};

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

export default function AptitudeFlow() {
  const [view, setView] = useState<View>("setup");
  const [section, setSection] = useState<SectionChoice>("mixed");
  const [difficulty, setDifficulty] = useState<Difficulty>("All");
  const [count, setCount] = useState<5 | 10 | 20>(10);
  const [mode, setMode] = useState<Mode>("practice");
  const [items, setItems] = useState<AptitudeItem[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    try {
      setAttempts(Number(localStorage.getItem("ppi-aptitude-attempts") ?? 0) || 0);
    } catch { /* private mode */ }
  }, []);

  const sectionItems = useMemo(
    () => APTITUDE_BANK.filter((q) => section === "mixed" || q.section === section),
    [section],
  );
  /** Exact difficulty first, nearest-level top-up — never a dead end. */
  const selection = useMemo(
    () =>
      selectByDifficulty(
        sectionItems.map((q) => ({ item: q, difficulty: q.level })),
        difficulty,
        count,
        section === "mixed" ? "aptitude questions" : `${SECTION_LABEL[section]} questions`,
      ),
    [sectionItems, difficulty, count, section],
  );
  const difficultyCounts = useMemo<Record<Difficulty, number>>(() => {
    const n = (d: Difficulty) => sectionItems.filter((q) => d === "All" || q.level === d).length;
    return { All: n("All"), Easy: n("Easy"), Medium: n("Medium"), Hard: n("Hard") };
  }, [sectionItems]);

  const totalSec = items.length * 60; // OA budget: 60s per question
  const remaining = Math.max(0, totalSec - elapsed);

  const finish = () => {
    setView("result");
    try {
      const next = attempts + 1;
      localStorage.setItem("ppi-aptitude-attempts", String(next));
      setAttempts(next);
    } catch { /* private mode */ }
  };

  // Timer while running; OA auto-submits at zero.
  useEffect(() => {
    if (view !== "run") return;
    const t = setInterval(() => {
      if (!startedAt.current) return;
      const e = Math.floor((Date.now() - startedAt.current) / 1000);
      setElapsed(e);
      if (mode === "oa" && e >= totalSec) finish();
    }, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, mode, totalSec]);

  const startTest = () => {
    // Mixed OA pulls evenly from the three sections, then shuffles.
    // Exact difficulty first in every section; nearest level tops up.
    let picked: AptitudeItem[];
    if (section === "mixed") {
      const per = Math.ceil(count / 3);
      picked = shuffle(
        (["quant", "logical", "verbal"] as AptitudeSection[]).flatMap((sec) =>
          pickFromSelection(
            selectByDifficulty(
              APTITUDE_BANK.filter((q) => q.section === sec).map((q) => ({ item: q, difficulty: q.level })),
              difficulty,
              per,
              "aptitude questions",
            ),
            per,
            shuffle,
          ),
        ),
      ).slice(0, count);
      if (picked.length < count) {
        const rest = pickFromSelection(selection, count, shuffle).filter((q) => !picked.includes(q));
        picked = [...picked, ...rest].slice(0, count);
      }
    } else {
      picked = pickFromSelection(selection, count, shuffle);
    }
    if (!picked.length) return;
    setItems(picked);
    setAnswers(picked.map(() => null));
    setIdx(0);
    setElapsed(0);
    startedAt.current = Date.now();
    setView("run");
  };

  const current = items[idx];
  const selected = answers[idx] ?? null;
  const answeredCount = answers.filter((a) => a !== null).length;
  const score = items.reduce((n, q, i) => (answers[i] === q.answer ? n + 1 : n), 0);

  const pick = (oi: number) => {
    if (mode === "practice" && selected !== null) return; // locked after check
    setAnswers((prev) => prev.map((a, i) => (i === idx ? oi : a)));
  };

  const seg = (active: boolean) =>
    `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
      active ? "bg-brand-700 text-white" : "border border-border text-ink hover:bg-brand-50"
    }`;

  const backBtn = (to: View, label: string) => (
    <button
      onClick={() => setView(to)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-50"
    >
      <ArrowLeft size={15} /> {label}
    </button>
  );

  /* ---------------- Setup ---------------- */
  if (view === "setup") {
    const choices: { key: SectionChoice; label: string; blurb: string }[] = [
      { key: "mixed", label: "Mixed OA", blurb: "Quant + Logical + Verbal together, like the real sectional test." },
      ...APTITUDE_SECTIONS.map((s) => ({ key: s.key as SectionChoice, label: s.label, blurb: s.blurb })),
    ];
    return (
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="text-lg font-bold text-ink">Test yourself — Aptitude</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Random set from {APTITUDE_BANK.length} original questions. Practice mode explains instantly;
          OA mode runs a 60-second-per-question countdown with answers hidden till the end.
          {attempts > 0 && <> You have finished {attempts} aptitude {attempts === 1 ? "test" : "tests"} on this device.</>}
        </p>

        <p className="mt-5 text-xs font-bold text-ink-subtle">Section</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {choices.map(({ key, label, blurb }) => {
            const Icon = SECTION_ICONS[key];
            const active = section === key;
            const n = key === "mixed" ? APTITUDE_BANK.length : APTITUDE_BANK.filter((q) => q.section === key).length;
            return (
              <button
                key={key}
                onClick={() => setSection(key)}
                className={`rounded-xl p-4 text-left transition ${
                  active ? "bg-brand-700 text-white" : "border border-border bg-canvas text-ink hover:border-brand-700"
                }`}
              >
                <Icon size={20} className={active ? "text-white" : "text-brand-300"} />
                <p className="mt-2 font-bold">{label} <span className={`text-xs font-semibold ${active ? "text-brand-200" : "text-ink-subtle"}`}>· {n} questions</span></p>
                <p className={`mt-1 text-xs ${active ? "text-brand-200" : "text-ink-muted"}`}>{blurb}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-bold text-ink-subtle">Mode</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setMode("practice")} className={seg(mode === "practice")}>Practice</button>
              <button onClick={() => setMode("oa")} className={seg(mode === "oa")}>OA timed</button>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-ink-subtle">Difficulty</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["All", "Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
                <button key={d} onClick={() => setDifficulty(d)} className={seg(difficulty === d)}>
                  {d} <span className="opacity-70">· {difficultyCounts[d]}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-ink-subtle">Questions</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {([5, 10, 20] as const).map((n) => (
                <button key={n} onClick={() => setCount(n)} className={seg(count === n)}>{n}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={startTest}
            disabled={selection.available === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Zap size={15} /> Start test
          </button>
          <p className="text-sm text-ink-muted">
            {selection.available === 0
              ? "This section is empty — pick another section."
              : selection.note ??
                `${selection.exact.length} in the bank for this combination${mode === "oa" ? ` · ${count} minutes on the clock` : ""}.`}
          </p>
        </div>
      </section>
    );
  }

  /* ---------------- Run ---------------- */
  if (view === "run" && current) {
    const checked = mode === "practice" && selected !== null;
    const lowTime = mode === "oa" && remaining <= 60;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backBtn("setup", "Quit test")}
          <div className="flex items-center gap-3 text-sm font-semibold text-ink-muted">
            {mode === "practice" && <span>Score {score}/{answeredCount}</span>}
            {mode === "oa" && <span>Answered {answeredCount}/{items.length}</span>}
            <span className={`inline-flex items-center gap-1.5 ${lowTime ? "text-red-400" : ""}`}>
              <Timer size={15} /> {mode === "oa" ? fmtTime(remaining) : fmtTime(elapsed)}
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-ink-subtle">
            <span>Question {idx + 1} of {items.length}</span>
            <span>{SECTION_LABEL[current.section]} · {current.level} · {mode === "oa" ? "OA timed" : "Practice"}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas ring-1 ring-border">
            <div
              className="h-full rounded-full bg-brand-700 transition-all"
              style={{ width: `${(answeredCount / items.length) * 100}%` }}
            />
          </div>
          {mode === "oa" && (
            <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Question palette">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                    i === idx
                      ? "bg-brand-700 text-white"
                      : answers[i] !== null
                        ? "bg-brand-50 text-brand-200 ring-1 ring-brand-700"
                        : "border border-border text-ink-muted hover:bg-brand-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-200">{current.topic}</span>
            <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{current.level}</span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-ink">{current.stem}</h3>
          <div className="mt-4 grid gap-2">
            {current.options.map((opt, oi) => {
              const picked = selected === oi;
              const isRight = oi === current.answer;
              const cls = checked
                ? isRight
                  ? "border-brand-700 bg-brand-50"
                  : picked
                    ? "border-red-800 bg-red-950/40"
                    : "border-border opacity-60"
                : picked
                  ? "border-brand-700 bg-brand-50"
                  : "border-border hover:border-brand-700 hover:bg-brand-50";
              return (
                <button
                  key={oi}
                  disabled={checked}
                  onClick={() => pick(oi)}
                  className={`flex items-center justify-between gap-3 rounded-xl border bg-canvas px-4 py-3 text-left text-sm font-semibold text-ink transition ${cls}`}
                >
                  <span><span className="mr-2 text-ink-subtle">{"ABCD"[oi]}.</span>{opt}</span>
                  {checked && isRight && <Check size={17} className="shrink-0 text-brand-300" />}
                  {checked && picked && !isRight && <X size={17} className="shrink-0 text-red-400" />}
                </button>
              );
            })}
          </div>
          {checked && (
            <p className="mt-4 rounded-xl bg-canvas p-4 text-sm text-ink-muted ring-1 ring-border">
              <span className={`font-bold ${selected === current.answer ? "text-brand-300" : "text-red-400"}`}>
                {selected === current.answer ? "Correct. " : "Not quite. "}
              </span>
              {current.explain}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => setIdx(Math.max(0, idx - 1))}
              disabled={idx === 0}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-ink hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <div className="flex gap-2">
              {mode === "oa" && (
                <button
                  onClick={finish}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-ink hover:bg-brand-50"
                >
                  Submit now
                </button>
              )}
              {idx + 1 < items.length ? (
                <button
                  onClick={() => setIdx(idx + 1)}
                  disabled={mode === "practice" && selected === null}
                  className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next question
                </button>
              ) : (
                <button
                  onClick={finish}
                  disabled={mode === "practice" && selected === null}
                  className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  See result
                </button>
              )}
            </div>
          </div>
          {mode === "practice" && selected === null && (
            <p className="mt-2 text-right text-xs text-ink-subtle">Pick an option to continue.</p>
          )}
          {mode === "oa" && (
            <p className="mt-2 text-right text-xs text-ink-subtle">
              Answers stay hidden till you submit — skip freely, the palette tracks what is left.
            </p>
          )}
        </section>
      </div>
    );
  }

  /* ---------------- Result ---------------- */
  const overallPct = items.length ? Math.round((score / items.length) * 100) : 0;
  const perQuestionSec = items.length ? Math.round(elapsed / items.length) : 0;
  const byTopic = new Map<string, { earned: number; total: number }>();
  const bySection = new Map<AptitudeSection, { earned: number; total: number }>();
  items.forEach((q, i) => {
    const t = byTopic.get(q.topic) ?? { earned: 0, total: 0 };
    t.total += 1;
    if (answers[i] === q.answer) t.earned += 1;
    byTopic.set(q.topic, t);
    const s = bySection.get(q.section) ?? { earned: 0, total: 0 };
    s.total += 1;
    if (answers[i] === q.answer) s.earned += 1;
    bySection.set(q.section, s);
  });
  const topicRows = [...byTopic.entries()]
    .map(([topic, r]) => ({ topic, ...r, pct: Math.round((r.earned / r.total) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.total - a.total);
  const strongAreas = topicRows.filter((r) => r.pct === 100);
  const weakAreas = topicRows.filter((r) => r.pct < 100).sort((a, b) => a.pct - b.pct);
  const verdict =
    overallPct >= 80
      ? "Strong set — this is OA-clearing territory. Try Hard difficulty or a 20-question OA run."
      : overallPct >= 50
        ? "Decent base with clear gaps. Fix the weak topics below, then retake a fresh set."
        : "This set exposed gaps worth fixing first. Revise the formula sheet below, then test again.";
  const nextSteps: string[] = [
    ...weakAreas.slice(0, 3).map(
      (r) => `Revise ${r.topic} (${r.earned}/${r.total} here) using the cheat-sheet below, then run a new random set.`,
    ),
    ...(weakAreas.length === 0
      ? ["No weak topic in this set — raise the difficulty or switch to OA timed mode."]
      : []),
    ...(perQuestionSec > 60
      ? [`Pace was ${perQuestionSec}s per question — most OAs budget about a minute. Practise skipping early.`]
      : []),
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-soft">
        <Trophy size={32} className="mx-auto text-brand-300" />
        <h2 className="mt-3 text-2xl font-bold text-ink">{score}/{items.length} correct</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Aptitude · {section === "mixed" ? "Mixed OA" : SECTION_LABEL[section]} · {difficulty} ·{" "}
          {mode === "oa" ? "OA timed" : "Practice"} · {fmtTime(elapsed)}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={startTest}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
          >
            <Shuffle size={15} /> New random set
          </button>
          {backBtn("setup", "Change setup")}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h3 className="font-bold text-ink">Overview</h3>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{overallPct}%</p>
            <p className="text-[11px] font-bold text-ink-subtle">Overall</p>
          </div>
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{fmtTime(elapsed)}</p>
            <p className="text-[11px] font-bold text-ink-subtle">Time taken</p>
          </div>
          <div className="rounded-xl bg-canvas p-3 ring-1 ring-border">
            <p className="text-xl font-bold text-ink">{perQuestionSec}s</p>
            <p className="text-[11px] font-bold text-ink-subtle">Per question</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-muted">{verdict}</p>

        {bySection.size > 1 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[...bySection.entries()].map(([s, r]) => (
              <div key={s} className="rounded-xl bg-canvas p-3 ring-1 ring-border">
                <p className="text-sm font-bold text-ink">{SECTION_LABEL[s]}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{r.earned}/{r.total} · {Math.round((r.earned / r.total) * 100)}%</p>
              </div>
            ))}
          </div>
        )}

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
        <a
          href="#aptitude-prepare"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-50"
        >
          <BookOpen size={15} /> Open the formula cheat-sheet
        </a>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h3 className="font-bold text-ink">Review</h3>
        <ol className="mt-3 space-y-4">
          {items.map((q, i) => {
            const ok = answers[i] === q.answer;
            return (
              <li key={i} className="flex gap-3 text-sm">
                <span className={`mt-0.5 shrink-0 ${ok ? "text-brand-300" : "text-red-400"}`}>
                  {ok ? <Check size={16} /> : <X size={16} />}
                </span>
                <span className="text-ink-muted">
                  <span className="font-semibold text-ink">{q.stem}</span>
                  {!ok && (
                    <>
                      {" "}— correct: <span className="font-semibold text-ink">{q.options[q.answer]}</span>
                      {answers[i] === null && <> (you skipped this)</>}
                    </>
                  )}
                  <span className="mt-1 block text-xs text-ink-subtle">{q.topic} · {q.explain}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
