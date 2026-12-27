import Link from "next/link";
import { ArrowRight, Calculator, ChevronDown } from "lucide-react";
import { APTITUDE_BANK, APTITUDE_FORMULAS, APTITUDE_SECTIONS } from "@/data/aptitude";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import AptitudeFlow from "@/components/AptitudeFlow";

export const metadata = buildPageMetadata({
  title: "Aptitude Test — Quant, Logical & Verbal Practice for Campus OAs",
  description:
    "Free aptitude practice for TCS NQT, Infosys, Wipro, Accenture and HCLTech online tests: quantitative aptitude, logical reasoning and verbal ability with instant explanations, an OA-style timed mode and a formula cheat-sheet.",
  path: "/aptitude/",
  keywords: [
    "aptitude test practice India",
    "TCS NQT aptitude questions",
    "quantitative aptitude placement",
    "logical reasoning campus placement",
    "verbal ability online test",
  ],
});

const APTITUDE_COMPANIES = [
  { slug: "tcs", name: "TCS", note: "NQT Foundation is aptitude-first; your score decides Ninja / Digital / Prime." },
  { slug: "infosys", name: "Infosys", note: "SE drives test aptitude, pseudocode and puzzles before any coding." },
  { slug: "wipro", name: "Wipro", note: "Aptitude plus a 20-minute essay and 2 coding questions in one sitting." },
  { slug: "accenture", name: "Accenture", note: "Cognitive aptitude with MS Office, pseudocode and communication." },
  { slug: "hcltech", name: "HCLTech", note: "MCQ-heavy test — aptitude plus technical MCQs, then coding." },
  { slug: "deloitte", name: "Deloitte", note: "Sectional-timed aptitude with no back-navigation in some drives." },
];

export default function AptitudePage() {
  const counts = APTITUDE_SECTIONS.map((s) => ({
    ...s,
    n: APTITUDE_BANK.filter((q) => q.section === s.key).length,
  }));

  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Aptitude", path: "/aptitude/" }])} />

      <section className="border-b border-border bg-dot-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Aptitude</span>
          </nav>
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" /> {APTITUDE_BANK.length} ORIGINAL QUESTIONS · FREE
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">Aptitude</h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              The first round of almost every campus drive is an aptitude test — TCS NQT, Infosys,
              Wipro, Accenture, HCLTech and Deloitte all filter here before interviews begin.
              Practise Quant, Logical and Verbal with instant explanations, or run OA timed mode
              for the sectional-countdown feel of the real test.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {counts.map((s) => (
                <span key={s.key} className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-200">
                  {s.label} · {s.n}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <AptitudeFlow />
        <p className="mt-4 text-xs leading-relaxed text-ink-subtle">
          Questions are original practice items written for PlacementPrep India, modelled on the
          topic patterns these OAs publicly test — not leaked or copied exam questions. Difficulty
          is calibrated to campus-test level: Easy should take under 30 seconds, Hard is where
          sectional cut-offs are decided.
        </p>
      </section>

      <section id="aptitude-prepare" className="mx-auto max-w-4xl scroll-mt-24 px-4 pb-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-ink">Prepare — formula &amp; rule cheat-sheet</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The shortcuts that actually save time in the test hall, grouped by section. Revise the
          weak topics from your result here, then run a fresh set.
        </p>
        <div className="mt-6 space-y-8">
          {APTITUDE_SECTIONS.map((s) => (
            <div key={s.key}>
              <h3 className="text-lg font-bold text-ink">{s.label}</h3>
              <p className="mt-1 text-sm text-ink-muted">{s.blurb}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {s.topics.map((t) => (
                  <span key={t} className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink-subtle ring-1 ring-border">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-3">
                {APTITUDE_FORMULAS[s.key].map((group) => (
                  <details key={group.title} className="group rounded-2xl border border-border bg-surface shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                      <span className="font-bold text-ink">{group.title}</span>
                      <ChevronDown size={16} className="shrink-0 text-ink-subtle transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="space-y-2 border-t border-border p-4 text-sm text-ink-muted">
                      {group.lines.map((line) => (
                        <li key={line} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-300" aria-hidden="true" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-ink">Which companies test aptitude first?</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {APTITUDE_COMPANIES.map((c) => (
            <Link
              key={c.slug}
              href={`/companies/${c.slug}/`}
              className="group rounded-2xl border border-border bg-surface p-5 shadow-soft transition hover:border-brand-700"
            >
              <p className="font-bold text-ink group-hover:text-brand-300">
                {c.name} Mode <ArrowRight className="inline h-4 w-4" aria-hidden="true" />
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{c.note}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
