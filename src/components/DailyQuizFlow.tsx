"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, CalendarDays, Check, Copy, Flame, Share2, Timer, Trophy, X,
} from "lucide-react";
import {
  DAILY_QUIZ_SIZE, bestDailyQuizStreak, dailyQuizItems, dailyQuizShareText,
  dailyQuizStreak, istDateKey, istDateLabel, loadDailyQuizRecord, quizNumber,
  saveDailyQuizDay, secondsToNextQuiz,
  type DailyQuizDay, type DailyQuizRecord,
} from "@/lib/daily-quiz";
import { recordAttempt } from "@/lib/progress";
import { trackEvent } from "@/lib/analytics";

/**
 * DailyQuizFlow — today's 10 questions, same set for everyone.
 * Setup (streak + start) → run (pick locks, instant explanation) →
 * result (score grid, strong/weak topics, share, next-quiz countdown).
 * One scored attempt per IST day; revisiting shows the saved result.
 */

type View = "setup" | "run" | "result";

function fmtClock(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function DailyQuizFlow() {
  const [todayKey] = useState(() => istDateKey());
  const items = useMemo(() => dailyQuizItems(todayKey), [todayKey]);
  const [view, setView] = useState<View>("setup");
  const [record, setRecord] = useState<DailyQuizRecord>({ days: [] });
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null));
  const [elapsed, setElapsed] = useState(0);
  const [countdown, setCountdown] = useState(() => secondsToNextQuiz());
  const [copied, setCopied] = useState(false);
  const startedAt = useRef<number | null>(null);

  const today = record.days.find((d) => d.date === todayKey) ?? null;
  const streak = dailyQuizStreak(record, todayKey);
  const best = bestDailyQuizStreak(record);
  const played = record.days.length;

  useEffect(() => {
    const rec = loadDailyQuizRecord();
    setRecord(rec);
    setLoaded(true);
    if (rec.days.some((d) => d.date === todayKey)) setView("result");
  }, [todayKey]);

  // Elapsed timer while playing; next-quiz countdown on setup/result.
  useEffect(() => {
    const t = setInterval(() => {
      if (view === "run" && startedAt.current) {
        setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
      } else {
        setCountdown(secondsToNextQuiz());
      }
    }, 500);
    return () => clearInterval(t);
  }, [view]);

  const start = () => {
    setPicks(items.map(() => null));
    setIdx(0);
    setElapsed(0);
    startedAt.current = Date.now();
    setView("run");
    trackEvent("daily_quiz_start", { quiz: quizNumber(todayKey) });
  };

  const current = items[idx];
  const selected = picks[idx] ?? null;
  const answered = picks.filter((p) => p !== null).length;
  const liveScore = items.reduce((n, q, i) => (picks[i] === q.answer ? n + 1 : n), 0);

  const pick = (oi: number) => {
    if (selected !== null) return; // locked once checked — one attempt, honest score
    setPicks((prev) => prev.map((p, i) => (i === idx ? oi : p)));
  };

  const next = () => {
    if (idx < items.length - 1) {
      setIdx(idx + 1);
      return;
    }
    const seconds = startedAt.current
      ? Math.max(1, Math.floor((Date.now() - startedAt.current) / 1000))
      : elapsed;
    const day: DailyQuizDay = {
      date: todayKey,
      picks,
      score: liveScore,
      total: items.length,
      seconds,
    };
    setRecord(saveDailyQuizDay(day));
    recordAttempt("Daily Quiz", liveScore);
    trackEvent("daily_quiz_finish", { quiz: quizNumber(todayKey), score: liveScore });
    setCountdown(secondsToNextQuiz());
    setView("result");
  };

  const share = async () => {
    if (!today) return;
    const text = dailyQuizShareText(todayKey, today, items, streak);
    trackEvent("daily_quiz_share", { quiz: quizNumber(todayKey), score: today.score });
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        /* user closed the sheet — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked — WhatsApp button still works */
    }
  };

  const streakChip = (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-200">
      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
      {streak > 0 ? `${streak}-day streak` : "No streak yet — start today"}
      {best > streak && <span className="font-semibold text-ink-subtle">· best {best}</span>}
    </span>
  );

  /* ---------------- Setup ---------------- */
  if (view === "setup") {
    return (
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            QUIZ #{quizNumber(todayKey)} · {istDateLabel()}
          </span>
          {loaded && streakChip}
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-ink">Today&apos;s {DAILY_QUIZ_SIZE} questions</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          5 aptitude (Quant, Logical, Verbal) + 5 technical MCQ — the exact same set for
          everyone today, so scores are comparable. Each answer locks with an instant
          explanation, and a fresh set unlocks at midnight IST.
          {played > 0 && <> You have played {played} {played === 1 ? "day" : "days"} on this device.</>}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={start}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            Start today&apos;s quiz <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-subtle">
            <Timer className="h-4 w-4" aria-hidden="true" /> About 5 minutes · one attempt
          </span>
        </div>
      </section>
    );
  }

  /* ---------------- Run ---------------- */
  if (view === "run") {
    const isRight = selected !== null && selected === current.answer;
    return (
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink-subtle">
          <span className="font-mono uppercase tracking-wide">
            Daily Quiz #{quizNumber(todayKey)} · Question {idx + 1}/{items.length}
          </span>
          <span className="inline-flex items-center gap-3">
            <span>Score {liveScore}/{answered}</span>
            <span className="inline-flex items-center gap-1">
              <Timer className="h-3.5 w-3.5" aria-hidden="true" /> {fmtClock(elapsed)}
            </span>
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-canvas ring-1 ring-border" role="progressbar" aria-valuenow={answered} aria-valuemin={0} aria-valuemax={items.length} aria-label="Questions answered">
          <div
            className="h-full rounded-full bg-brand-700 transition-all"
            style={{ width: `${(answered / items.length) * 100}%` }}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand-200">{current.source}</span>
          <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink-subtle ring-1 ring-border">{current.topic}</span>
          <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink-subtle ring-1 ring-border">{current.level}</span>
        </div>
        <h2 className="mt-3 text-lg font-bold leading-relaxed text-ink">{current.stem}</h2>

        <div className="mt-4 grid gap-2.5">
          {current.options.map((option, oi) => {
            const picked = selected === oi;
            const correct = oi === current.answer;
            const state =
              selected === null
                ? "border-border bg-canvas hover:border-brand-700"
                : correct
                  ? "border-brand-700 bg-brand-50"
                  : picked
                    ? "border-red-800 bg-red-950/40"
                    : "border-border bg-canvas opacity-70";
            return (
              <button
                key={oi}
                onClick={() => pick(oi)}
                disabled={selected !== null}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold text-ink transition ${state}`}
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-ink-subtle">{"ABCD"[oi]}</span>
                  {option}
                </span>
                {selected !== null && correct && <Check className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />}
                {selected !== null && picked && !correct && <X className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="mt-4 rounded-xl border border-border bg-canvas p-4">
            <p className={`text-sm font-bold ${isRight ? "text-brand-300" : "text-red-400"}`}>
              {isRight ? "Correct." : `Not quite — the answer is ${"ABCD"[current.answer]}.`}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{current.explain}</p>
            <button
              onClick={next}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              {idx < items.length - 1 ? "Next question" : "See my result"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    );
  }

  /* ---------------- Result ---------------- */
  const day = today;
  if (!day) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <p className="text-sm text-ink-muted">Loading today&apos;s quiz…</p>
      </section>
    );
  }

  const pct = Math.round((day.score / day.total) * 100);
  const verdict =
    day.score === day.total
      ? "Perfect day. Come back tomorrow and defend it."
      : pct >= 80
        ? "Strong — OA-ready pace. Keep the streak alive."
        : pct >= 50
          ? "Decent. The weak topics below are tomorrow's warm-up."
          : "Rough set — revise the topics below and bounce back tomorrow.";

  const byTopic = new Map<string, { earned: number; total: number }>();
  items.forEach((q, i) => {
    const row = byTopic.get(q.topic) ?? { earned: 0, total: 0 };
    row.total += 1;
    if (day.picks[i] === q.answer) row.earned += 1;
    byTopic.set(q.topic, row);
  });
  const topicRows = [...byTopic.entries()]
    .map(([topic, r]) => ({ topic, ...r, pct: Math.round((r.earned / r.total) * 100) }))
    .sort((a, b) => a.pct - b.pct);
  const strong = topicRows.filter((r) => r.pct === 100);
  const weak = topicRows.filter((r) => r.pct < 100);

  const shareText = dailyQuizShareText(todayKey, day, items, streak);

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          QUIZ #{quizNumber(todayKey)} DONE
        </span>
        {streakChip}
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
        <p className="font-mono text-5xl font-extrabold text-ink">
          {day.score}<span className="text-2xl text-ink-subtle">/{day.total}</span>
        </p>
        <div className="pb-1 text-sm text-ink-muted">
          <p className="font-bold text-ink">{pct}% · {fmtClock(day.seconds)} taken</p>
          <p>{verdict}</p>
        </div>
      </div>

      <p className="mt-4 text-2xl tracking-[0.2em]" aria-label={`Answer pattern: ${day.score} correct of ${day.total}`}>
        {items.map((q, i) => (day.picks[i] === q.answer ? "🟩" : "🟥")).join("")}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          onClick={share}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
        >
          {copied ? <Copy className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied — paste it anywhere" : "Share my score"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-bold text-ink transition hover:border-brand-700"
        >
          WhatsApp it
        </a>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-subtle">
          <Timer className="h-4 w-4" aria-hidden="true" />
          Next quiz in {fmtClock(countdown)} (midnight IST)
        </span>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold text-brand-300">Strong areas</h3>
          {strong.length ? (
            <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
              {strong.map((r) => (
                <li key={r.topic} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  {r.topic} <span className="text-ink-subtle">({r.earned}/{r.total})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">Nothing clean today — tomorrow is a fresh set.</p>
          )}
        </div>
        <div>
          <h3 className="text-sm font-bold text-red-400">Areas to work on</h3>
          {weak.length ? (
            <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
              {weak.map((r) => (
                <li key={r.topic} className="flex items-center gap-2">
                  <X className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                  {r.topic} <span className="text-ink-subtle">({r.earned}/{r.total})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">No weak topic today. Try a Hard set next.</p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <Link href="/aptitude/" className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-ink transition hover:border-brand-700">
          More aptitude practice <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/companies/" className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-ink transition hover:border-brand-700">
          Company Modes <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/dashboard/" className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-ink transition hover:border-brand-700">
          My progress <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <h3 className="mt-8 text-base font-extrabold text-ink">Review today&apos;s questions</h3>
      <ol className="mt-3 space-y-3">
        {items.map((q, i) => {
          const ok = day.picks[i] === q.answer;
          return (
            <li key={i} className="rounded-xl border border-border bg-canvas p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
                Q{i + 1} · {q.source} · {q.topic} · {q.level}
              </p>
              <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink">{q.stem}</p>
              <p className={`mt-2 text-sm font-semibold ${ok ? "text-brand-300" : "text-red-400"}`}>
                {ok
                  ? `You picked ${"ABCD"[q.answer]} — correct.`
                  : `You picked ${day.picks[i] !== null ? "ABCD"[day.picks[i] as number] : "—"}; correct is ${"ABCD"[q.answer]}: ${q.options[q.answer]}`}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{q.explain}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
