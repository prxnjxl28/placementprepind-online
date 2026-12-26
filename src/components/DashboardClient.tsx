"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Mic, Target, Trophy, ArrowRight, CalendarDays } from "lucide-react";
import { loadAttempts, currentStreak, dailyIndex, type Attempt } from "@/lib/progress";

export interface DashCompany { slug: string; name: string; total: number }
export interface DashRole { slug: string; name: string; total: number }

function readDone(prefix: string, slug: string): number {
  try { const v = JSON.parse(localStorage.getItem(`${prefix}-${slug}`) || "[]"); return Array.isArray(v) ? v.length : 0; } catch { return 0; }
}

export default function DashboardClient({ companies, roles }: { companies: DashCompany[]; roles: DashRole[] }) {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [companyDone, setCompanyDone] = useState<Record<string, number>>({});
  const [roleDone, setRoleDone] = useState<Record<string, number>>({});
  useEffect(() => {
    setAttempts(loadAttempts());
    setCompanyDone(Object.fromEntries(companies.map((c) => [c.slug, readDone("pp-company", c.slug)])));
    setRoleDone(Object.fromEntries(roles.map((r) => [r.slug, readDone("pp-role", r.slug)])));
  }, [companies, roles]);

  const streak = currentStreak(attempts);
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : 0;
  const avg = attempts.length ? attempts.reduce((s, a) => s + a.score, 0) / attempts.length : 0;
  const practised = Object.values(companyDone).reduce((s, n) => s + n, 0) + Object.values(roleDone).reduce((s, n) => s + n, 0);
  const daily = companies[dailyIndex(companies.length)];
  const started = useMemo(() => [
    ...companies.filter((c) => (companyDone[c.slug] ?? 0) > 0).map((c) => ({ ...c, done: companyDone[c.slug], href: `/companies/${c.slug}/` })),
    ...roles.filter((r) => (roleDone[r.slug] ?? 0) > 0).map((r) => ({ ...r, done: roleDone[r.slug], href: `/roles/${r.slug}/` })),
  ].sort((a, b) => b.done / b.total - a.done / a.total), [companies, roles, companyDone, roleDone]);
  const recent = [...attempts].slice(-8).reverse();

  const cards = [
    { icon: Flame, label: "Day streak", value: `${streak}`, sub: streak ? "Keep it alive today" : "Do one mock to start" },
    { icon: Mic, label: "Voice mocks", value: `${attempts.length}`, sub: attempts.length ? `Avg ${avg.toFixed(1)}/10` : "None yet — 2 minutes" },
    { icon: Trophy, label: "Best score", value: attempts.length ? `${best.toFixed(1)}/10` : "—", sub: "Transparent 0–10 rubric" },
    { icon: Target, label: "Questions practised", value: `${practised}`, sub: "Company + role modes" },
  ];
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl border border-border bg-surface p-6 shadow-soft">
            <c.icon className="h-6 w-6 text-[#d8b36a]" aria-hidden="true" />
            <div className="mt-3 font-mono text-3xl font-extrabold text-ink">{c.value}</div>
            <div className="mt-1 text-sm font-bold text-ink">{c.label}</div>
            <div className="text-xs text-ink-muted">{c.sub}</div>
          </div>
        ))}
      </div>

      {daily && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d8b36a]/40 bg-brand-50 p-6 shadow-soft">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#d8b36a]"><CalendarDays className="h-4 w-4" aria-hidden="true" /> Today&apos;s company</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">{daily.name} Mode</h2>
            <p className="text-sm text-ink-muted">{daily.total} sourced practice questions · Easy / Medium / Hard · exam IDE</p>
          </div>
          <Link href={`/companies/${daily.slug}/`} className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">
            Practise {daily.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="dash-started" className="rounded-3xl border border-border bg-surface p-6 shadow-soft">
          <h2 id="dash-started" className="text-xl font-extrabold text-ink">In progress</h2>
          {started.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">Nothing started yet. Pick a <Link href="/companies/" className="font-bold text-brand-300 hover:underline">company</Link> or <Link href="/roles/" className="font-bold text-brand-300 hover:underline">role</Link> and mark questions practised — progress saves on this device, no signup.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {started.slice(0, 8).map((s) => (
                <li key={s.href}>
                  <div className="flex items-center justify-between text-sm font-bold text-ink">
                    <Link href={s.href} className="hover:text-brand-300">{s.name}</Link>
                    <span className="font-mono text-xs text-ink-muted">{s.done}/{s.total}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas ring-1 ring-border">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, (s.done / s.total) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="dash-recent" className="rounded-3xl border border-border bg-surface p-6 shadow-soft">
          <h2 id="dash-recent" className="text-xl font-extrabold text-ink">Recent voice mocks</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">No mocks yet. <Link href="/mock-interview/" className="font-bold text-brand-300 hover:underline">Start a free 2-minute mock</Link> — speak, get scored 0–10, build your streak.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recent.map((a, i) => (
                <li key={a.at + i} className="flex items-center justify-between rounded-2xl bg-canvas px-4 py-3 ring-1 ring-border">
                  <span className="text-sm font-bold capitalize text-ink">{a.track.replace(/-/g, " ")}</span>
                  <span className="text-xs text-ink-muted">{new Date(a.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  <span className="font-mono text-sm font-extrabold text-[#d8b36a]">{a.score.toFixed(1)}/10</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/mock-interview/" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800">
            <Mic className="h-4 w-4" aria-hidden="true" /> New voice mock
          </Link>
        </section>
      </div>
      <p className="mt-6 text-xs text-ink-subtle">Progress lives only in this browser (localStorage) — private by design, no account needed.</p>
    </div>
  );
}
