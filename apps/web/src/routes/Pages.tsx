import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { COMPANIES, MANIFEST_STATS, MOCK_ROLES, QUESTION_TOPICS, type Company, type PublicQuestion } from "../lib/content";
import { clearPending, loadDone, loadMarks, loadPending, mergeState, queuePending, saveDone, saveMarks, syncPayload } from "../lib/question-state";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export const CompanyCard = ({ c }: { c: Company }) => {
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const el = e.currentTarget.style;
    el.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
    el.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
    el.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };
  const onLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget.style;
    el.setProperty("--rx", "0deg"); el.setProperty("--ry", "0deg");
    el.setProperty("--mx", "50%"); el.setProperty("--my", "38%");
  };
  return (
    <Link to={`/companies/${c.slug}/`} className="company-card" onPointerMove={onMove} onPointerLeave={onLeave}
      style={{ ["--glow" as any]: c.color }} aria-label={`Explore ${c.name} preparation`}>
      <span className="cc-light" aria-hidden />
      <span className="cc-stage" aria-hidden={false}>
        <img src={c.logo} alt={`${c.name} logo`} loading="lazy" />
      </span>
      <span className="cc-meta"><span className="cc-dot" aria-hidden />{c.category} · {c.rounds.length} rounds</span>
      <h3 className="cc-name">{c.name}</h3>
      <span className="cc-reveal">
        <span className="cc-topics">{c.focus.map(f => <span key={f} className="chip">{f}</span>)}</span>
        <span className="cc-cta">Explore Preparation <span aria-hidden>→</span></span>
      </span>
    </Link>
  );
};

export function Companies() {
  const [q, setQ] = useState("");
  const list = COMPANIES.filter(c => c.name.toLowerCase().includes(q.toLowerCase()));
  return <main className="wrap" style={{ paddingTop: 44 }}>
    <p className="eyebrow">Company mode</p><h2 style={{fontSize:"clamp(30px,4.4vw,44px)",marginTop:14}}>Prepare for the company<br/>visiting your campus.</h2>
    <p className="muted">Curated practice based on publicly reported patterns. Not affiliated with, or endorsed by, any company. Questions are practice variants — never leaked or verified company questions.</p>
    <input className="input" style={{ maxWidth: 360, margin: "18px 0 24px" }} placeholder="Search companies…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search companies" />
    {list.length ? <div className="company-grid">{list.map(c => <CompanyCard key={c.slug} c={c} />)}</div>
      : <div className="state card">No company matches “{q}”. <button className="btn" onClick={() => setQ("")}>Clear search</button></div>}
  </main>;
}

