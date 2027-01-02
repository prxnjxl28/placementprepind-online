import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { COMPANIES, INTERVIEW_QS, MANIFEST_STATS, QUESTION_TOPICS, keywordScore, type Company, type PublicQuestion } from "../lib/content";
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

const load = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem(k) ?? "") ?? d; } catch { return d; } };

export function Questions() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? ""); const [debounced, setDebounced] = useState(q);
  const [topic, setTopic] = useState(params.get("topic") ?? "All"); const [level, setLevel] = useState(params.get("level") ?? "All");
  const company = params.get("company") ?? undefined;
  const [items, setItems] = useState<PublicQuestion[]>([]); const [total, setTotal] = useState(0);
  const [state, setState] = useState<"loading"|"ready"|"error">("loading"); const [loadingMore, setLoadingMore] = useState(false);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, { correct: boolean; correctIndex: number; explain: string }>>({});
  const [marks, setMarks] = useState<string[]>(() => load("pp_bookmarks", []));
  const [done, setDone] = useState<Record<string, boolean>>(() => load("pp_done", {})); const [onlyMarks, setOnlyMarks] = useState(false);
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
  const toggleMark = (id: string) => { const n = marks.includes(id) ? marks.filter(x => x !== id) : [...marks, id]; setMarks(n); localStorage.setItem("pp_bookmarks", JSON.stringify(n)); };
  const answer = async (m: PublicQuestion, i: number) => { if (feedback[m.stableId]) return; setPicked(p => ({ ...p, [m.stableId]: i }));
    try { const r = await api.answerQuestion(m.stableId, i); setFeedback(f => ({ ...f, [m.stableId]: r }));
      const n = { ...done, [m.stableId]: r.correct }; setDone(n); localStorage.setItem("pp_done", JSON.stringify(n)); }
    catch { setPicked(p => { const n = { ...p }; delete n[m.stableId]; return n; }); } };
  const attempted = Object.keys(done).length, correct = Object.values(done).filter(Boolean).length;
  const list = onlyMarks ? items.filter(m => marks.includes(m.stableId)) : items;
  const clear = () => { setQ(""); setTopic("All"); setLevel("All"); setOnlyMarks(false); };
  return <main className="wrap" style={{ paddingTop: 44 }}>
    <h2>Question bank</h2>
    <p className="muted">{state === "ready" ? <><b>{total}</b> questions reachable here right now{company ? ` for this company filter` : ""}. The full verified production bank is {MANIFEST_STATS.questions.toLocaleString("en-IN")} questions — not all of it is seeded on staging yet, so we label the two separately.</> : "Loading the reachable question set…"} Progress and bookmarks save on this device.</p>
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
        <div style={{ display: "flex", justifyContent: "space-between" }}><span><span className="chip">{m.topic}</span><span className="chip">{m.level}</span></span>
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

export function Mock() {
  const roles = Object.keys(INTERVIEW_QS); const [role, setRole] = useState(roles[0]); const [level, setLevel] = useState("Medium");
  const [step, setStep] = useState(-1); const [answers, setAnswers] = useState<string[]>([]); const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(""); const { user } = useAuth();
  const qs = INTERVIEW_QS[role];
  const results = useMemo(() => answers.map((a, i) => keywordScore(a, qs[i].keys)), [answers, qs]);
  const overall = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length * 10) / 10 : 0;
  useEffect(() => { if (step === qs.length && user && !saved) {
    api.saveInterview({ clientSubmissionId: crypto.randomUUID(), roleSlug: role.toLowerCase().replace(/\s+/g, "-"), difficulty: level.toLowerCase(), scoringMode: "keyword-fallback", overallScore: overall,
      answers: answers.map((a, i) => ({ question: qs[i].q, answer: a, score: results[i].score, feedback: results[i].feedback })) })
      .then(() => setSaved("Saved to your dashboard history.")).catch(() => setSaved("Could not save this session — your results below are still valid."));
  } }, [step]); // eslint-disable-line
  if (step === -1) return <main className="wrap" style={{ paddingTop: 44, maxWidth: 760 }}>
    <h2>Mock interview</h2><p className="muted">Five questions, typed answers, instant practice feedback. Feedback is <b>keyword-based practice feedback</b> — not AI evaluation. {user ? "Your result saves to your dashboard." : "Sign in to save your history."}</p>
    <div className="card" style={{ marginTop: 20, display: "grid", gap: 16 }}>
      <label>Role<select className="input" style={{ marginTop: 6 }} value={role} onChange={e => setRole(e.target.value)}>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
      <label>Difficulty<select className="input" style={{ marginTop: 6 }} value={level} onChange={e => setLevel(e.target.value)}>{["Easy", "Medium", "Hard"].map(r => <option key={r}>{r}</option>)}</select></label>
      <button className="btn primary" onClick={() => { setAnswers([]); setSaved(""); setStep(0); }}>Start mock interview</button>
    </div></main>;
  if (step >= qs.length) return <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
    <h2>Your results</h2><p className="muted">Keyword-based practice feedback — not AI evaluation. {saved}</p>
    <div className="card" style={{ textAlign: "center", margin: "18px 0" }}><div className="stat">{overall}/10</div><p className="muted">{role} · {level}</p></div>
    {qs.map((item, i) => <article key={i} className="card" style={{ marginBottom: 12 }}><p style={{ fontWeight: 600 }}>{item.q}</p><p className="muted small">Your answer: {answers[i] || "(skipped)"}</p><p className="small">Score {results[i].score}/10 — {results[i].feedback}</p></article>)}
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button className="btn primary" onClick={() => setStep(-1)}>Practice again</button><Link className="btn" to="/dashboard/">View dashboard</Link></div>
  </main>;
  return <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
    <p className="muted small">{role} · {level} · Question {step + 1} of {qs.length}</p>
    <div className="progress" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={qs.length}><i style={{ width: `${(step + 1) / qs.length * 100}%` }} /></div>
    <div className="card" style={{ marginTop: 20 }}><h2 style={{ fontSize: 24 }}>{qs[step].q}</h2>
      <label className="small muted">Your answer<textarea className="input" rows={6} style={{ marginTop: 8 }} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Answer as you would out loud — structure, example, outcome." /></label>
      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
        <button className="btn primary" onClick={() => { setAnswers(a => [...a, draft]); setDraft(""); setStep(step + 1); }}>{step === qs.length - 1 ? "Finish & see results" : "Next question"}</button>
        <button className="btn" onClick={() => { setAnswers(a => [...a, ""]); setDraft(""); setStep(step + 1); }}>Skip</button>
      </div></div>
  </main>;
}

export const Simple = ({ title, body }: { title: string; body: string[] }) => <main className="wrap" style={{ paddingTop: 44, maxWidth: 820 }}>
  <h2>{title}</h2>{body.map((p, i) => <p key={i} className="muted">{p}</p>)}
  <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Link className="btn primary" to="/questions/">Practice questions</Link><Link className="btn" to="/mock-interview/">Mock interview</Link></p>
</main>;
