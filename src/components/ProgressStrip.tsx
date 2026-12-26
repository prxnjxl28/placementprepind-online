"use client";

import { useEffect, useState } from "react";
import { currentStreak, loadAttempts, type Attempt } from "@/lib/progress";

/** Streak + recent scores from localStorage. Renders nothing for new visitors. */
export default function ProgressStrip() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  useEffect(() => setAttempts(loadAttempts()), []);

  if (attempts.length === 0) return null;
  const streak = currentStreak(attempts);
  const last = attempts[attempts.length - 1];
  const best = Math.max(...attempts.map((a) => a.score));

  return (
    <section aria-label="Your progress" className="mx-auto flex max-w-2xl flex-wrap justify-center gap-3 px-4 py-6 text-sm">
      <span className="rounded-full bg-emerald-950 px-4 py-2 font-medium text-emerald-200 dark:bg-emerald-950 dark:text-emerald-200">
        {streak}-day streak
      </span>
      <span className="rounded-full bg-neutral-800 px-4 py-2 dark:bg-neutral-800">
        {attempts.length} mock{attempts.length === 1 ? "" : "s"} done
      </span>
      <span className="rounded-full bg-neutral-800 px-4 py-2 dark:bg-neutral-800">
        Last: {last.score.toFixed(1)}/10 ({last.track}) · Best: {best.toFixed(1)}/10
      </span>
    </section>
  );
}
