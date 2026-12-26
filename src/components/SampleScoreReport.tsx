/**
 * Honest social proof: a clearly-labelled SAMPLE report instead of
 * invented user counts or testimonials. Swap in a real (consented)
 * report when one exists.
 */
const ROWS: Array<[string, number, string]> = [
  ["Correctness", 8, "Right approach, one edge case missed"],
  ["Depth", 7, "Explained trade-offs when pushed"],
  ["Structure", 8, "Clear STAR flow, tight examples"],
  ["Communication", 9, "Confident pace, minimal filler"],
];

export default function SampleScoreReport() {
  return (
    <section aria-label="Sample score report" className="mx-auto max-w-2xl px-4 py-10">
      <h2 className="text-center text-2xl font-bold">This is the feedback you get</h2>
      <p className="mt-1 text-center text-sm text-neutral-500">Sample report — yours is generated per answer.</p>
      <div className="mt-6 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">DSA mock · Level 2</span>
          <span className="text-3xl font-bold text-emerald-400">8.0<span className="text-base text-neutral-400">/10</span></span>
        </div>
        <ul className="mt-4 space-y-3">
          {ROWS.map(([label, score, note]) => (
            <li key={label}>
              <div className="flex justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span>{score}/10</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-neutral-800 dark:bg-neutral-800">
                <div className="h-2 rounded-full bg-emerald-9500" style={{ width: `${score * 10}%` }} />
              </div>
              <p className="mt-1 text-sm text-neutral-500">{note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
