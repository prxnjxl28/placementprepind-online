"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SolveWorkspace from "@/components/SolveWorkspace";
import { COMPANIES } from "@/data/companies";
import { ROLES } from "@/data/roles";

export default function SolvePageClient() {
  const params = useSearchParams();
  const type = params.get("type");
  const slug = params.get("slug");
  const idx = Math.max(0, Number.parseInt(params.get("q") ?? "0", 10) || 0);
  const isRole = type === "role";
  const owner = isRole ? ROLES.find((r) => r.slug === slug) : COMPANIES.find((c) => c.slug === slug);
  const questions = owner?.questions ?? [];
  const item = questions[idx];
  if (!owner || !item) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">Pick a question first</h1>
        <p className="mt-3 text-ink-muted">Open a company or role mode and hit Solve — it opens here, full page.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/companies/" className="rounded-2xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">Company Modes</Link>
          <Link href="/roles/" className="rounded-2xl border border-border bg-surface px-5 py-3 text-sm font-bold text-ink hover:border-brand-600">Role Modes</Link>
        </div>
      </section>
    );
  }
  const back = isRole ? `/roles/${owner.slug}/` : `/companies/${owner.slug}/`;
  const link = (n: number) => `/solve/?type=${isRole ? "role" : "company"}&slug=${owner.slug}&q=${n}`;
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <Link href={back} className="inline-flex items-center gap-1 text-brand-300 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {owner.name}</Link>
        <span className="text-ink-subtle">/ Exam workspace · Question {idx + 1} of {questions.length}</span>
      </nav>
      <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
        <span className="rounded-md bg-brand-50 px-2.5 py-1 text-brand-200">{item.topic}</span>
        <span className="rounded-md bg-surface px-2.5 py-1 text-ink-subtle ring-1 ring-border">{item.level}</span>
        <span className="rounded-md bg-surface px-2.5 py-1 text-ink-subtle ring-1 ring-border">Timed · paste-blocked · tab-switch tracked</span>
      </div>
      <h1 className="mt-4 max-w-4xl text-2xl font-extrabold leading-snug tracking-tight text-ink sm:text-4xl">{item.q}</h1>
      <div className="mt-6">
        <SolveWorkspace key={`${owner.slug}-${idx}`} storageKey={`${isRole ? "role" : "company"}-${owner.slug}`} question={item.q} topic={item.topic} hint={item.hint} />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        {idx > 0 ? <Link href={link(idx - 1)} className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-surface px-5 py-3 text-sm font-bold text-ink hover:border-brand-600"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous</Link> : <span />}
        {idx < questions.length - 1
          ? <Link href={link(idx + 1)} className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">Next question <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          : <Link href={back} className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">Back to {owner.name} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
      </div>
    </section>
  );
}
