"use client";

export type Difficulty = "All" | "Easy" | "Medium" | "Hard";
export const DIFFICULTIES: Difficulty[] = ["All", "Easy", "Medium", "Hard"];

/** Role/track data uses Beginner/Intermediate/Advanced — show one language everywhere. */
export const toDifficulty = (level: string): Exclude<Difficulty, "All"> =>
  level === "Beginner" || level === "Easy"
    ? "Easy"
    : level === "Advanced" || level === "Hard"
      ? "Hard"
      : "Medium";

const hint: Record<Difficulty, string> = {
  All: "Mixed set",
  Easy: "Warm up",
  Medium: "Real test level",
  Hard: "Stretch",
};

export default function DifficultySelect({
  value,
  onChange,
  counts,
  label = "Choose difficulty before you start",
}: {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
  counts: Record<Difficulty, number>;
  label?: string;
}) {
  return (
    <div className="mb-4 rounded-2xl border border-border bg-canvas p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-ink-subtle">{label}</p>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={label}>
        {DIFFICULTIES.map((d) => {
          const n = counts[d];
          const active = value === d;
          return (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={n === 0}
              onClick={() => onChange(d)}
              className={`rounded-xl px-2 py-2 text-center transition disabled:cursor-not-allowed disabled:opacity-40 ${
                active
                  ? "bg-brand-700 text-white shadow-soft"
                  : "border border-border bg-surface hover:border-brand-700"
              }`}
            >
              <span className="block text-sm font-bold">{d}</span>
              <span className={`block text-[11px] ${active ? "text-brand-100" : "text-ink-subtle"}`}>
                {n} Qs · {hint[d]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