export function CompanyDetail() {
  const { slug } = useParams(); const c = COMPANIES.find(x => x.slug === slug);
  const [level, setLevel] = useState("All"); const { user } = useAuth(); const [history, setHistory] = useState<any[]>([]);
  useEffect(() => { if (user) api.dashboard().then(d => setHistory((d.interviews?.recent ?? []).filter((i: any) => i.companySlug === slug))).catch(() => {}); }, [user, slug]);
  if (!c) return <main className="wrap state"><h2>Company not found</h2><Link className="btn primary" to="/companies/">All companies</Link></main>;
  const [qs, setQs] = useState<PublicQuestion[]>([]); const [qsState, setQsState] = useState("loading");
  useEffect(() => { let live = true; setQsState("loading");
    api.questionPage({ company: slug, level: level === "All" ? undefined : level, limit: 9, offset: 0 })
      .then(async r => { if (!live) return;
        if (r.total > 0) { setQs(r.items); setQsState("company"); }
        else { const g = await api.questionPage({ level: level === "All" ? undefined : level, limit: 9, offset: 0 }); if (live) { setQs(g.items); setQsState("general"); } } })
      .catch(() => live && setQsState("error"));
    return () => { live = false; }; }, [slug, level]);
  return <main className="wrap" style={{ paddingTop: 44 }}>
    <Link to="/companies/" className="muted small">← All companies</Link>
    <div className="company-hero" style={{ ["--glow" as any]: c.color }}>
      <span className="cc-light" aria-hidden />
      <span className="cc-stage cc-stage-lg">
        <img src={c.logo} alt={`${c.name} logo`} />
      </span>
      <div>
        <p className="eyebrow">{c.category}</p>
        <h2 style={{ margin: "10px 0 6px", fontSize: "clamp(30px,4.4vw,44px)" }}>{c.name} preparation</h2>
        <p className="muted" style={{ margin: 0, maxWidth: 620 }}>Curated practice based on publicly reported {c.name} patterns — rounds, focus areas and questions below are practice material, not verified or leaked company questions. Not affiliated with {c.name}.</p>
        <p style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <Link className="btn primary" to="/mock-interview/">Start a mock interview</Link>
          <Link className="btn" to="/questions/">Open question bank</Link>
        </p>
      </div>
    </div>
    <div className="grid g3" style={{ margin: "18px 0" }}>
      {[["DSA & coding", "Data structures, algorithms and core CS practice.", "/questions/?topic=DSA"],
        ["Aptitude & reasoning", "Quant, logical reasoning and speed practice for screening tests.", "/questions/?topic=Aptitude"],
        ["Interview preparation", "Role and HR questions with clearly labelled keyword-based feedback.", "/mock-interview/"]].map(([t, d, to]) => (
        <Link key={t} to={to} className="card cat-card" style={{ textDecoration: "none", color: "inherit" }}><h3 style={{ margin: "4px 0" }}>{t}</h3><p className="muted small" style={{ margin: 0 }}>{d}</p><span className="small" style={{ color: "var(--cyan)" }}>Open →</span></Link>))}
    </div>
    <div className="grid g2">
      <section className="card"><h3>Interview rounds</h3><ol>{c.rounds.map(r => <li key={r}>{r}</li>)}</ol><p className="muted small">Rounds vary by drive, campus and year — verify against your drive notice.</p></section>
      <section className="card"><h3>Focus areas</h3><div>{c.focus.map(f => <span key={f} className="chip">{f}</span>)}</div><h3 style={{ marginTop: 18 }}>Preparation tip</h3><p className="muted">{c.tip}</p>
        <h3 style={{ marginTop: 18 }}>Your practice history</h3>
        {user ? (history.length ? <ul>{history.map((i: any) => <li key={i._id}>{new Date(i.createdAt).toLocaleDateString("en-IN")} · {i.overallScore ?? "—"}/10</li>)}</ul> : <p className="muted small">No saved {c.name} mock yet.</p>)
          : <p className="muted small"><Link to="/login/" style={{ color: "var(--cyan)" }}>Sign in</Link> to save and see your history.</p>}
      </section>
    </div>
    <section className="block">
      <h2>Practice questions</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "14px 0" }} role="group" aria-label="Difficulty filter">
        {["All", "Easy", "Medium", "Hard"].map(l => <button key={l} className={`btn${level === l ? " primary" : ""}`} onClick={() => setLevel(l)} aria-pressed={level === l}>{l}</button>)}
      </div>
      {qsState === "loading" ? <div className="state card" role="status">Loading practice questions…</div>
        : qsState === "error" ? <div className="state card">Could not load questions. <button className="btn" onClick={() => setLevel(level)}>Retry</button></div>
        : qs.length ? <>{qsState === "general" && <p className="muted small">No {c.name}-tagged questions in the reachable set yet — showing general practice instead.</p>}<div className="grid g3">{qs.map(m => <article key={m.stableId} className="card"><span className="chip">{m.topic}</span><span className="chip">{m.level}</span><p>{m.prompt}</p><Link to={`/questions/?q=${encodeURIComponent(m.prompt.slice(0, 40))}`} className="small" style={{ color: "var(--cyan)" }}>Answer in question bank →</Link></article>)}</div></>
        : <div className="state card">No {level} questions in this curated set yet. <button className="btn" onClick={() => setLevel("All")}>Show all</button></div>}
      <p style={{ marginTop: 22 }}><Link className="btn primary" to="/mock-interview/">Start a mock interview</Link></p>
    </section>
  </main>;
}


