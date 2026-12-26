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
            className="dark-tile tile-lift rounded-2xl border p-5 shadow-soft">
            <span className="text-[11px] font-bold uppercase text-[#d8b36a]">{r.category}</span>
            <h2 className="mt-1 font-extrabold text-[#faf7f1]">{r.name}</h2>
            <p className="mt-1 text-sm text-[#c9d6ce]">{r.tagline}</p>
            <p className="mt-3 text-xs font-semibold text-[#9fb3a8]">{r.tested.join(" · ")}</p>
            <p className="mt-3 text-sm font-bold text-[#d8b36a]">{r.questions.length} practice questions →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
