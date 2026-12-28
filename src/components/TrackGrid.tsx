"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INTERVIEW_TRACKS } from "@/data/tracks";
import { loadAttempts } from "@/lib/progress";

/** Track cards with a per-track progress ring (best score /10 from local attempts). */
export default function TrackGrid() {
  const [best, setBest] = useState<Record<string, number>>({});
  useEffect(() => {
    const map: Record<string, number> = {};
    for (const a of loadAttempts()) map[a.track] = Math.max(map[a.track] ?? 0, a.score);
    setBest(map);
  }, []);
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {INTERVIEW_TRACKS.map((track) => {
        const score = best[track.slug] ?? 0;
        const r = 26;
        const circ = 2 * Math.PI * r;
        return (
          <Link key={track.slug} href={`/tracks/${track.slug}/`} className="room-card group">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="room-chip">{track.category}</span>
                <h3 className="mt-3 text-lg font-extrabold">{track.name}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-75">{track.tagline}</p>
              </div>
              <svg width="64" height="64" viewBox="0 0 64 64" role="img"
                aria-label={score ? `Best score ${score.toFixed(1)} of 10` : "Not practised yet"}
                className="shrink-0 -rotate-90">
                <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="room-ring-track" />
                <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" strokeLinecap="round"
                  className="room-ring-fill" strokeDasharray={circ}
                  strokeDashoffset={circ - (circ * score) / 10} />
                <text x="32" y="36" textAnchor="middle" transform="rotate(90 32 32)"
                  className="room-ring-text">{score ? score.toFixed(1) : "–"}</text>
              </svg>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-4 text-xs font-bold">
              <span>Practice {track.shortName} Questions · 3 Levels</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
