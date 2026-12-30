import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import DailyQuizFlow from "@/components/DailyQuizFlow";

export const metadata = buildPageMetadata({
  title: "Daily Quiz — 10 Placement Questions Every Day",
  description:
    "A free daily quiz for Indian campus placements: 10 questions a day (aptitude + technical MCQ), the same set for everyone, instant explanations, a streak to defend and a shareable score. New set at midnight IST.",
  path: "/daily-quiz/",
  keywords: [
    "daily quiz placement preparation",
    "daily aptitude quiz India",
    "placement MCQ daily practice",
    "campus placement daily questions",
  ],
});

const HOW_IT_WORKS = [
  {
    title: "Same set for everyone",
    body: "Today's 10 questions are picked from the date itself, so you and your friends get identical questions — scores are directly comparable, no luck of the draw.",
  },
  {
    title: "One attempt, honest score",
    body: "Each answer locks the moment you pick it and the explanation shows right away. Your first score is the day's score; revisiting shows your result and full review.",
  },
  {
    title: "Streak resets at midnight IST",
    body: "Play every day to grow your streak. A fresh set unlocks at 12:00 AM IST, and your streak and history are saved on this device — no signup needed.",
  },
];

export default function DailyQuizPage() {
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Daily Quiz", path: "/daily-quiz/" }])} />

      <section className="border-b border-border bg-dot-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Daily Quiz</span>
          </nav>
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" /> 10 QUESTIONS · NEW SET DAILY · FREE
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">Daily Quiz</h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Five minutes a day keeps OA season from ambushing you. Ten questions —
              aptitude plus technical MCQ — the same set for everyone today, instant
              explanations, a streak to defend, and a score grid worth sharing.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <DailyQuizFlow />
        <p className="mt-4 text-xs leading-relaxed text-ink-subtle">
          Questions are original practice items from the PlacementPrep aptitude and MCQ banks,
          modelled on the topic patterns campus OAs publicly test — not leaked or copied exam
          questions. Streak and history live in this browser; clearing site data resets them.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-ink">How the Daily Quiz works</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
              <p className="font-bold text-ink">{item.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-ink">Done for today? Keep going</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link
            href="/aptitude/"
            className="group rounded-2xl border border-border bg-surface p-5 shadow-soft transition hover:border-brand-700"
          >
            <p className="font-bold text-ink group-hover:text-brand-300">
              Aptitude tests <ArrowRight className="inline h-4 w-4" aria-hidden="true" />
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Full Quant, Logical and Verbal sets with an OA timed mode and formula cheat-sheet.
            </p>
          </Link>
          <Link
            href="/companies/"
            className="group rounded-2xl border border-border bg-surface p-5 shadow-soft transition hover:border-brand-700"
          >
            <p className="font-bold text-ink group-hover:text-brand-300">
              Company Modes <ArrowRight className="inline h-4 w-4" aria-hidden="true" />
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Prepare or test yourself company by company — TCS, Infosys, Amazon and 28 more.
            </p>
          </Link>
        </div>
      </section>
    </>
  );
}
