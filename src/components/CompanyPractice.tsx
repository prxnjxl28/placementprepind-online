"use client";
import { useEffect, useState } from "react";
import type { CompanyQuestion } from "@/data/companies";
import SolveWorkspace from "@/components/SolveWorkspace";
import DifficultySelect, { type Difficulty } from "@/components/DifficultySelect";

export default function CompanyPractice({ slug, questions }: { slug: string; questions: CompanyQuestion[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [solving, setSolving] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("All");
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(`pp-company-${slug}`) || "[]")); } catch {}
  }, [slug]);
  const toggle = (q: string) => {
    const next = done.includes(q) ? done.filter((x) => x !== q) : [...done, q];
    setDone(next);
    try { localStorage.setItem(`pp-company-${slug}`, JSON.stringify(next)); } catch {}
  };
  const counts: Record<Difficulty, number> = {
    All: questions.length,
    Easy: questions.filter((x) => x.level === "Easy").length,
    Medium: questions.filter((x) => x.level === "Medium").length,
    Hard: questions.filter((x) => x.level === "Hard").length,
  };
  const shown = questions.filter((x) => difficulty === "All" || x.level === difficulty);
  return (
    <div>
      <DifficultySelect value={difficulty} onChange={(d) => { setDifficulty(d); setOpen(null); }} counts={counts} />
      <p className="mb-4 text-sm font-semibold text-ink-muted">
        {done.length}/{questions.length} practised · showing {shown.length} {difficulty === "All" ? "" : difficulty + " "}questions — hit Solve to write/code/choose your answer, then check the approach.
      </p>
      <div className="space-y-3">
        {shown.map((item, i) => (
          <article key={item.q} className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-200">{item.topic}</span>
              <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{item.level}</span>
              <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{item.basis === "official" ? "Official prep" : "Reported pattern"}</span>
            </div>
            <h3 className="mt-2 font-bold text-ink">{i + 1}. {item.q}</h3>
            {open === i && <p className="mt-2 text-sm text-ink-muted">Hint: {item.hint}</p>}
            <p className="mt-2 text-xs text-ink-subtle">Source: <a href={item.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-300 hover:underline">{new URL(item.source).hostname.replace(/^www\./,"")}</a> · {item.basis === "official" ? "company-published guidance" : "public candidate experience / prep report, paraphrased"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setOpen(open === i ? null : i)} className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold hover:bg-brand-50">
                {open === i ? "Hide hint" : "Show hint"}
              </button>
              <button onClick={() => setSolving(solving === item.q ? null : item.q)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${solving === item.q ? "bg-brand-900 text-white" : "bg-brand-700 text-white hover:bg-brand-800"}`}>
                {solving === item.q ? "Close workspace" : "Solve"}
              </button>
              <button onClick={() => toggle(item.q)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${done.includes(item.q) ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}>
                {done.includes(item.q) ? "✓ Practised" : "Mark practised"}
              </button>
            </div>
{solving === item.q && (
              <SolveWorkspace storageKey={`company-${slug}`} question={item.q} topic={item.topic} hint={item.hint} onSolved={() => { if (!done.includes(item.q)) toggle(item.q); }} />
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
