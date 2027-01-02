import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mic, Layers } from "lucide-react";
import { buildPageMetadata, getSoftwareApplicationJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { MockInterviewSimulator } from "@/components/MockInterviewSimulator";
import ProgressStrip from "@/components/ProgressStrip";
import ModePicker from "@/components/ModePicker";
import TrackGrid from "@/components/TrackGrid";
import { APTITUDE_BANK } from "@/data/aptitude";
import { TOTAL_QUESTION_COUNT_LABEL } from "@/lib/question-count";
import Reveal from "@/components/Reveal";

export const metadata = buildPageMetadata({
  title: "Free Voice Mock Interviews for Indian Campus Placements",
  description:
    "Crack Indian campus placements with free spoken mock interviews on PlacementPrep India. 9 CS & HR tracks and a transparent 0–10 rubric. AI scoring runs when the AI service is available; otherwise clearly labelled keyword-based practice feedback runs in your browser.",
  path: "/",
  keywords: [
    "free AI mock interview India",
    "campus placement preparation website",
    "voice mock interview for B.Tech students",
    "PlacementPrep placementprepind",
  ],
});

const KEY_STATS = [
  { value: TOTAL_QUESTION_COUNT_LABEL, label: "Questions across 31 companies, roles & tracks" },
  { value: "31 + 12", label: "Company + role modes" },
  { value: "0–10", label: "Accuracy · Depth · Clarity score" },
  { value: "₹0 Free", label: "Free, no signup" },
];

const MODES = [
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

      {/* Clean product hero */}
      <section className="room-hero">
        <div className="mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="mx-auto max-w-3xl text-center lg:mx-0 lg:text-left">
            <p className="pp-rise text-sm font-semibold tracking-wide opacity-80">
              PlacementPrep India · Free voice mock interviews
            </p>
            <h1 className="pp-rise pp-rise-1 mt-5 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Practise your placement interview out loud.
            </h1>
            <p className="pp-rise pp-rise-2 mx-auto mt-6 max-w-xl text-lg lg:mx-0 leading-relaxed opacity-85">
              Speak your answer, get a clear 0–10 score on accuracy, depth and clarity —
              free in your browser, no signup.
            </p>
            <p className="pp-rise pp-rise-2 mx-auto mt-3 max-w-xl text-sm lg:mx-0 leading-relaxed opacity-75">
              AI scoring and transcription run only when the AI service is configured and available. Otherwise you get clearly labelled keyword-based practice feedback in your browser — never presented as AI evaluation.
            </p>
            <div className="pp-rise pp-rise-3 mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link href="/mock-interview/"
                className="room-action pp-cta inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-semibold">
                <Mic className="h-5 w-5" aria-hidden="true" />
                Start Free Mock Interview
              </Link>
              <Link href="/companies/"
                className="pp-cta-ghost inline-flex items-center gap-2 rounded-full border border-white/35 px-7 py-4 text-base font-semibold">
                Explore Companies <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="pp-rise pp-rise-4 mt-5 text-sm opacity-70">2 minutes · Voice or typed · Built for Indian campus placements</p>

          </div>
          <div className="pp-rise pp-rise-3 pp-hero-visual mx-auto w-full max-w-md p-6 sm:p-7" role="img" aria-label="Sample score report: accuracy, depth and clarity rings with a live voice waveform">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Sample score report</p>
              <span className="room-chip">Sample</span>
            </div>
            <div className="pp-hero-wave mt-6" aria-hidden="true">
              {[38,62,45,80,55,95,70,48,88,60,100,52,76,42,84,58,92,66,44,72].map((h,i)=>(
                <span key={i} style={{height:`${h}%`,animationDelay:`${i*70}ms`}} />
              ))}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[{l:"Accuracy",v:8.2},{l:"Depth",v:7.4},{l:"Clarity",v:8.8}].map((r)=>{
                const c=2*Math.PI*30;
                return (
                  <div key={r.l}>
                    <svg className="pp-ring mx-auto" width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
                      <circle className="pp-ring-track" cx="38" cy="38" r="30" />
                      <circle className="pp-ring-fill" cx="38" cy="38" r="30" strokeDasharray={c} strokeDashoffset={c*(1-r.v/10)} />
                    </svg>
                    <p className="-mt-12 text-base font-semibold">{r.v.toFixed(1)}</p>
                    <p className="mt-6 text-xs opacity-75">{r.l} / 10</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-5 border-t border-white/15 pt-4 text-sm leading-relaxed opacity-85">
              “Strong structure. Add one concrete example to lift depth.” — sample feedback wording; your report is labelled AI scoring or keyword-based practice feedback, whichever actually ran.
            </p>
          </div>
          </div>

          <dl className="pp-rise pp-rise-5 mx-auto mt-16 grid w-full max-w-4xl grid-cols-2 gap-x-6 gap-y-8 border-t border-white/15 pt-8 text-center lg:grid-cols-4">
            {KEY_STATS.map((stat) => (
              <div key={stat.value} className="flex flex-col">
                <dt className="order-2 mt-1 block text-xs leading-relaxed opacity-70">{stat.label}</dt>
                <dd className="order-1 text-3xl font-semibold tracking-tight">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Interactive demo, below the hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="demo-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold opacity-60">Interactive demo</p>
            <h2 id="demo-heading" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Try one question right here
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed opacity-75">
              This is the real simulator, embedded. Pick a track, answer out loud or type, and see your score. AI scoring and transcription run only when the AI service is configured and available. Otherwise you get clearly labelled keyword-based practice feedback in your browser — never presented as AI evaluation.
            </p>
          </div>
          <Link href="/mock-interview/" className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
            Open full-screen simulator <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <Reveal><MockInterviewSimulator compact rotateDemo /></Reveal>
      </section>

      <ProgressStrip />

      {/* One searchable picker: companies + roles */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="picker-heading">
        <h2 id="picker-heading" className="text-2xl font-semibold sm:text-3xl">Pick your company or role</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-75">
          Company Modes and Role Modes in one place — search, tap, practise.
        </p>
        <Reveal><div className="mt-6"><ModePicker /></div></Reveal>
      </section>

      {/* Tracks below the demo */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="tracks-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-semibold text-sm opacity-70">9 placement domains</p>
            <h2 id="tracks-heading" className="mt-2 text-3xl font-semibold tracking-tight">
              Dedicated Technical &amp; HR Interview Tracks
            </h2>
            <p className="mt-2 text-base opacity-75">
              Each track includes Beginner, Intermediate, and Advanced difficulty levels, adaptive
              follow-up questions, and domain-anchored scoring criteria.
            </p>
          </div>
          <Link href="/tracks/" className="inline-flex items-center gap-1.5 rounded-xl border border-current/25 px-4 py-2.5 text-sm font-semibold">
            View All 9 Tracks <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <Reveal><TrackGrid /></Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {MODES.map((m) => (
            <div key={m.href} className="room-card pp-mode-card">
              <h2 className="text-xl font-semibold">{m.title}</h2>
              <p className="mt-2 text-sm leading-relaxed opacity-75">{m.body}</p>
              <Link href={m.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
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
            {TOTAL_QUESTION_COUNT_LABEL} QUESTIONS • 31 COMPANIES • FREE
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to Practice Your Next Placement Interview Aloud?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-85 sm:text-base">
            Voice mocks, 31 company modes, 12 role modes and a timed exam IDE — everything free, right here, no signup.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="/mock-interview/" style={{color:"#084C38"}} className="room-action inline-flex text-[#084C38] items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              Open Voice Mock <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link href="/rubric/" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold">
              Inspect the 0–10 Scoring Rubric
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
