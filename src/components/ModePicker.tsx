"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Briefcase, Search } from "lucide-react";
import { COMPANIES } from "@/data/companies";
import { ROLES } from "@/data/roles";

/** One searchable picker for company modes + role modes. */
export default function ModePicker() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const companies = useMemo(
    () => COMPANIES.filter((c) => !q || `${c.name} ${c.category} ${c.roles}`.toLowerCase().includes(q)),
    [q]
  );
  const roles = useMemo(
    () => ROLES.filter((r) => !q || `${r.name} ${r.category} ${r.tagline}`.toLowerCase().includes(q)),
    [q]
  );
  return (
    <div className="room-panel rounded-3xl p-5 sm:p-8">
      <label htmlFor="mode-picker" className="text-xs font-bold opacity-70">
        Company or role — search one picker
      </label>
      <div className="relative mt-2">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 opacity-60" aria-hidden="true" />
        <input
          id="mode-picker"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try TCS, Amazon, SDE, data analyst…"
          className="room-input w-full rounded-2xl py-3.5 pl-12 pr-4 text-base"
        />
      </div>
      <p className="mt-2 text-xs opacity-70" role="status">
        {companies.length} companies · {roles.length} roles
        {q && companies.length === 0 && roles.length === 0 && (
          <>
            {" — nothing matches. "}
            <button type="button" onClick={() => setQuery("")} className="font-bold underline underline-offset-2">
              Clear search
            </button>
          </>
        )}
      </p>
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Building2 className="h-4 w-4" aria-hidden="true" /> Company Modes
          </h3>
          <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto pr-1">
            {companies.map((c) => (
              <li key={c.slug}>
                <Link href={`/companies/${c.slug}/`} className="room-row">
                  <span>{c.name}<span className="block text-xs font-normal opacity-65">{c.category} · {c.roles}</span></span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
            {companies.length === 0 && <li className="py-3 text-sm opacity-70">No company matches “{query}”.</li>}
          </ul>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Briefcase className="h-4 w-4" aria-hidden="true" /> Role Modes
          </h3>
          <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto pr-1">
            {roles.map((r) => (
              <li key={r.slug}>
                <Link href={`/roles/${r.slug}/`} className="room-row">
                  <span>{r.name}<span className="block text-xs font-normal opacity-65">{r.category}</span></span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
            {roles.length === 0 && <li className="py-3 text-sm opacity-70">No role matches “{query}”.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