export function Questions() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? ""); const [debounced, setDebounced] = useState(q);
  const [topic, setTopic] = useState(params.get("topic") ?? "All"); const [level, setLevel] = useState(params.get("level") ?? "All");
  const company = params.get("company") ?? undefined;
  const [items, setItems] = useState<PublicQuestion[]>([]); const [total, setTotal] = useState(0);
  const [state, setState] = useState<"loading"|"ready"|"error">("loading"); const [loadingMore, setLoadingMore] = useState(false);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, { correct: boolean; correctIndex: number; explain: string }>>({});
  const [marks, setMarks] = useState<string[]>(() => loadMarks());
  const [done, setDone] = useState<Record<string, boolean>>(() => loadDone()); const [onlyMarks, setOnlyMarks] = useState(false);
  const { user } = useAuth();
  const [syncState, setSyncState] = useState<"guest"|"syncing"|"synced"|"error">("guest");
  const [syncTick, setSyncTick] = useState(0);
  // Phase 9.2: on login, merge local progress/bookmarks into the account
  // (union; server wins on conflict; empty local never wipes server),
  // flush any queued offline changes, then reflect the merged state.
  useEffect(() => { if (!user) { setSyncState("guest"); return; } let live = true; setSyncState("syncing");
    (async () => {
      for (const op of loadPending()) {
        if (op.kind === "progress") await api.setQuestionProgress(op.stableId, !!op.correct, op.selectedIndex);
        else await api.setBookmark(op.stableId, !!op.bookmarked);
      }
      clearPending();
      const merged = await api.syncQuestionState(syncPayload(loadDone(), loadMarks()));
      if (!live) return;
      const m = mergeState(loadDone(), loadMarks(), merged);
      setDone(m.done); saveDone(m.done); setMarks(m.marks); saveMarks(m.marks); setSyncState("synced");
    })().catch(() => live && setSyncState("error"));
    return () => { live = false; }; }, [user, syncTick]); // eslint-disable-line
  const PAGE = 12;
  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 350); return () => clearTimeout(t); }, [q]);
  const fetchPage = async (offset: number) => api.questionPage({ q: debounced || undefined, topic: topic === "All" ? undefined : topic, level: level === "All" ? undefined : level, company, limit: PAGE, offset });
  useEffect(() => { let live = true; setState("loading");
    fetchPage(0).then(r => { if (!live) return; setItems(r.items); setTotal(r.total); setState("ready"); })
      .catch(() => live && setState("error"));
    return () => { live = false; }; }, [debounced, topic, level, company]); // eslint-disable-line
  const loadMore = async () => { setLoadingMore(true);
    try { const r = await fetchPage(items.length); setItems(prev => { const seen = new Set(prev.map(i => i.stableId)); return [...prev, ...r.items.filter(i => !seen.has(i.stableId))]; }); setTotal(r.total); }
    catch { setState("error"); } finally { setLoadingMore(false); } };
  const toggleMark = (id: string) => { const bookmarked = !marks.includes(id);
    const n = bookmarked ? [...marks, id] : marks.filter(x => x !== id); setMarks(n); saveMarks(n);
    if (user) api.setBookmark(id, bookmarked).catch(() => { queuePending({ kind: "bookmark", stableId: id, bookmarked }); setSyncState("error"); }); };
  const answer = async (m: PublicQuestion, i: number) => { if (feedback[m.stableId]) return; setPicked(p => ({ ...p, [m.stableId]: i }));
    try { const r = await api.answerQuestion(m.stableId, i); setFeedback(f => ({ ...f, [m.stableId]: r }));
      const n = { ...done, [m.stableId]: r.correct }; setDone(n); saveDone(n);
      if (user) api.setQuestionProgress(m.stableId, r.correct, i).catch(() => { queuePending({ kind: "progress", stableId: m.stableId, correct: r.correct, selectedIndex: i }); setSyncState("error"); }); }
    catch { setPicked(p => { const n = { ...p }; delete n[m.stableId]; return n; }); } };
  const attempted = Object.keys(done).length, correct = Object.values(done).filter(Boolean).length;
  const list = onlyMarks ? items.filter(m => marks.includes(m.stableId)) : items;
  const clear = () => { setQ(""); setTopic("All"); setLevel("All"); setOnlyMarks(false); };
  return <main className="wrap" style={{ paddingTop: 44 }}>
    <h2>Question bank</h2>
    <p className="muted">{state === "ready" ? <><b>{total}</b> questions reachable here right now{company ? ` for this company filter` : ""}. The full verified production bank is {MANIFEST_STATS.questions.toLocaleString("en-IN")} questions — not all of it is seeded on staging yet, so we label the two separately.</> : "Loading the reachable question set…"} {user ? "Progress and bookmarks sync to your account." : "Progress and bookmarks save on this device — sign in to sync them to your account."}</p>
    {syncState === "syncing" && <p className="muted small" role="status">Syncing your progress…</p>}
    {syncState === "error" && <p className="banner warn" role="alert">Could not sync to your account — your changes are saved on this device and will retry. <button className="btn" style={{ padding: "4px 12px" }} onClick={() => setSyncTick(t => t + 1)}>Retry sync</button></p>}
    <div className="card" style={{ margin: "18px 0" }}><div style={{ display: "flex", justifyContent: "space-between" }}><span>Your progress</span><span className="muted">{correct}/{attempted} correct · {marks.length} bookmarked</span></div>
      <div className="progress" style={{ marginTop: 10 }} role="progressbar" aria-valuenow={attempted ? Math.round(correct / attempted * 100) : 0} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${attempted ? correct / attempted * 100 : 0}%` }} /></div></div>
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
      <input className="input" style={{ flex: "2 1 220px" }} placeholder="Search questions…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search questions" />
      <select className="input" style={{ flex: "1 1 150px" }} value={topic} onChange={e => setTopic(e.target.value)} aria-label="Topic">{["All", ...QUESTION_TOPICS].map(t => <option key={t}>{t}</option>)}</select>
      <select className="input" style={{ flex: "1 1 130px" }} value={level} onChange={e => setLevel(e.target.value)} aria-label="Difficulty">{["All", "Easy", "Medium", "Hard"].map(t => <option key={t}>{t}</option>)}</select>
      <button className={`btn${onlyMarks ? " primary" : ""}`} onClick={() => setOnlyMarks(!onlyMarks)} aria-pressed={onlyMarks}>★ Bookmarked</button>
    </div>
    {state === "loading" ? <div className="state card" role="status">Loading questions…</div>
      : state === "error" ? <div className="state card" role="alert">Could not load questions from the server.<br /><button className="btn" style={{ marginTop: 12 }} onClick={() => { setState("loading"); fetchPage(0).then(r => { setItems(r.items); setTotal(r.total); setState("ready"); }).catch(() => setState("error")); }}>Retry</button></div>
      : list.length ? <><div className="grid g2">{list.map(m => { const p = picked[m.stableId]; const f = feedback[m.stableId]; return <article key={m.stableId} className="card">
        <div style={{ display: "flex", justifyContent: "space-between" }}><span><span className="chip">{m.topic}</span><span className="chip">{m.level}</span>{m.stableId in done && <span className="chip">{done[m.stableId] ? "✓ Completed" : "Attempted"}</span>}</span>
          <button className="btn" style={{ padding: "4px 12px" }} onClick={() => toggleMark(m.stableId)} aria-pressed={marks.includes(m.stableId)} aria-label="Bookmark question">{marks.includes(m.stableId) ? "★ Saved" : "☆ Save"}</button></div>
        <p style={{ fontWeight: 600 }}>{m.prompt}</p>
        {m.options.map((o, i) => <button key={i} disabled={!!f} className={`opt${f && i === f.correctIndex ? " right" : f && p === i ? " wrong" : ""}`} onClick={() => answer(m, i)}>{o}</button>)}
        {f && <p className="small" role="status" style={{ marginTop: 12 }}>{f.correct ? "✓ Correct. " : "✗ Not quite. "}<span className="muted">{f.explain}</span></p>}
      </article>; })}</div>
      <div style={{ textAlign: "center", marginTop: 24 }}>
        <p className="muted small">Showing {list.length} of {total} matching questions</p>
        {items.length < total ? <button className="btn primary" onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading…" : "Load more questions"}</button>
          : <p className="muted small">End of list — you have seen every matching question.</p>}
      </div></>
      : <div className="state card">{onlyMarks ? "No bookmarked questions among those loaded — load more or clear the bookmark filter." : "No questions match these filters."}<br /><button className="btn" style={{ marginTop: 12 }} onClick={clear}>Clear all filters</button></div>}
  </main>;
}

interface MockQ { id: string; prompt: string; topic: string; level: string; }
interface MockResult { clientSubmissionId: string; roleSlug: string; roleLabel: string; difficulty: string;
  startedAt: string; completedAt: string; overallScore: number;
  answers: { questionId: string; question: string; answer: string; score: number; feedback: string }[]; savedId?: string; }
const LAST_MOCK_KEY = "pp_last_mock";
export function Mock() {
  const [role, setRole] = useState<string>(MOCK_ROLES[0].slug); const [level, setLevel] = useState("medium");
  const [step, setStep] = useState(-1); const [answers, setAnswers] = useState<string[]>([]); const [draft, setDraft] = useState("");
  const [qs, setQs] = useState<MockQ[]>([]); const [roleLabel, setRoleLabel] = useState("");
  const [loadState, setLoadState] = useState<"idle"|"loading"|"error"|"insufficient">("idle"); const [loadNote, setLoadNote] = useState("");
  const [result, setResult] = useState<MockResult | null>(null);
  const [saveState, setSaveState] = useState<"idle"|"saving"|"saved"|"error"|"guest">("idle");
  const [history, setHistory] = useState<any[]>([]);
  const { user } = useAuth();
  const startedAt = useMemo(() => ({ current: "" }), []);
  const submissionId = useMemo(() => ({ current: "" }), []);
  useEffect(() => { if (user) api.interviews(1).then(r => setHistory(r.items ?? [])).catch(() => {}); }, [user, saveState]);
  // Restore a completed attempt after refresh/navigation instead of
  // silently losing it. The stable clientSubmissionId makes re-saving
  // duplicate-safe on the server.
  useEffect(() => { try { const raw = localStorage.getItem(LAST_MOCK_KEY); if (raw) { const r = JSON.parse(raw); if (r?.answers?.length) { setResult(r); setStep(r.answers.length); setQs(r.answers.map((a: any) => ({ id: a.questionId, prompt: a.question, topic: "", level: r.difficulty }))); setRoleLabel(r.roleLabel); setLevel(r.difficulty); setSaveState(r.savedId ? "saved" : "idle"); } } } catch {} }, []);
  const persistResult = (r: MockResult) => { try { localStorage.setItem(LAST_MOCK_KEY, JSON.stringify(r)); } catch {} };
  const saveResult = async (r: MockResult) => {
    if (!user) { setSaveState("guest"); return; }
    setSaveState("saving");
    try {
      const resp = await api.saveInterview({ clientSubmissionId: r.clientSubmissionId, roleSlug: r.roleSlug, roleLabel: r.roleLabel,
        difficulty: r.difficulty, scoringMode: "keyword-fallback", overallScore: r.overallScore,
        startedAt: r.startedAt, completedAt: r.completedAt,
        answers: r.answers.map(a => ({ questionId: a.questionId, question: a.question, answer: a.answer })) });
      const saved = { ...r, savedId: resp.interview?._id, overallScore: resp.interview?.overallScore ?? r.overallScore,
        answers: r.answers };
      // Server recomputes scores; fetch the stored attempt so what we
      // show is exactly what was persisted.
      if (resp.interview?._id) { const detail = await api.interview(resp.interview._id).catch(() => null);
        if (detail?.answers?.length) saved.answers = detail.answers.map((a: any) => ({ questionId: a.questionId, question: a.question, answer: a.answer, score: a.score ?? 0, feedback: a.feedback ?? "" })); }
      setResult(saved); persistResult(saved); setSaveState("saved");
    } catch { setSaveState("error"); }
  };
  const start = async () => {
    setLoadState("loading"); setLoadNote("");
    try {
      const r = await api.mockQuestions(role, level);
      if (!r.sufficient) { setLoadState("insufficient"); setLoadNote(r.note ?? "Not enough questions for this combination yet."); return; }
      setQs(r.items); setRoleLabel(r.roleLabel); setAnswers([]); setDraft(""); setResult(null); setSaveState("idle");
      startedAt.current = new Date().toISOString(); submissionId.current = crypto.randomUUID();
      try { localStorage.removeItem(LAST_MOCK_KEY); } catch {}
      setLoadState("idle"); setStep(0);
    } catch (e: any) { setLoadState("error"); setLoadNote(e?.message ?? "Could not load mock questions."); }
  };
  const finish = async (finalAnswers: string[]) => {
    const base: MockResult = { clientSubmissionId: submissionId.current || crypto.randomUUID(),
      roleSlug: role, roleLabel: roleLabel || MOCK_ROLES.find(x => x.slug === role)?.label || role,
      difficulty: level, startedAt: startedAt.current || new Date().toISOString(), completedAt: new Date().toISOString(),
      overallScore: 0, answers: qs.map((item, i) => ({ questionId: item.id, question: item.prompt, answer: finalAnswers[i] ?? "", score: 0, feedback: "" })) };
    // Persist before scoring so refresh/navigation never loses the attempt.
    setResult(base); persistResult(base); setStep(qs.length);
    let r = base;
    try { const scored = await api.mockScore(base.answers.map(a => ({ questionId: a.questionId, answer: a.answer })));
      r = { ...base, overallScore: scored.overallScore, answers: scored.answers }; setResult(r); persistResult(r);
    } catch { /* scores stay blank with an honest note; attempt is kept */ }
    if (user) saveResult(r); else setSaveState("guest");
  };
  if (step === -1) return <main className="wrap" style={{ paddingTop: 44, maxWidth: 760 }}>
    <h2>Mock interview</h2><p className="muted">Five questions for the role and difficulty you pick — Easy, Medium and Hard are different question sets. Typed answers with <b>keyword-based practice feedback</b> — not AI evaluation. {user ? "Your result saves to your dashboard history." : "You are practising as a guest: your session may not persist. Sign in to save your history."}</p>
    <div className="card" style={{ marginTop: 20, display: "grid", gap: 16 }}>
      <label>Role<select className="input" style={{ marginTop: 6 }} value={role} onChange={e => setRole(e.target.value)}>{MOCK_ROLES.map(r => <option key={r.slug} value={r.slug}>{r.label}</option>)}</select></label>
      <label>Difficulty<select className="input" style={{ marginTop: 6 }} value={level} onChange={e => setLevel(e.target.value)}>{[["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      {loadState === "error" && <p className="banner err" role="alert">{loadNote}</p>}
      {loadState === "insufficient" && <p className="banner warn" role="alert">{loadNote}</p>}
      <button className="btn primary" onClick={start} disabled={loadState === "loading"}>{loadState === "loading" ? "Loading questions…" : "Start mock interview"}</button>
    </div>
    {user && history.length > 0 && <section className="card" style={{ marginTop: 16 }}><h3 style={{ marginTop: 0 }}>Previous attempts</h3>
      <ul>{history.map((i: any) => <li key={i._id}><Link to={`/dashboard/interviews/${i._id}/`} style={{ color: "var(--cyan)" }}>{new Date(i.createdAt).toLocaleDateString("en-IN")} — {i.roleLabel ?? i.roleSlug ?? "Mock"} · {i.difficulty} · {i.overallScore ?? "—"}/10</Link></li>)}</ul></section>}
  </main>;
  if (step >= qs.length && result) return <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
    <h2>Your results</h2><p className="muted">Keyword-based practice feedback — not AI evaluation.{" "}
      {saveState === "saved" ? "Saved to your dashboard history." : saveState === "saving" ? "Saving…"
        : saveState === "guest" ? "Guest session — this result is kept on this device only and may not persist. Sign in and practise again to save history."
        : saveState === "error" ? "Could not save to your account yet — your attempt is kept on this device." : ""}</p>
    {saveState === "error" && user && <p><button className="btn" onClick={() => saveResult(result)}>Retry saving</button></p>}
    <div className="card" style={{ textAlign: "center", margin: "18px 0" }}><div className="stat">{result.overallScore}/10</div><p className="muted">{result.roleLabel} · {result.difficulty}</p></div>
    {result.answers.map((a, i) => <article key={i} className="card" style={{ marginBottom: 12 }}><p style={{ fontWeight: 600 }}>{a.question}</p><p className="muted small">Your answer: {a.answer || "(skipped)"}</p><p className="small">Score {a.score}/10 — {a.feedback || "Feedback appears once the attempt is saved."}</p></article>)}
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button className="btn primary" onClick={() => { setStep(-1); setResult(null); }}>Practice again</button><Link className="btn" to="/dashboard/">View dashboard</Link></div>
  </main>;
  const current = qs[step];
  if (!current) return <main className="wrap state"><p>Loading…</p></main>;
  return <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
    <p className="muted small">{roleLabel} · {level} · Question {step + 1} of {qs.length}{!user && " · Guest session — may not persist"}</p>
    <div className="progress" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={qs.length}><i style={{ width: `${(step + 1) / qs.length * 100}%` }} /></div>
    <div className="card" style={{ marginTop: 20 }}><span className="chip">{current.topic}</span><h2 style={{ fontSize: 24 }}>{current.prompt}</h2>
      <label className="small muted">Your answer<textarea className="input" rows={6} style={{ marginTop: 8 }} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Structure, example, outcome." /></label>
      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
        <button className="btn primary" onClick={() => { const next = [...answers, draft]; setAnswers(next); setDraft(""); if (step === qs.length - 1) finish(next); else setStep(step + 1); }}>{step === qs.length - 1 ? "Finish & see results" : "Next question"}</button>
        <button className="btn" onClick={() => { const next = [...answers, ""]; setAnswers(next); setDraft(""); if (step === qs.length - 1) finish(next); else setStep(step + 1); }}>Skip</button>
      </div></div>
  </main>;
}

export const Simple = ({ title, body }: { title: string; body: string[] }) => <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
  <h2>{title}</h2>{body.map((p, i) => <p key={i} className="muted">{p}</p>)}
  <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Link className="btn primary" to="/questions/">Practice questions</Link><Link className="btn" to="/mock-interview/">Mock interview</Link></p>
</main>;
