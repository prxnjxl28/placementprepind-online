"use client";
import { useEffect, useState } from "react";
import type { CompanyQuestion } from "@/data/companies";

export default function CompanyPractice({ slug, questions }: { slug: string; questions: CompanyQuestion[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(`pp-company-${slug}`) || "[]")); } catch {}
  }, [slug]);
  const toggle = (q: string) => {
    const next = done.includes(q) ? done.filter((x) => x !== q) : [...done, q];
    setDone(next);
    try { localStorage.setItem(`pp-company-${slug}`, JSON.stringify(next)); } catch {}
  };
  return (
    <div>
      <p className="mb-4 text-sm font-semibold text-ink-muted">
        {done.length}/{questions.length} practised — answer aloud first, then check the hint.
      </p>
      <div className="space-y-3">
        {questions.map((item, i) => (
          <article key={item.q} className="rounded-2xl border border-border bg-white p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-800">{item.topic}</span>
              <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{item.level}</span>
              <span className="rounded-md bg-canvas px-2 py-0.5 text-ink-subtle ring-1 ring-border">{item.basis === "official" ? "Official prep" : "Reported pattern"}</span>
            </div>
            <h3 className="mt-2 font-bold text-ink">{i + 1}. {item.q}</h3>
            {open === i && <p className="mt-2 text-sm text-ink-muted">Hint: {item.hint}</p>}
            <p className="mt-2 text-xs text-ink-subtle">Source: <a href={item.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">{new URL(item.source).hostname.replace(/^www\./,"")}</a> · {item.basis === "official" ? "company-published guidance" : "public candidate experience / prep report, paraphrased"}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setOpen(open === i ? null : i)} className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold hover:bg-brand-50">
                {open === i ? "Hide hint" : "Show hint"}
              </button>
              <button onClick={() => toggle(item.q)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${done.includes(item.q) ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}>
                {done.includes(item.q) ? "✓ Practised" : "Mark practised"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
