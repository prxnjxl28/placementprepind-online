import type { Metadata } from "next";
import DashboardClient from "@/components/DashboardClient";
import { COMPANIES } from "@/data/companies";
import { ROLES } from "@/data/roles";

export const metadata: Metadata = {
  title: "Your Progress Dashboard",
  description: "Your PlacementPrep India streak, voice mock scores and company/role practice progress — saved privately on your device.",
  robots: { index: false, follow: true },
};

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-brand-300">Your progress</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Dashboard</h1>
      <p className="mt-3 max-w-2xl text-base text-ink-muted">Streak, mock scores and question practice — one place, no signup.</p>
      <div className="mt-8">
        <DashboardClient
          companies={COMPANIES.map((c) => ({ slug: c.slug, name: c.name, total: c.questions.length }))}
          roles={ROLES.map((r) => ({ slug: r.slug, name: r.name, total: r.questions.length }))}
        />
      </div>
    </section>
  );
}
