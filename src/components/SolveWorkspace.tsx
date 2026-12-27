"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Play, Pause, RotateCcw, Maximize, ShieldCheck, ShieldAlert,
  FileCode2, PenLine, ListChecks, Eye, EyeOff, Copy, Trash2,
  Check, X, Timer, TerminalSquare, ChevronDown,
} from "lucide-react";
import { findMcq } from "@/data/mcq-bank";
import { trackEvent } from "@/lib/analytics";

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
  mcqChecked: boolean;
}

const emptyDraft = (mode: SolveMode): Draft => ({
  mode, answer: "", code: "", language: "Python", approach: "",
  testInput: "", expected: "", complexity: "",
  options: ["", "", "", ""], selected: null, reasoning: "",
  verdict: "", revealed: false, mcqChecked: false,
});

/** Pick the ONE workspace that matches how this question is actually tested.
 *  Essay/writing, viva and explain questions never get a code editor;
 *  only explicit coding/SQL/DSA-imperative questions do. */
export function detectSolveMode(question: string, topic: string): SolveMode {
  const q = question.toLowerCase();
  const t = topic.toLowerCase();
  const text = `${t} ${q}`;
  // Writing first — an essay about AI/jobs is still an essay.
  if (/essay|written english|email writing|letter writing|pr[ée]cis|paragraph writing|story writing|write (an? )?(essay|email|letter|paragraph|story)/.test(text)) return "answer";
  // Viva = speak/explain, even when the topic is coding.
  if (/\bviva\b/.test(text)) return "answer";
  // Explicit coding/SQL prompts.
  if (/^(coding|advanced coding|machine coding|live coding|coderpad|sql|rapid sql)\b/.test(q)) return "code";
  if (/^write (sql|a query|the query|a program|code)\b|write (the |a )?query (to|for)|implement (a|an|the)\b|design an? (lru|rate limiter|url shortener|autocomplete)/.test(q)) return "code";
  // Explicit MCQ only — no invented options for ordinary questions.
  if (/\bmcq\b|multiple choice|choose the correct|which of the following/.test(text)) return "mcq";
  // Explain/describe/why questions are answered in words, whatever the topic.
  if (/^(explain|describe|what|why|how|when|difference|compare|walk me|tell me|discuss)\b/.test(q)) return "answer";
  // DSA-topic imperative problems (role modes) are coding problems.
  if (
    /\b(dsa|arrays?|strings?|linked list|trees?|graphs?|dp|dynamic programming|sliding window|two pointers|binary search|heap|stack|queue|recursion|greedy|sorting|hashmap|hashset|bit manipulation|matrix|backtracking|intervals?)\b/.test(t) &&
    /^(find|given|design|detect|reverse|count|print|check|merge|sort|return|compute|implement|write|given an?)\b/.test(q)
  ) return "code";
  return "answer";
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (Math.imul(31, h) + value.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

const LANG_EXT: Record<string, string> = {
  Python: "py", JavaScript: "js", TypeScript: "ts", Java: "java",
  "C++": "cpp", SQL: "sql", Pseudocode: "txt",
};
const RUNNABLE = new Set(["Python", "JavaScript"]);

type RunState =
  | { kind: "idle" }
  | { kind: "running"; note: string }
  | { kind: "done"; stdout: string; error: string; ms: number; pass: boolean | null };

/** Run JavaScript in a throwaway Worker: real execution, hard 3s timeout. */
function runJavaScript(code: string, stdin: string): Promise<{ stdout: string; error: string }> {
  return new Promise((resolve) => {
    const src = `
      const lines = ${JSON.stringify(stdin)}.split("\\n"); let li = 0;
      const out = [];
      const fmt = (v) => typeof v === "string" ? v : JSON.stringify(v);
      console.log = (...a) => out.push(a.map(fmt).join(" "));
      console.error = console.log;
      const stdin = ${JSON.stringify(stdin)};
      const readline = () => (li < lines.length ? lines[li++] : "");
      const input = readline;
      try { eval(${JSON.stringify(code)}); postMessage({ stdout: out.join("\\n"), error: "" }); }
      catch (e) { postMessage({ stdout: out.join("\\n"), error: String(e && e.message || e) }); }
    `;
    const worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
    const timer = setTimeout(() => { worker.terminate(); resolve({ stdout: "", error: "Time limit exceeded (3s) — check for an infinite loop." }); }, 3000);
    worker.onmessage = (e) => { clearTimeout(timer); worker.terminate(); resolve(e.data); };
    worker.onerror = (e) => { clearTimeout(timer); worker.terminate(); resolve({ stdout: "", error: e.message || "Runtime error" }); };
  });
}

interface PyodideLike {
  setStdout(o: { batched: (t: string) => void }): void;
  setStderr(o: { batched: (t: string) => void }): void;
  setStdin(o: { stdin: () => string | null }): void;
  runPythonAsync(code: string): Promise<unknown>;
}
declare global { interface Window { loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideLike>; __ppPyodide?: Promise<PyodideLike> } }

/** Run Python via Pyodide (CPython in WASM), lazy-loaded only on first Run. */
async function runPython(code: string, stdin: string, onNote: (n: string) => void): Promise<{ stdout: string; error: string }> {
  if (!window.__ppPyodide) {
    onNote("Loading Python runtime (first run only)…");
    await new Promise<void>((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
      s.onload = () => res(); s.onerror = () => rej(new Error("Could not load the Python runtime. Check your connection."));
      document.head.appendChild(s);
    });
    window.__ppPyodide = window.loadPyodide!({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
  }
  const py = await window.__ppPyodide;
  onNote("Running…");
  let stdout = "";
  py.setStdout({ batched: (t: string) => { stdout += t + "\n"; } });
  py.setStderr({ batched: (t: string) => { stdout += t + "\n"; } });
  const lines = stdin.split("\n"); let li = 0;
  py.setStdin({ stdin: () => (li < lines.length ? lines[li++] + "\n" : null) });
  try {
    await py.runPythonAsync(code);
    return { stdout: stdout.replace(/\n$/, ""), error: "" };
  } catch (e) {
    return { stdout: stdout.replace(/\n$/, ""), error: String(e instanceof Error ? e.message : e).trim().split("\n").slice(-3).join("\n") };
  }
}

export default function SolveWorkspace({
  storageKey, question, topic, hint, onSolved,
}: {
  storageKey: string; question: string; topic: string; hint: string; onSolved?: () => void;
}) {
  const detected = useMemo(() => detectSolveMode(question, topic), [question, topic]);
  const mcq = useMemo(() => (detected === "mcq" ? findMcq(question) : null), [detected, question]);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(detected));
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [run, setRun] = useState<RunState>({ kind: "idle" });
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const [benchOpen, setBenchOpen] = useState(false);
  // Exam clock: countdown, like the real test.
  const [duration, setDuration] = useState(20 * 60);
  const [left, setLeft] = useState(20 * 60);
  const [running, setRunning] = useState(false);
  // Integrity: paste blocks + tab switches while the clock runs.
  const [pasteBlocks, setPasteBlocks] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [notice, setNotice] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const key = `pp-solve-${storageKey}-${hash(question)}`;
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // Mode always follows the question type — a stale saved mode must
      // never reopen an essay question inside the code editor.
      if (raw) setDraft({ ...emptyDraft(detected), ...JSON.parse(raw), mode: detected });
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {}
    }, 400);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [draft, key, loaded]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => {
      if (s <= 1) { setRunning(false); setNotice("Time up. Check your answer against the approach below."); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden && running) {
        setTabSwitches((n) => n + 1);
        setNotice("Tab switch recorded — in the real test this can end your attempt.");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [running]);

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const attempted = draft.answer.trim().length > 0 || draft.code.trim().length > 0 || draft.selected !== null;
  const wordCount = draft.answer.trim() ? draft.answer.trim().split(/\s+/).length : 0;
  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const lineCount = Math.max(14, draft.code.split("\n").length);
  const warnings = pasteBlocks + tabSwitches;

  const blockPaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    setPasteBlocks((n) => n + 1);
    setNotice("Paste is disabled in exam mode — type it like the real test.");
  }, []);

  const doRun = async () => {
    if (!RUNNABLE.has(draft.language) || run.kind === "running") return;
    const t0 = performance.now();
    setRun({ kind: "running", note: "Running…" });
    try {
      const res = draft.language === "JavaScript"
        ? await runJavaScript(draft.code, draft.testInput)
        : await runPython(draft.code, draft.testInput, (note) => setRun({ kind: "running", note }));
      const pass = draft.expected.trim()
        ? res.stdout.trim() === draft.expected.trim() && !res.error
        : null;
      setRun({ kind: "done", stdout: res.stdout, error: res.error, ms: Math.round(performance.now() - t0), pass });
    } catch (e) {
      setRun({ kind: "done", stdout: "", error: String(e instanceof Error ? e.message : e), ms: Math.round(performance.now() - t0), pass: false });
    }
  };

  const copyWork = async () => {
    const parts = [
      `Q: ${question}`,
      draft.approach.trim() && `Approach: ${draft.approach.trim()}`,
      draft.answer.trim() && `Answer:\n${draft.answer.trim()}`,
      draft.code.trim() && `Code (${draft.language}):\n${draft.code.trim()}`,
      draft.selected !== null && `MCQ choice: ${"ABCD"[draft.selected]}`,
      draft.reasoning.trim() && `Reasoning: ${draft.reasoning.trim()}`,
      draft.complexity.trim() && `Complexity: ${draft.complexity.trim()}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join("\n\n"));
      setCopied(true); setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const clear = () => {
    setDraft(emptyDraft(detected)); setRun({ kind: "idle" });
    setLeft(duration); setRunning(false); setPasteBlocks(0); setTabSwitches(0); setNotice("");
    try { localStorage.removeItem(key); } catch {}
  };

  // One question, one workspace — no tab row offering a code editor
  // for an essay or an answer sheet for a coding problem.
  const modeMeta = {
    answer: { label: "Write your answer", icon: <PenLine size={14} /> },
    code: { label: "Code it", icon: <FileCode2 size={14} /> },
    mcq: { label: "Pick the option", icon: <ListChecks size={14} /> },
  }[detected];
  const wordRange = question.match(/(\d+)\s*[–-]\s*(\d+)\s*words/i) || question.match(/(\d+)[- ]words?\b/i);
  const wordTarget = wordRange
    ? { lo: Number(wordRange[1]), hi: Number(wordRange[2] ?? wordRange[1]) }
    : { lo: 60, hi: 150 };

  const fieldCls = "w-full bg-[#0D261B] px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle/70 focus:outline-none";
  const microLabel = "text-[10px] font-bold uppercase tracking-[0.14em] text-ink-subtle";

  return (
    <div ref={rootRef} className="mt-4 overflow-hidden rounded-2xl border border-[#2A5540] bg-[#081A11] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.8)]">
      {/* ── Exam chrome ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#1E4231] bg-[#0B2117] px-3.5 py-2.5 sm:px-4">
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D8B36A]">
          <span className={`h-2 w-2 rounded-full ${running ? "animate-pulse bg-[#2FBF8F]" : "bg-[#D8B36A]"}`} />
          Exam mode
        </span>

        <div className="ml-auto flex items-center gap-2">
          <span className={`flex items-center gap-1.5 font-mono text-base font-bold tabular-nums ${left === 0 ? "text-red-400" : left < 60 && running ? "text-[#D8B36A]" : "text-ink"}`} aria-label="Time remaining">
            <Timer size={15} className="text-ink-subtle" />{clock}
          </span>
          {!running && left === duration && (
            <select aria-label="Exam duration" value={duration}
              onChange={(e) => { const v = Number(e.target.value); setDuration(v); setLeft(v); }}
              className="rounded-md border border-[#2A5540] bg-[#0D261B] px-1.5 py-1 text-xs font-semibold text-ink-muted">
              {[10, 20, 30, 45].map((m) => <option key={m} value={m * 60}>{m} min</option>)}
            </select>
          )}
          <button onClick={() => { if (left === 0) setLeft(duration); setRunning(!running); }}
            className="flex items-center gap-1 rounded-md bg-brand-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-brand-600">
            {running ? <><Pause size={13} /> Pause</> : <><Play size={13} /> {left < duration && left > 0 ? "Resume" : "Start"}</>}
          </button>
          <button aria-label="Reset timer" onClick={() => { setRunning(false); setLeft(duration); }}
            className="rounded-md border border-[#2A5540] p-1.5 text-ink-muted hover:bg-[#123528]">
            <RotateCcw size={13} />
          </button>
          <button aria-label="Fullscreen exam" onClick={() => rootRef.current?.requestFullscreen?.().catch(() => {})}
            className="hidden rounded-md border border-[#2A5540] p-1.5 text-ink-muted hover:bg-[#123528] sm:block">
            <Maximize size={13} />
          </button>
        </div>
      </div>

      {/* Integrity strip */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#1E4231] bg-[#0A1E15] px-3.5 py-1.5 text-[11px] font-semibold sm:px-4">
        <span className={`flex items-center gap-1.5 ${warnings ? "text-[#D8B36A]" : "text-[#2FBF8F]"}`}>
          {warnings ? <ShieldAlert size={13} /> : <ShieldCheck size={13} />}
          {warnings ? `${warnings} integrity warning${warnings > 1 ? "s" : ""}` : "Integrity clean"}
        </span>
        <span className="text-ink-subtle">Paste off · tab switches counted</span>
        {savedAt && <span className="ml-auto text-ink-subtle">Draft saved {savedAt}</span>}
      </div>
      {notice && (
        <p role="status" className="border-b border-[#1E4231] bg-[#2A2110] px-3.5 py-2 text-xs font-semibold text-[#E8CD8F] sm:px-4">{notice}</p>
      )}

      {/* ── Workspace for this question type ────────────────────── */}
      <div className="flex items-center gap-2 px-3.5 pt-3 sm:px-4">
        <span className="flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-bold text-white">
          {modeMeta.icon}{modeMeta.label}
        </span>
        <span className="text-[11px] font-semibold text-ink-subtle">matched to this question</span>
      </div>

      <div className="p-3.5 sm:p-4">
        {/* ── Answer ────────────────────────────────────────────── */}
        {detected === "answer" && (
          <div className="overflow-hidden rounded-xl border border-[#2A5540]">
            <div className="flex items-center justify-between bg-[#0B2117] px-3.5 py-2">
              <span className={microLabel}>Your answer</span>
              <span className={`text-[11px] font-semibold ${wordCount >= wordTarget.lo && wordCount <= wordTarget.hi ? "text-[#2FBF8F]" : "text-ink-subtle"}`}>
                {wordCount} words · target {wordTarget.lo === wordTarget.hi ? wordTarget.lo : `${wordTarget.lo}–${wordTarget.hi}`}
              </span>
            </div>
            <textarea value={draft.answer} onChange={(e) => set({ answer: e.target.value })} onPaste={blockPaste}
              rows={8} aria-label="Your answer"
              placeholder="Main point first. Then one example, one trade-off, closing line — like you'd say it to the panel."
              className={`${fieldCls} resize-y leading-relaxed`} />
          </div>
        )}

        {/* ── Code IDE ──────────────────────────────────────────── */}
        {detected === "code" && (
          <div className="overflow-hidden rounded-xl border border-[#2A5540]">
            {/* File tab bar */}
            <div className="flex items-center gap-2 bg-[#0B2117] px-3 py-1.5">
              <span className="flex items-center gap-1.5 rounded-t-md bg-[#0D261B] px-2.5 py-1 font-mono text-xs font-semibold text-ink">
                <FileCode2 size={13} className="text-[#D8B36A]" />
                solution.{LANG_EXT[draft.language] || "txt"}
              </span>
              <select aria-label="Language" value={draft.language}
                onChange={(e) => { set({ language: e.target.value }); setRun({ kind: "idle" }); }}
                className="ml-auto rounded-md border border-[#2A5540] bg-[#0D261B] px-2 py-1 text-xs font-bold text-ink">
                {Object.keys(LANG_EXT).map((l) => <option key={l}>{l}</option>)}
              </select>
              <button onClick={doRun} disabled={!RUNNABLE.has(draft.language) || run.kind === "running"}
                title={RUNNABLE.has(draft.language) ? "Run your code" : "In-browser execution: Python & JavaScript"}
                className="flex items-center gap-1 rounded-md bg-[#D8B36A] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#0A1E15] transition hover:bg-[#E8CD8F] disabled:cursor-not-allowed disabled:opacity-35">
                <Play size={13} strokeWidth={3} /> Run
              </button>
            </div>

            {/* Editor with line gutter */}
            <div className="flex bg-[#0D261B]">
              <div ref={gutterRef} aria-hidden
                className="select-none overflow-hidden border-r border-[#1E4231] px-2 py-3 text-right font-mono text-[13px] leading-6 text-ink-subtle/50">
                {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
              </div>
              <textarea ref={editorRef} value={draft.code} spellCheck={false}
                aria-label="Code editor"
                onChange={(e) => set({ code: e.target.value })}
                onPaste={blockPaste}
                onScroll={(e) => { if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop; }}
                onSelect={(e) => {
                  const upto = draft.code.slice(0, e.currentTarget.selectionStart);
                  setCursor({ ln: upto.split("\n").length, col: upto.length - upto.lastIndexOf("\n") });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    e.preventDefault();
                    const el = e.currentTarget, s = el.selectionStart;
                    set({ code: draft.code.slice(0, s) + "    " + draft.code.slice(el.selectionEnd) });
                    requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
                  }
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); doRun(); }
                }}
                rows={14}
                placeholder={draft.language === "Python"
                  ? "# Read input with input(), print your answer.\n# Handle empty / single / duplicate cases."
                  : "// Read input with readline(), print with console.log().\n// Handle empty / single / duplicate cases."}
                className="min-w-0 flex-1 resize-y bg-transparent px-3 py-3 font-mono text-[13px] leading-6 text-[#EDE6D6] caret-[#D8B36A] placeholder:text-ink-subtle/60 focus:outline-none" />
            </div>

            {/* Status bar */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 bg-[#0B2117] px-3.5 py-1.5 font-mono text-[11px] text-ink-subtle">
              <span>Ln {cursor.ln}, Col {cursor.col}</span>
              <span>{draft.language}</span>
              <span className="hidden sm:inline">Ctrl+Enter to run</span>
              <span className="ml-auto">{RUNNABLE.has(draft.language) ? "Execution ready" : "Run: Python / JavaScript only"}</span>
            </div>

            {/* Test bench + console */}
            <div className="border-t border-[#1E4231] bg-[#081A11]">
              <button onClick={() => setBenchOpen(!benchOpen)} aria-expanded={benchOpen}
                className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-[0.14em] text-ink-muted hover:text-ink">
                <TerminalSquare size={14} className="text-[#D8B36A]" /> Test bench &amp; console
                {run.kind === "done" && run.pass !== null && (
                  <span className={`ml-1 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] ${run.pass ? "bg-[#123528] text-[#2FBF8F]" : "bg-[#33150F] text-red-400"}`}>
                    {run.pass ? <Check size={11} /> : <X size={11} />}{run.pass ? "Test passed" : "Test failed"}
                  </span>
                )}
                <ChevronDown size={14} className={`ml-auto transition ${benchOpen ? "rotate-180" : ""}`} />
              </button>
              {(benchOpen || run.kind !== "idle") && (
                <div className="space-y-3 px-3.5 pb-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="overflow-hidden rounded-lg border border-[#2A5540]">
                      <p className={`${microLabel} bg-[#0B2117] px-3 py-1.5`}>Stdin (test input)</p>
                      <textarea value={draft.testInput} onChange={(e) => set({ testInput: e.target.value })}
                        rows={3} aria-label="Test input" placeholder={"e.g.\n5\n2 7 11 15 3"}
                        className={`${fieldCls} resize-y font-mono`} />
                    </div>
                    <div className="overflow-hidden rounded-lg border border-[#2A5540]">
                      <p className={`${microLabel} bg-[#0B2117] px-3 py-1.5`}>Expected output <span className="normal-case tracking-normal">(optional)</span></p>
                      <textarea value={draft.expected} onChange={(e) => set({ expected: e.target.value })}
                        rows={3} aria-label="Expected output (optional)" placeholder={"Correct answer for the test input, e.g. 38\nFill this and Run shows pass / fail.\nLeave empty to just run."}
                        className={`${fieldCls} resize-y font-mono`} />
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-[#2A5540] bg-black/40">
                    <p className={`${microLabel} flex items-center gap-2 bg-[#0B2117] px-3 py-1.5`}>
                      Console
                      {run.kind === "done" && <span className="normal-case tracking-normal">{run.ms} ms</span>}
                    </p>
                    <pre className="max-h-44 overflow-auto whitespace-pre-wrap px-3 py-2.5 font-mono text-[13px] leading-6">
                      {run.kind === "idle" && <span className="text-ink-subtle/70">Press Run — output appears here.</span>}
                      {run.kind === "running" && <span className="text-[#D8B36A]">{run.note}</span>}
                      {run.kind === "done" && (
                        <>
                          {run.stdout && <span className="text-[#EDE6D6]">{run.stdout}{"\n"}</span>}
                          {run.error && <span className="text-red-400">{run.error}</span>}
                          {!run.stdout && !run.error && <span className="text-ink-subtle">(no output — did you print?)</span>}
                        </>
                      )}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── MCQ answer sheet ──────────────────────────────────── */}
        {detected === "mcq" && (
          <div>
            {mcq ? (
              <p className="mb-2.5 text-sm font-semibold leading-relaxed text-ink">{mcq.stem}</p>
            ) : (
              <p className="mb-2.5 text-xs font-semibold text-ink-subtle">
                Answer sheet — tap your choice. Option text is optional, for when you want it on record.
              </p>
            )}
            <div className="space-y-2" role="radiogroup" aria-label="MCQ options">
              {draft.options.map((option, i) => {
                const active = draft.selected === i;
                return (
                  <div key={i} onClick={() => set({ selected: i })}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${active ? "border-[#D8B36A] bg-[#1A2E1A]" : "border-[#2A5540] bg-[#0D261B] hover:border-[#3A6B50]"}`}>
                    <span role="radio" aria-checked={active} aria-label={`Option ${"ABCD"[i]}`}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black ${active ? "border-[#D8B36A] bg-[#D8B36A] text-[#0A1E15]" : "border-[#3A6B50] text-ink-muted"}`}>
                      {"ABCD"[i]}
                    </span>
                    {mcq ? (
                      <span className="min-w-0 flex-1 text-sm font-medium text-ink">{mcq.options[i]}</span>
                    ) : (
                      <input value={option} onClick={(e) => e.stopPropagation()} onPaste={blockPaste}
                        onChange={(e) => { const options = [...draft.options]; options[i] = e.target.value; set({ options, selected: i }); }}
                        placeholder={`Option ${"ABCD"[i]} (optional)`} aria-label={`Option ${"ABCD"[i]} text`}
                        className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-ink-subtle/60 focus:outline-none" />
                    )}
                    {active && <Check size={16} className="shrink-0 text-[#D8B36A]" />}
                  </div>
                );
              })}
            </div>
            {mcq && (
              <div className="mt-3">
                <button disabled={draft.selected === null}
                  onClick={() => { set({ mcqChecked: true }); trackEvent("mcq_check", { correct: draft.selected === mcq.answer }); if (draft.selected === mcq.answer) onSolved?.(); }}
                  className="rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-40">
                  Check answer
                </button>
                {draft.mcqChecked && draft.selected !== null && (
                  <p className={`mt-2.5 text-sm font-semibold ${draft.selected === mcq.answer ? "text-[#2FBF8F]" : "text-red-400"}`}>
                    {draft.selected === mcq.answer ? "Correct. " : `Not quite — correct is ${"ABCD"[mcq.answer]}. `}{mcq.explain}
                  </p>
                )}
              </div>
            )}
            <div className="mt-3 overflow-hidden rounded-xl border border-[#2A5540]">
              <p className={`${microLabel} bg-[#0B2117] px-3.5 py-2`}>Elimination — why the others are wrong</p>
              <textarea value={draft.reasoning} onChange={(e) => set({ reasoning: e.target.value })} onPaste={blockPaste}
                rows={3} aria-label="Elimination reasoning" placeholder="A is wrong because… C fits because…"
                className={`${fieldCls} resize-y leading-relaxed`} />
            </div>
          </div>
        )}

        {/* Approach / complexity — quiet, collapsed */}
        <details className="group mt-3 rounded-xl border border-[#2A5540] bg-[#0A1E15]">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            Approach &amp; complexity <span className="font-semibold normal-case tracking-normal text-ink-subtle">(scratchpad)</span>
            <ChevronDown size={14} className="ml-auto transition group-open:rotate-180" />
          </summary>
          <div className="grid gap-3 px-3.5 pb-3.5 sm:grid-cols-[1fr_180px]">
            <input value={draft.approach} onChange={(e) => set({ approach: e.target.value })} onPaste={blockPaste}
              aria-label="Approach" placeholder="Brute force → bottleneck → optimal idea, one line"
              className="rounded-lg border border-[#2A5540] bg-[#0D261B] px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle/70 focus:outline-none" />
            <input value={draft.complexity} onChange={(e) => set({ complexity: e.target.value })} onPaste={blockPaste}
              aria-label="Complexity" placeholder="Time O(n) · Space O(n)"
              className="rounded-lg border border-[#2A5540] bg-[#0D261B] px-3 py-2.5 font-mono text-sm text-ink placeholder:text-ink-subtle/70 focus:outline-none" />
          </div>
        </details>

        {/* ── Action bar ────────────────────────────────────────── */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button onClick={() => set({ revealed: !draft.revealed })}
            className="flex items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-bold text-white hover:bg-brand-600">
            {draft.revealed ? <><EyeOff size={15} /> Hide approach</> : <><Eye size={15} /> {attempted ? "Check against approach" : "Reveal approach"}</>}
          </button>
          <button onClick={copyWork} className="flex items-center gap-1.5 rounded-lg border border-[#2A5540] px-3 py-2 text-sm font-semibold text-ink-muted hover:bg-[#123528] hover:text-ink">
            <Copy size={14} /> {copied ? "Copied" : "Copy work"}
          </button>
          <button onClick={clear} className="ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-ink-subtle hover:text-red-400">
            <Trash2 size={14} /> Clear
          </button>
        </div>

        {draft.revealed && (
          <div className="mt-3 rounded-xl border border-[#D8B36A]/40 bg-[#141F10] p-3.5">
            <p className={microLabel}>Model approach</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">{hint}</p>
            <p className={`${microLabel} mt-3.5`}>Honest self-check</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([["correct", "Got it"], ["partial", "Partly"], ["wrong", "Missed it"]] as const).map(([value, label]) => (
                <button key={value} aria-pressed={draft.verdict === value}
                  onClick={() => { set({ verdict: value }); if (value === "correct") onSolved?.(); }}
                  className={`rounded-lg px-2 py-2 text-sm font-bold transition ${draft.verdict === value ? "bg-brand-700 text-white" : "border border-[#2A5540] text-ink-muted hover:text-ink"}`}>
                  {label}
                </button>
              ))}
            </div>
            {draft.verdict === "correct" && <p className="mt-2.5 text-sm font-semibold text-[#2FBF8F]">Marked practised. Next question.</p>}
            {draft.verdict === "partial" && <p className="mt-2.5 text-sm text-ink-muted">Rewrite the missing piece above, then check again.</p>}
            {draft.verdict === "wrong" && <p className="mt-2.5 text-sm text-ink-muted">No mark yet — redo it from the approach, aloud, before moving on.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
