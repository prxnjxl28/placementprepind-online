"use client";
import Link from "next/link";
import { useState } from "react";
import { COMPANIES, COMPANY_CATEGORIES } from "@/data/companies";

export default function CompanyGrid() {
  const [cat, setCat] = useState<string>("All");
  const [query, setQuery] = useState("");
  const list = COMPANIES.filter(
    (c) => (cat === "All" || c.category === cat) && c.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company…"
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm sm:max-w-xs" />
        <div className="flex flex-wrap gap-2">
          {COMPANY_CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${cat === c ? "bg-brand-700 text-white" : "border border-border bg-surface hover:bg-brand-50"}`}>{c}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <article key={c.slug} className="flex flex-col justify-between tile-lift rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div>
              <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-brand-200">{c.category}</span>
              <h2 className="mt-3 text-xl font-extrabold text-ink">
                <Link href={`/companies/${c.slug}/`} className="hover:text-brand-300">{c.name} Mode</Link>
              </h2>
              <p className="mt-1 text-sm text-ink-muted">{c.roles}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {c.focus.map((f) => (
                  <span key={f} className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-subtle ring-1 ring-border">{f}</span>
                ))}
              </div>
            </div>
            <Link href={`/companies/${c.slug}/`} className="mt-6 border-t border-border pt-4 text-sm font-bold text-brand-300 hover:underline">
              {c.questions.length} practice questions →
            </Link>
          </article>
        ))}
      </div>
      {list.length === 0 && <p className="text-ink-muted">No company matches — try another search.</p>}
    </div>
  );
}
