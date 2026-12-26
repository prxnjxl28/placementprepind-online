"use client";
import Link from "next/link";
import { useState } from "react";
import { ROLES, ROLE_CATEGORIES } from "@/data/roles";

export default function RoleGrid() {
  const [cat, setCat] = useState("All");
  const shown = ROLES.filter((r) => cat === "All" || r.category === cat);
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-1.5">
        {["All", ...ROLE_CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${cat === c ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <Link key={r.slug} href={`/roles/${r.slug}/`}
            className="rounded-2xl border border-border bg-white p-5 shadow-soft transition hover:border-brand-300">
            <span className="text-[11px] font-bold uppercase text-brand-700">{r.category}</span>
            <h2 className="mt-1 font-extrabold text-ink">{r.name}</h2>
            <p className="mt-1 text-sm text-ink-muted">{r.tagline}</p>
            <p className="mt-3 text-xs font-semibold text-ink-subtle">{r.tested.join(" · ")}</p>
            <p className="mt-3 text-sm font-bold text-brand-700">{r.questions.length} practice questions →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
