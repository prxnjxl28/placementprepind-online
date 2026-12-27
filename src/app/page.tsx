import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Mic,
  Sparkles,
  Layers,
} from "lucide-react";
import { INTERVIEW_TRACKS } from "@/data/tracks";
import {
  buildPageMetadata,
  getSoftwareApplicationJsonLd,
} from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { MockInterviewSimulator } from "@/components/MockInterviewSimulator";
import ProgressStrip from "@/components/ProgressStrip";
import CompanyRing from "@/components/CompanyRing";

export const metadata = buildPageMetadata({
  title: "Free Voice AI Mock Interviews for Indian Campus Placements",
  description:
    "Crack Indian campus placements with free spoken AI mock interviews on PlacementPrep India. 9 CS & HR tracks, resume-aware follow-ups, and a transparent 0–10 rubric.",
  path: "/",
  keywords: [
    "free AI mock interview India",
    "campus placement preparation website",
    "voice mock interview for B.Tech students",
    "PlacementPrep placementprepind",
  ],
});

const KEY_STATS = [
  { value: "1,240", label: "Sourced company questions across 31 companies hiring in India" },
  { value: "31 + 12", label: "Company modes and role modes, Easy / Medium / Hard" },
  { value: "0–10", label: "Schema-validated rubric (Accuracy, Depth, Clarity)" },
  { value: "₹0 Free", label: "Browser-only practice with typed-answer fallback" },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={getSoftwareApplicationJsonLd()} />

      {/* HERO SECTION */}
      <section className="hero-dark relative overflow-hidden border-b border-border">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-bold text-[#d8b36a]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PLACEMENTPREP INDIA • FREE VOICE MOCKS</span>
              <span className="hidden text-brand-300 sm:inline">•</span>
              <span className="hidden sm:inline">Built for Indian Campus Placements</span>
            </div>

            <h1 className="mt-6 text-4xl tracking-tight text-[#faf7f1] sm:text-5xl lg:text-6xl">
              Practise your placement interview out loud.{" "}
              <span className="text-[#d8b36a]">Free, in 2 minutes.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#d9e2dc] sm:text-lg">
              Coding puzzles train silent typing. Real campus interviews test thinking aloud under
              pressure. Practice autonomous <strong>voice-based AI mock interviews</strong> across 9
              CS &amp; HR tracks with resume-aware follow-ups and a transparent 0–10 scoring rubric —
              free in your browser.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/mock-interview/"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-800 sm:text-base"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                Start a free mock interview
              </Link>
              <a
                href="/mock-interview/"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/40 bg-transparent px-6 py-3.5 text-sm font-bold text-[#faf7f1] shadow-soft transition-colors hover:bg-[#24503C] sm:text-base"
              >
                Open Voice Mock
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/tracks/"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-white/40 bg-transparent px-5 py-3.5 text-sm font-bold text-[#faf7f1] transition-colors hover:border-[#d8b36a] hover:text-[#d8b36a] sm:text-base"
              >
                Browse 9 Tracks
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <CompanyRing />
          {/* Metrics Strip */}
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KEY_STATS.map((stat) => (
              <div
                key={stat.value}
                className="rounded-2xl border border-white/15 bg-white/5 p-5"
              >
                <div className="font-mono text-2xl font-extrabold text-[#d8b36a]">
                  {stat.value}
                </div>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#c9d6ce]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProgressStrip />
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="tile-lift rounded-3xl border border-border bg-surface p-8 shadow-soft">
          <h2 className="text-2xl font-extrabold text-ink">Company Modes — 31 big companies hiring in India</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            TCS, Infosys, Amazon, Microsoft, Flipkart, Goldman Sachs and more: interview rounds,
            focus areas and a practice question bank with hints for each company.
          </p>
          <Link href="/companies/" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
            Pick your company <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="dark-tile tile-lift mt-6 rounded-3xl border p-8 shadow-soft">
          <h2 className="text-2xl font-extrabold text-[#faf7f1]">Role Modes — practice by job role</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            SDE, frontend, backend, data analyst, QA/SDET, DevOps, APM and more: what each role
            actually tests, how its rounds run, and a question bank with hints.
          </p>
          <Link href="/roles/" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
            Pick your role <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="tile-lift mt-6 rounded-3xl border border-border bg-surface p-8 shadow-soft">
          <h2 className="text-2xl font-extrabold text-ink">Aptitude — Quant, Logical &amp; Verbal for the OA round</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            TCS NQT, Infosys, Wipro and Accenture filter on aptitude first. 60 original questions
            with explanations, a formula cheat-sheet, and an OA timed mode with a sectional countdown.
          </p>
          <Link href="/aptitude/" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
            Start an aptitude test <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* INTERACTIVE LIVE DEMO RIGHT ON HOME */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="demo-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-brand-300">
              HANDS-ON PREVIEW
            </p>
            <h2 id="demo-heading" className="mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
              Test Your Spoken Clarity in 60 Seconds
            </h2>
          </div>
          <Link
            href="/mock-interview/"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-300 hover:underline"
          >
            Open full-screen simulator <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <MockInterviewSimulator compact />
      </section>

      {/* THE THREE GAPS (FROM PDF SECTION 1.1) */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8" aria-labelledby="tracks-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-brand-300">
              9 BUILT-IN PLACEMENT DOMAINS
            </p>
            <h2 id="tracks-heading" className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
              Dedicated Technical &amp; HR Interview Tracks
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Each track includes Beginner, Intermediate, and Advanced difficulty levels, adaptive
              follow-up questions, and domain-anchored scoring criteria.
            </p>
          </div>
          <Link
            href="/tracks/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-bold text-ink hover:border-brand-600 hover:text-brand-300"
          >
            View All 9 Tracks
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INTERVIEW_TRACKS.map((track) => (
            <Link
              key={track.slug}
              href={`/tracks/${track.slug}/`}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-brand-200">
                    {track.category}
                  </span>
                  <span className="font-mono text-xs text-ink-subtle">3 Levels</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-ink group-hover:text-brand-300">
                  {track.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{track.tagline}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-brand-300">
                <span>Practice {track.shortName} Questions</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#1B4634] px-6 py-12 text-center text-white shadow-card sm:px-12 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 font-mono text-xs font-semibold text-brand-200">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            1,240 COMPANY QUESTIONS • 31 COMPANIES • FREE
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to Practice Your Next Placement Interview Aloud?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Voice mocks, 31 company modes, 12 role modes and a timed exam IDE — everything free, right here, no signup.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/mock-interview/"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-brand-200"
            >
              Open Voice Mock
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href="/rubric/"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Inspect the 0–10 Scoring Rubric
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
