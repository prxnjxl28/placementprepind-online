"use client";
import { useEffect, useState } from "react";
import type { RoleQuestion } from "@/data/roles";
import Link from "next/link";
import DifficultySelect, { toDifficulty, type Difficulty } from "@/components/DifficultySelect";

export default function RolePractice({ slug, questions }: { slug: string; questions: RoleQuestion[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");
  const [difficulty, setDifficulty] = useState<Difficulty>("All");
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(`pp-role-${slug}`) || "[]")); } catch {}
  }, [slug]);
  const toggle = (q: string) => {
    const next = done.includes(q) ? done.filter((x) => x !== q) : [...done, q];
    setDone(next);
    try { localStorage.setItem(`pp-role-${slug}`, JSON.stringify(next)); } catch {}
  };
  const topics = ["All", ...Array.from(new Set(questions.map((x) => x.topic)))];
  const counts: Record<Difficulty, number> = {
    All: questions.length,
    Easy: questions.filter((x) => toDifficulty(x.level) === "Easy").length,
    Medium: questions.filter((x) => toDifficulty(x.level) === "Medium").length,
    Hard: questions.filter((x) => toDifficulty(x.level) === "Hard").length,
  };
  const shown = questions.filter(
    (x) =>
      (filter === "All" || x.topic === filter) &&
      (difficulty === "All" || toDifficulty(x.level) === difficulty)
  );
  return (
    <div>
      <DifficultySelect value={difficulty} onChange={(d) => { setDifficulty(d); setOpen(null); }} counts={counts} />
      <p className="mb-3 text-sm font-semibold text-ink-muted">
        {done.length}/{questions.length} practised · showing {shown.length} {difficulty === "All" ? "" : difficulty + " "}questions — hit Solve to open the full-page timed exam workspace.
      </p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {topics.map((t) => (
          <button key={t} onClick={() => setFilter(t)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${filter === t ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {shown.map((item, i) => (
            <article key={item.q} className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-200">{item.topic}</span>
                <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{toDifficulty(item.level)}</span>
              </div>
              <h3 className="mt-2 font-bold text-ink">{i + 1}. {item.q}</h3>
              {open === i && <p className="mt-2 text-sm text-ink-muted">Hint: {item.hint}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setOpen(open === i ? null : i)} className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold hover:bg-brand-50">
                  {open === i ? "Hide hint" : "Show hint"}
                </button>
                <Link href={`/solve/?type=role&slug=${slug}&q=${questions.indexOf(item)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800">Solve in exam IDE ↗</Link>
              <button onClick={() => toggle(item.q)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${done.includes(item.q) ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}>
                  {done.includes(item.q) ? "✓ Practised" : "Mark practised"}
                </button>
              </div>

            </article>
        ))}
        {shown.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-5 text-sm text-ink-muted">
            <p>No {difficulty} questions under this topic.</p>
            <button
              onClick={() => { setFilter("All"); setDifficulty("All"); setOpen(null); }}
              className="mt-3 rounded-lg bg-brand-700 px-3.5 py-2 font-semibold text-white hover:bg-brand-800"
            >
              Clear filters — show all {questions.length} questions
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
