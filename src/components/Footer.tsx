import Link from "next/link";
import { Mic, ArrowUpRight, ShieldCheck } from "lucide-react";
import { INTERVIEW_TRACKS } from "@/data/tracks";
import { PREP_GUIDES } from "@/data/guides";
import { SITE_CONFIG } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 bg-[#0B1F17] text-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-[#0B1F17]">
                <Mic className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-xl font-semibold tracking-tight text-white">
                  PlacementPrep <span className="italic text-brand-200">India</span>
                </span>
                <span className="text-[11px] text-emerald-200/60">
                  Free voice mocks
                </span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-emerald-100/70">
              Free, browser-based voice mock interviews with a transparent 0–10 rubric built for
              Indian campus placements. AI scoring and transcription run only when the AI service
              is configured and available; otherwise clearly labelled keyword-based practice
              feedback runs in your browser.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-emerald-100/90">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              DPDP Act 2023 Privacy-First • Zero Audio Stored
            </div>
          </div>

          {/* 9 Interview Tracks Silo */}
          <div>
            <h2 className="text-[11px] font-bold text-brand-200/80">
              9 Placement Tracks
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {INTERVIEW_TRACKS.map((track) => (
                <li key={track.slug}>
                  <Link
                    href={`/tracks/${track.slug}/`}
                    className="text-emerald-100/70 transition-colors hover:text-white"
                  >
                    {track.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Prep Guides Silo */}
          <div>
            <h2 className="text-[11px] font-bold text-brand-200/80">
              Placement Guides
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {PREP_GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={`/guides/${guide.slug}/`}
                    className="text-emerald-100/70 transition-colors hover:text-white"
                  >
                    {guide.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform & Links */}
          <div>
            <h2 className="text-[11px] font-bold text-brand-200/80">
              Platform &amp; Capstone
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/mock-interview/" className="text-emerald-100/70 transition-colors hover:text-white">
                  Free Voice &amp; Text Simulator
                </Link>
              </li>
              <li>
                <Link href="/rubric/" className="text-emerald-100/70 transition-colors hover:text-white">
                  0–10 Scoring Rubric
                </Link>
              </li>
              <li>
                <Link href="/compare/" className="text-emerald-100/70 transition-colors hover:text-white">
                  Compare Platforms
                </Link>
              </li>
              <li>
                <Link href="/about/" className="text-emerald-100/70 transition-colors hover:text-white">
                  About &amp; Team
                </Link>
              </li>
              <li>
                <Link href="/privacy/" className="text-emerald-100/70 transition-colors hover:text-white">
                  Privacy &amp; DPDP Act 2023
                </Link>
              </li>
              <li>
                <Link href="/terms/" className="text-emerald-100/70 transition-colors hover:text-white">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="text-emerald-100/70 transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li className="pt-1">
                <a
                  href="/mock-interview/"
                  className="inline-flex items-center gap-1 font-semibold text-brand-200 hover:text-white hover:underline"
                >
                  Voice Mock
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-100/70 transition-colors hover:text-white"
                >
                  GitHub Repository
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-emerald-100/50 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} PlacementPrep India ({SITE_CONFIG.domain}) • B.Tech CSE Capstone Project (Arshit Anand, Pranjal Kumar, Sumit Yadav).
          </p>
          <p>
            Scores are formative coaching feedback, not automated hiring decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
