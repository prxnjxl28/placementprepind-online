import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mic, Sparkles, Layers } from "lucide-react";
import { buildPageMetadata, getSoftwareApplicationJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { MockInterviewSimulator } from "@/components/MockInterviewSimulator";
import ProgressStrip from "@/components/ProgressStrip";
import CompanyRing from "@/components/CompanyRing";
import ModePicker from "@/components/ModePicker";
import TrackGrid from "@/components/TrackGrid";
import { APTITUDE_BANK } from "@/data/aptitude";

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
  { value: "1,550", label: "Sourced company questions across 31 companies hiring in India" },
  { value: "31 + 12", label: "Company modes and role modes, Easy / Medium / Hard" },
  { value: "0–10", label: "Schema-validated rubric (Accuracy, Depth, Clarity)" },
  { value: "₹0 Free", label: "Browser-only practice with typed-answer fallback" },
];

const MODES = [
  {
    title: "Company Modes — 31 big companies hiring in India",
    body: "TCS, Infosys, Amazon, Microsoft, Flipkart, Goldman Sachs and more: interview rounds, focus areas and a practice question bank with hints for each company.",
    href: "/companies/", cta: "Pick your company",
  },
  {
    title: "Role Modes — practice by job role",
    body: "SDE, frontend, backend, data analyst, QA/SDET, DevOps, APM and more: what each role actually tests, how its rounds run, and a question bank with hints.",
    href: "/roles/", cta: "Pick your role",
  },
  {
    title: "Aptitude — Quant, Logical & Verbal for the OA round",
    body: `TCS NQT, Infosys, Wipro and Accenture filter on aptitude first. ${APTITUDE_BANK.length} original questions with explanations, a formula cheat-sheet, and an OA timed mode with a sectional countdown.`,
    href: "/aptitude/", cta: "Start an aptitude test",
  },
  {
    title: "Daily Quiz — 10 questions, same set for everyone",
    body: "Five aptitude plus five technical MCQ every day, instant explanations, a streak to defend and a score grid to share. A fresh set unlocks at midnight IST — five minutes a day, no signup.",
    href: "/daily-quiz/", cta: "Play today's quiz",
  },
];

export default function HomePage() {
  return (
    <div className="room">
      <JsonLd data={getSoftwareApplicationJsonLd()} />

      {/* Live question hero */}
      <section className="room-hero">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pt-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PLACEMENTPREP INDIA • FREE VOICE MOCKS</span>
              <span className="hidden sm:inline">• Built for Indian Campus Placements</span>
            </div>
            <h1 className="mt-6 text-4xl tracking-tight sm:text-5xl lg:text-6xl">
              Practise your placement interview out loud.
            </h1>
            <p className="mt-3 text-base font-semibold opacity-90 sm:text-lg">Free voice mock interviews with a 0-10 score.</p>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed opacity-85 sm:text-lg">
              Free, in 2 minutes. Coding puzzles train silent typing. Real campus interviews test thinking aloud under
              pressure. Practice autonomous <strong>voice-based AI mock interviews</strong> across 9
              CS &amp; HR tracks with resume-aware follow-ups and a transparent 0–10 scoring rubric —
              free in your browser.
            </p>
            <Link href="/mock-interview/"
              className="mt-7 inline-flex items-center gap-2 rounded-full border-2 border-current bg-transparent px-7 py-4 text-base font-extrabold">
              <Mic className="h-5 w-5" aria-hidden="true" />
              Start a free mock interview
            </Link>
          </div>

          {/* Live demo = the room itself */}
          <div className="mt-10" aria-labelledby="demo-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider opacity-70">HANDS-ON PREVIEW</p>
                <h2 id="demo-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  Test Your Spoken Clarity in 60 Seconds
                </h2>
              </div>
              <Link href="/mock-interview/" className="inline-flex items-center gap-1 text-sm font-bold underline-offset-4 hover:underline">
                Open full-screen simulator <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <MockInterviewSimulator compact />
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KEY_STATS.map((stat) => (
              <div key={stat.value} className="rounded-2xl border border-white/20 p-5">
                <div className="font-mono text-2xl font-extrabold">{stat.value}</div>
                <p className="mt-1.5 text-xs font-medium leading-relaxed opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProgressStrip />

      {/* One searchable picker: companies + roles */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="picker-heading">
        <h2 id="picker-heading" className="text-2xl font-extrabold sm:text-3xl">Pick your company or role</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-75">
          Company Modes and Role Modes in one place — search, tap, practise.
        </p>
        <div className="mt-6"><ModePicker /></div>
        <CompanyRing />
      </section>

      {/* Tracks below the demo */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="tracks-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider opacity-70">9 BUILT-IN PLACEMENT DOMAINS</p>
            <h2 id="tracks-heading" className="mt-2 text-3xl font-extrabold tracking-tight">
              Dedicated Technical &amp; HR Interview Tracks
            </h2>
            <p className="mt-2 text-base opacity-75">
              Each track includes Beginner, Intermediate, and Advanced difficulty levels, adaptive
              follow-up questions, and domain-anchored scoring criteria.
            </p>
          </div>
          <Link href="/tracks/" className="inline-flex items-center gap-1.5 rounded-xl border border-current/25 px-4 py-2.5 text-sm font-bold">
            View All 9 Tracks <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <TrackGrid />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {MODES.map((m) => (
            <div key={m.href} className="room-card">
              <h2 className="text-xl font-extrabold">{m.title}</h2>
              <p className="mt-2 text-sm leading-relaxed opacity-75">{m.body}</p>
              <Link href={m.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
                {m.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl px-6 py-12 text-center text-[#F7FAF8] sm:px-12" style={{ background: "#084C38" }}>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 font-mono text-xs font-semibold">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            1,550 COMPANY QUESTIONS • 31 COMPANIES • FREE
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to Practice Your Next Placement Interview Aloud?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-85 sm:text-base">
            Voice mocks, 31 company modes, 12 role modes and a timed exam IDE — everything free, right here, no signup.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="/mock-interview/" style={{color:"#084C38"}} className="room-action inline-flex text-[#084C38] items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold">
              Open Voice Mock <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link href="/rubric/" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-bold">
              Inspect the 0–10 Scoring Rubric
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
