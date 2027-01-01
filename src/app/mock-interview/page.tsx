import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Mic, Keyboard } from "lucide-react";
import {
  buildPageMetadata,
  getBreadcrumbJsonLd,
} from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { MockInterviewSimulator } from "@/components/MockInterviewSimulator";
import MicSupportNotice from "@/components/MicSupportNotice";

export const metadata = buildPageMetadata({
  title: "Free Online Voice & Text Mock Interview Simulator",
  description:
    "Run a free browser-based spoken or typed mock interview right now on PlacementPrep India, with instant 0–10 rubric feedback. AI scoring and transcription run only when the AI service is configured and available; otherwise clearly labelled keyword-based practice feedback runs in your browser.",
  path: "/mock-interview/",
  keywords: [
    "free online mock interview simulator",
    "voice AI mock interview browser",
    "practice technical interview aloud free",
  ],
});

export default function MockInterviewPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Free Mock Simulator", path: "/mock-interview/" },
        ])}
      />

      <section className="border-b border-border bg-dot-grid py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">
              Home
            </Link>{" "}
            / <span className="text-ink">Free Mock Simulator</span>
          </nav>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#084C38] sm:text-5xl">
            Free Voice &amp; Text Mock Interview Simulator
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-muted">
            Practice thinking aloud across all 9 campus-placement domains right in your browser.
            Record your answer for AI transcription (typed fallback always available), edit the
            transcript, then get a 0–10 score with feedback.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs font-semibold text-ink">
              <Mic className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              Works on Chrome, Safari &amp; iPhone
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs font-semibold text-ink">
              <Keyboard className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              100% Keyboard Typed-Answer Fallback
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
              Audio Sent for Transcription, Not Stored by Us
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <MicSupportNotice />
        <MockInterviewSimulator />

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-brand-200">
              Track your streak and scores
            </h2>
            <p className="mt-1 text-sm text-brand-200">
              Every mock you finish feeds your dashboard — streak, best score and recent attempts, saved privately on this device.
            </p>
          </div>
          <a
            href="/dashboard/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
          >
            See Your Dashboard
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
