import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null); const [error, setError] = useState(""); const [verifyNotice, setVerifyNotice] = useState("");
  useEffect(() => { api.dashboard().then(setData).catch((e) => setError(e instanceof ApiError && e.status === 401 ? "Your session expired. Please sign in again." : e?.message ?? "Could not load your dashboard.")); }, []);
  if (error) return <main className="mx-auto max-w-5xl px-6 py-16"><p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p><Link className="mt-4 inline-block underline" to="/login/">Sign in</Link></main>;
  if (!data) return <main className="mx-auto max-w-5xl px-6 py-16"><p>Loading your dashboard…</p></main>;
  const card = "rounded-2xl border bg-white p-5";
  return <main className="mx-auto max-w-5xl px-6 py-16">
    <h1 className="text-3xl font-semibold text-pine">Hi {user?.displayName ?? data.user.displayName}</h1>
    {!data.user.emailVerified && data.user.email && <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm">Your email is not verified yet. <button className="underline" onClick={async () => { try { const r = await api.requestVerification(data.user.email); setVerifyNotice(r.message); } catch (e: any) { setVerifyNotice(e?.message ?? "Could not send a verification link right now."); } }}>Send a verification link</button>{verifyNotice && <p className="mt-1">{verifyNotice}</p>}</div>}
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      <section className={card}><h2 className="text-sm opacity-70">Interviews completed</h2><p className="mt-1 text-3xl font-semibold">{data.interviews.total}</p></section>
      <section className={card}><h2 className="text-sm opacity-70">Average score</h2><p className="mt-1 text-3xl font-semibold">{data.interviews.averageScore == null ? "—" : data.interviews.averageScore.toFixed(1)}</p></section>
      <section className={card}><h2 className="text-sm opacity-70">Daily goal</h2><p className="mt-1 text-3xl font-semibold">{data.preferences.dailyGoalMinutes} min</p></section>
    </div>
    <section className={`${card} mt-4`}>
      <h2 className="font-semibold">Progress</h2>
      <p className="mt-2 text-sm">Aptitude: {data.progress.aptitude.correct}/{data.progress.aptitude.attempted} correct · Quiz: {data.progress.quiz.correct}/{data.progress.quiz.attempted} correct, best {data.progress.quiz.bestScore}</p>
      {data.interviews.total === 0 && <p className="mt-3 text-sm opacity-80">No saved interviews yet. <Link className="underline" to="/mock-interview/">Start a mock interview</Link> and your history will appear here.</p>}
      {data.interviews.recent.length > 0 && <ul className="mt-3 space-y-2 text-sm">{data.interviews.recent.map((i: any) => <li key={i._id}>{new Date(i.createdAt).toLocaleDateString("en-IN")} — {i.companySlug ?? i.roleSlug ?? i.trackSlug ?? "Mock interview"} · {i.overallScore ?? "—"}/10 · {i.scoringMode === "ai" ? "AI scoring" : "Keyword-based practice feedback"}</li>)}</ul>}
    </section>
    <Link className="mt-6 inline-block underline" to="/profile/">Edit profile and preferences</Link>
  </main>;
}
