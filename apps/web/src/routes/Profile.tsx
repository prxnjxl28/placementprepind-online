import { useEffect, useState, type FormEvent } from "react";
import { api } from "../lib/api";
export default function Profile() {
  const [form, setForm] = useState<any>(null); const [error, setError] = useState(""); const [saved, setSaved] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { api.profile().then((d) => setForm({ displayName: d.user.displayName, ...d.profile, skills: (d.profile.skills ?? []).join(", "), preferences: d.preferences })).catch((e) => setError(e?.message ?? "Could not load profile.")); }, []);
  if (error) return <main className="mx-auto max-w-2xl px-6 py-16"><p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p></main>;
  if (!form) return <main className="mx-auto max-w-2xl px-6 py-16"><p>Loading profile…</p></main>;
  const set = (k: string, v: any) => setForm({ ...form, [k]: v });
  const setPref = (k: string, v: any) => setForm({ ...form, preferences: { ...form.preferences, [k]: v } });
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setSaved(false);
    try {
      await api.updateProfile({ displayName: form.displayName, headline: form.headline, college: form.college, graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined, targetRole: form.targetRole, skills: form.skills.split(",").map((s: string) => s.trim()).filter(Boolean), preferences: form.preferences });
      setSaved(true);
    } catch (err: any) { setError(err?.message ?? "Could not save profile."); }
    finally { setBusy(false); }
  }
  const input = "mt-1 w-full rounded-lg border px-3 py-2";
  return <main className="mx-auto max-w-2xl px-6 py-16">
    <h1 className="text-3xl font-semibold text-pine">Profile</h1>
    {saved && <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm">Profile saved.</p>}
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-sm">Name<input className={input} value={form.displayName} onChange={e=>set("displayName", e.target.value)} required /></label>
      <label className="block text-sm">Headline<input className={input} value={form.headline ?? ""} onChange={e=>set("headline", e.target.value)} /></label>
      <label className="block text-sm">College<input className={input} value={form.college ?? ""} onChange={e=>set("college", e.target.value)} /></label>
      <label className="block text-sm">Graduation year<input className={input} type="number" min={2020} max={2035} value={form.graduationYear ?? ""} onChange={e=>set("graduationYear", e.target.value)} /></label>
      <label className="block text-sm">Target role<input className={input} value={form.targetRole ?? ""} onChange={e=>set("targetRole", e.target.value)} /></label>
      <label className="block text-sm">Skills (comma separated)<input className={input} value={form.skills} onChange={e=>set("skills", e.target.value)} /></label>
      <label className="block text-sm">Daily goal (minutes)<input className={input} type="number" min={5} max={480} value={form.preferences.dailyGoalMinutes} onChange={e=>setPref("dailyGoalMinutes", Number(e.target.value))} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.preferences.emailNotifications} onChange={e=>setPref("emailNotifications", e.target.checked)} /> Email notifications</label>
      <button disabled={busy} className="rounded-full bg-pine px-6 py-3 text-white disabled:opacity-60">{busy ? "Saving…" : "Save profile"}</button>
    </form>
  </main>;
}
