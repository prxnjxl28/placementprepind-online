"use client";
import { useEffect, useMemo, useRef, useState } from "react";

export type SolveMode = "answer" | "code" | "mcq";

interface Draft {
  mode: SolveMode;
  answer: string;
  code: string;
  language: string;
  approach: string;
  testInput: string;
  expected: string;
  complexity: string;
  options: string[];
  selected: number | null;
  reasoning: string;
  verdict: "" | "correct" | "partial" | "wrong";
  revealed: boolean;
}

const emptyDraft = (mode: SolveMode): Draft => ({
  mode,
  answer: "",
  code: "",
  language: "Python",
  approach: "",
  testInput: "",
  expected: "",
  complexity: "",
  options: ["", "", "", ""],
  selected: null,
  reasoning: "",
  verdict: "",
  revealed: false,
});

/** Pick the workspace that matches how this question is actually tested. */
export function detectSolveMode(question: string, topic: string): SolveMode {
  const text = `${topic} ${question}`.toLowerCase();
  if (/\bmcq\b|multiple choice|predict (the )?output|output of|choose the correct|which of the following/.test(text)) return "mcq";
  if (
    /^(coding|advanced coding|sql|write (a |the )?(program|query|code|sql)|implement|design an? (lru|rate|url|autocomplete))/.test(question.toLowerCase()) ||
    /\bcoding\b|\bsql\b|pseudocode|machine coding|debugging|automata fix/.test(text)
  ) return "code";
  return "answer";
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (Math.imul(31, h) + value.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

const inputCls =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100";
const labelCls = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-subtle";

export default function SolveWorkspace({
  storageKey,
  question,
  topic,
  hint,
  onSolved,
}: {
  storageKey: string;
  question: string;
  topic: string;
  hint: string;
  onSolved?: () => void;
}) {
  const detected = useMemo(() => detectSolveMode(question, topic), [question, topic]);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(detected));
  const [loaded, setLoaded] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const key = `pp-solve-${storageKey}-${hash(question)}`;
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setDraft({ ...emptyDraft(detected), ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
    }, 300);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [draft, key, loaded]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const attempted =
    draft.answer.trim().length > 0 ||
    draft.code.trim().length > 0 ||
    draft.selected !== null ||
    draft.reasoning.trim().length > 0;
  const wordCount = draft.answer.trim() ? draft.answer.trim().split(/\s+/).length : 0;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const copyWork = async () => {
    const parts = [
      `Q: ${question}`,
      draft.approach.trim() && `Approach: ${draft.approach.trim()}`,
      draft.answer.trim() && `Answer:\n${draft.answer.trim()}`,
      draft.code.trim() && `Code (${draft.language}):\n${draft.code.trim()}`,
      draft.selected !== null && `MCQ choice: ${"ABCD"[draft.selected]}${draft.options[draft.selected] ? ` — ${draft.options[draft.selected]}` : ""}`,
      draft.reasoning.trim() && `Reasoning: ${draft.reasoning.trim()}`,
      draft.complexity.trim() && `Complexity: ${draft.complexity.trim()}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join("\n\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const clear = () => {
    setDraft(emptyDraft(detected));
    setSeconds(0);
    setRunning(false);
    try { localStorage.removeItem(key); } catch {}
  };

  const tabs: { id: SolveMode; label: string }[] = [
    { id: "answer", label: "Write answer" },
    { id: "code", label: "Code" },
    { id: "mcq", label: "MCQ" },
  ];

  return (
    <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-brand-200">
          Solve here <span className="font-semibold text-ink-subtle">· draft auto-saves on this device</span>
        </p>
        <div className="flex items-center gap-2 text-sm">
          <span className="rounded-lg bg-surface px-2 py-1 font-mono font-bold text-ink ring-1 ring-border" aria-label="Elapsed time">
            {mm}:{ss}
          </span>
          <button onClick={() => setRunning(!running)} className="rounded-lg border border-border bg-surface px-2.5 py-1 font-semibold hover:bg-brand-50">
            {running ? "Pause" : seconds ? "Resume" : "Start timer"}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Solve mode">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={draft.mode === t.id}
            onClick={() => set({ mode: t.id })}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${draft.mode === t.id ? "bg-brand-700 text-white" : "border border-border bg-surface hover:bg-brand-50"}`}
          >
            {t.label}
            {detected === t.id && <span className="ml-1.5 text-[10px] font-bold uppercase opacity-80">fits this Q</span>}
          </button>
        ))}
      </div>

      {draft.mode === "answer" && (
        <div className="mt-3">
          <label className={labelCls} htmlFor={`${key}-answer`}>Your answer — say it aloud, then write the structure</label>
          <textarea
            id={`${key}-answer`}
            value={draft.answer}
            onChange={(e) => set({ answer: e.target.value })}
            rows={6}
            placeholder={"Main point first…\n• Example / evidence\n• Trade-off or edge case\n• Closing line"}
            className={inputCls}
          />
          <p className="mt-1 text-xs text-ink-subtle">{wordCount} words · interview answers land best at 60–150 words</p>
        </div>
      )}

      {draft.mode === "code" && (
        <div className="mt-3 space-y-3">
          <div>
            <label className={labelCls} htmlFor={`${key}-approach`}>Approach before code</label>
            <input
              id={`${key}-approach`}
              value={draft.approach}
              onChange={(e) => set({ approach: e.target.value })}
              placeholder="Brute force → bottleneck → optimal idea in one line"
              className={inputCls}
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className={`${labelCls} mb-0`} htmlFor={`${key}-code`}>Your code</label>
              <select
                aria-label="Language"
                value={draft.language}
                onChange={(e) => set({ language: e.target.value })}
                className="rounded-lg border border-border bg-surface px-2 py-1 text-sm font-semibold"
              >
                {["Python", "Java", "C++", "JavaScript", "TypeScript", "SQL", "Pseudocode"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <textarea
              id={`${key}-code`}
              value={draft.code}
              onChange={(e) => set({ code: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== "Tab") return;
                e.preventDefault();
                const el = e.currentTarget;
                const next = draft.code.slice(0, el.selectionStart) + "  " + draft.code.slice(el.selectionEnd);
                set({ code: next });
                requestAnimationFrame(() => el.setSelectionRange(el.selectionStart + 2, el.selectionStart + 2));
              }}
              rows={10}
              spellCheck={false}
              placeholder="// Write it like the test: handle empty / single / duplicate inputs"
              className={`${inputCls} bg-[#0B1F17] font-mono text-[#FAF7F1] placeholder:text-[#FAF7F1]/40`}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className={labelCls} htmlFor={`${key}-input`}>Dry-run input</label>
              <input id={`${key}-input`} value={draft.testInput} onChange={(e) => set({ testInput: e.target.value })} placeholder="e.g. [2,7,11], target 9" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor={`${key}-expected`}>Expected output</label>
              <input id={`${key}-expected`} value={draft.expected} onChange={(e) => set({ expected: e.target.value })} placeholder="e.g. [0,1]" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor={`${key}-complexity`}>Complexity</label>
              <input id={`${key}-complexity`} value={draft.complexity} onChange={(e) => set({ complexity: e.target.value })} placeholder="Time O(n) · Space O(n)" className={inputCls} />
            </div>
          </div>
          <p className="text-xs text-ink-subtle">Trace your code on the dry-run input by hand — that is the check interviewers watch. No fake “run” button here.</p>
        </div>
      )}

      {draft.mode === "mcq" && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-ink-muted">
            Fill the options as they appear in your test pattern (or the choices you are torn between), pick one, then check yourself against the approach below.
          </p>
          {draft.options.map((option, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                onClick={() => set({ selected: i })}
                aria-pressed={draft.selected === i}
                aria-label={`Choose option ${"ABCD"[i]}`}
                className={`h-9 w-9 shrink-0 rounded-full text-sm font-bold ${draft.selected === i ? "bg-brand-700 text-white" : "border border-border bg-surface hover:bg-brand-50"}`}
              >
                {"ABCD"[i]}
              </button>
              <input
                value={option}
                onChange={(e) => {
                  const options = [...draft.options];
                  options[i] = e.target.value;
                  set({ options });
                }}
                placeholder={`Option ${"ABCD"[i]}`}
                aria-label={`Option ${"ABCD"[i]} text`}
                className={inputCls}
              />
            </div>
          ))}
          <div>
            <label className={labelCls} htmlFor={`${key}-reasoning`}>Why this option? (eliminate the others)</label>
            <textarea
              id={`${key}-reasoning`}
              value={draft.reasoning}
              onChange={(e) => set({ reasoning: e.target.value })}
              rows={3}
              placeholder="A is wrong because… B fits because…"
              className={inputCls}
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => set({ revealed: !draft.revealed })}
          className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800"
        >
          {draft.revealed ? "Hide approach" : attempted ? "Check against approach" : "Reveal approach"}
        </button>
        <button onClick={copyWork} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-brand-50">
          {copied ? "Copied ✓" : "Copy my work"}
        </button>
        <button onClick={clear} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-brand-50">
          Clear draft
        </button>
      </div>

      {draft.revealed && (
        <div className="mt-3 rounded-xl bg-surface p-3 ring-1 ring-border">
          <p className="text-sm text-ink"><span className="font-bold">Model approach:</span> {hint}</p>
          <p className="mt-2 text-xs font-bold uppercase tracking-wide text-ink-subtle">Honest self-check</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {([
              ["correct", "✓ Got it"],
              ["partial", "◐ Partly"],
              ["wrong", "✗ Missed it"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                onClick={() => {
                  set({ verdict: value });
                  if (value === "correct") onSolved?.();
                }}
                aria-pressed={draft.verdict === value}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${draft.verdict === value ? "bg-brand-700 text-white" : "border border-border hover:bg-brand-50"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {draft.verdict === "correct" && <p className="mt-2 text-sm font-semibold text-brand-200">Marked practised. Next question.</p>}
          {draft.verdict === "partial" && <p className="mt-2 text-sm text-ink-muted">Rewrite the missing piece above, then check again.</p>}
          {draft.verdict === "wrong" && <p className="mt-2 text-sm text-ink-muted">No mark yet — redo it from the approach, aloud, before moving on.</p>}
        </div>
      )}
    </div>
  );
}
