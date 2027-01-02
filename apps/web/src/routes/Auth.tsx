import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { api, API_BASE } from "../lib/api";
import type { AuthProviders } from "@placementprep/shared";
import { useAuth } from "../lib/auth";

const input = "mt-1 w-full rounded-lg border px-3 py-2";
const button = "w-full rounded-full bg-pine px-6 py-3 text-white disabled:opacity-60";
const shell = "mx-auto max-w-md px-6 py-16";
const heading = "text-3xl font-semibold text-pine";

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [emailState, setEmail] = useState(""); const [passwordState, setPassword] = useState(""); const [displayNameState, setDisplayName] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState("");
  const { setUser, sessionExpired } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const next = (location.state as any)?.from ?? "/dashboard/";
  const oauthError = new URLSearchParams(location.search).get("error") === "google_failed";
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    // Autofill/password managers can fill inputs without firing React
    // onChange, leaving state empty and the submit silently blocked.
    // Read the actual form values as the source of truth.
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("email") ?? emailState).trim();
    const password = String(fd.get("password") ?? passwordState);
    const displayName = String(fd.get("displayName") ?? displayNameState).trim();
    try {
      if (mode === "register") {
        const r = await api.register({ email, password, displayName });
        setUser(r.user);
        if (r.emailVerification === "sent") {
          setNotice("Account created. We sent a verification link to your email — it expires in 24 hours.");
          return;
        }
        navigate(next, { replace: true });
      } else {
        const r = await api.login({ email, password });
        setUser(r.user); navigate(next, { replace: true });
      }
    } catch (err: any) { setError(err?.message ?? "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }
  return <main className={shell}>
    <h1 className={heading}>{mode === "register" ? "Create your account" : "Welcome back"}</h1>
    <p className="mt-2 text-sm opacity-80">Your interview history, scores and progress stay saved to your account.</p>
    {oauthError && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">Google sign-in did not complete. Please try again.</p>}
    {sessionExpired && mode === "login" && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm">Your session expired. Please sign in again.</p>}
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    {notice && <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
      <p>{notice}</p>
      <p className="mt-2"><Link className="underline" to="/dashboard/">Continue to your dashboard</Link></p>
    </div>}
    <form onSubmit={submit} className="mt-6 space-y-4">
      {mode === "register" && <label className="block text-sm">Name<input className={input} value={displayNameState} name="displayName" onChange={e=>setDisplayName(e.target.value)} required maxLength={80} autoComplete="name" /></label>}
      <label className="block text-sm">Email<input className={input} type="email" value={emailState} name="email" onChange={e=>setEmail(e.target.value)} required autoComplete="email" /></label>
      <label className="block text-sm">Password<input className={input} type="password" value={passwordState} name="password" onChange={e=>setPassword(e.target.value)} required minLength={mode==="register"?10:1} autoComplete={mode==="register"?"new-password":"current-password"} /></label>
      {mode === "register" && <p className="text-xs opacity-70">At least 10 characters.</p>}
      <button disabled={busy} className={button}>{busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}</button>
    </form>
    {mode === "login" && <p className="mt-4 text-sm"><Link className="underline" to="/forgot-password/">Forgot your password?</Link></p>}
    <p className="mt-4 text-sm">{mode === "register" ? <>Already have an account? <Link className="underline" to="/login/">Sign in</Link></> : <>New here? <Link className="underline" to="/register/">Create an account</Link></>}</p>
    <SocialLogin mode={mode} />
  </main>;
}

const socialButton = "w-full rounded-full border px-6 py-3 disabled:cursor-not-allowed disabled:opacity-50";

// "Continue with Google" + email-OTP sign-in. Options are only enabled
// when the API says that provider is configured; otherwise they stay
// visible but disabled with an honest note (never a fake login).
function SocialLogin({ mode }: { mode: "login" | "register" }) {
  const [providers, setProviders] = useState<AuthProviders | null>(null);
  const [showOtp, setShowOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState(""); const [otpCode, setOtpCode] = useState("");
  const [otpName, setOtpName] = useState(""); const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const { setUser } = useAuth(); const navigate = useNavigate();
  useEffect(() => { api.providers().then(setProviders).catch(() => setProviders(null)); }, []);
  const googleOn = providers?.google.configured === true;
  const otpOn = providers?.emailOtp.configured === true;
  async function sendOtp(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    const email = String(new FormData(e.currentTarget as HTMLFormElement).get("otpEmail") ?? otpEmail).trim();
    try { const r = await api.requestEmailOtp(email); setOtpEmail(email); setOtpSent(true); setNotice(r.message); }
    catch (err: any) { setError(err?.message ?? "Could not send the code right now."); }
    finally { setBusy(false); }
  }
  async function verifyOtp(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const code = String(fd.get("otpCode") ?? otpCode).trim();
    const displayName = String(fd.get("otpName") ?? otpName).trim();
    try {
      const r = await api.verifyEmailOtp(otpEmail, code, displayName || undefined);
      setUser(r.user); navigate("/dashboard/", { replace: true });
    } catch (err: any) { setError(err?.message ?? "That code could not be verified."); }
    finally { setBusy(false); }
  }
  return <div className="mt-8">
    <div className="flex items-center gap-3 text-xs uppercase tracking-wide opacity-60">
      <span className="h-px flex-1 bg-current opacity-30" />or<span className="h-px flex-1 bg-current opacity-30" />
    </div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    {notice && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{notice}</p>}
    <div className="mt-4 space-y-3">
      <button type="button" disabled={!googleOn} className={socialButton}
        onClick={() => { window.location.href = `${API_BASE}/auth/google`; }}>
        Continue with Google
      </button>
      {!googleOn && <p className="text-xs opacity-70">Google sign-in is not switched on yet.</p>}
      <button type="button" disabled={!otpOn} className={socialButton} onClick={() => setShowOtp(v => !v)}>
        {mode === "register" ? "Sign up with an email code" : "Sign in with an email code"}
      </button>
      {!otpOn && <p className="text-xs opacity-70">Email-code sign-in is not switched on yet.</p>}
    </div>
    {showOtp && otpOn && (!otpSent
      ? <form onSubmit={sendOtp} className="mt-4 space-y-3">
          <label className="block text-sm">Email
            <input className={input} type="email" name="otpEmail" value={otpEmail} onChange={e=>setOtpEmail(e.target.value)} required autoComplete="email" /></label>
          <button disabled={busy} className={button}>{busy ? "Please wait…" : "Email me a 6-digit code"}</button>
        </form>
      : <form onSubmit={verifyOtp} className="mt-4 space-y-3">
          <label className="block text-sm">6-digit code sent to {otpEmail}
            <input className={input} name="otpCode" value={otpCode} onChange={e=>setOtpCode(e.target.value)} required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} /></label>
          <label className="block text-sm">Name (only if this is your first sign-in)
            <input className={input} name="otpName" value={otpName} onChange={e=>setOtpName(e.target.value)} maxLength={80} autoComplete="name" /></label>
          <button disabled={busy} className={button}>{busy ? "Please wait…" : "Verify code and sign in"}</button>
          <button type="button" className="text-sm underline" onClick={() => { setOtpSent(false); setOtpCode(""); setNotice(""); }}>
            Use a different email or resend
          </button>
        </form>)}
  </div>;
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;

// The token is read once, then removed from the address bar so it does not
// linger in browser history or get shared by accident.
function useTokenFromUrl(): string {
  const [params, setParams] = useSearchParams();
  const [token] = useState(() => params.get("token") ?? "");
  useEffect(() => { if (params.has("token")) setParams({}, { replace: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return token;
}

export function VerifyEmail() {
  const token = useTokenFromUrl();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [email, setEmail] = useState(""); const [resent, setResent] = useState("");
  const inFlight = useRef(false);
  // Confirm on an explicit click, not on page load: mail scanners that
  // pre-open links must not burn the single-use token. The ref guard
  // stops a double click consuming the token twice; the request itself
  // times out (see lib/api) so "busy" always terminates.
  async function confirm() {
    if (inFlight.current) return;
    inFlight.current = true;
    setState("busy"); setError("");
    try {
      const r = await api.confirmVerification(token);
      if (!r?.emailVerified) throw new Error("Unexpected response. Please request a new link below.");
      setState("done");
    } catch (err: any) {
      setState("error");
      // Status 0 = timeout/network: the server may already have consumed
      // the token and verified the email, so do not tell the user to
      // blindly retry the same single-use link.
      setError(err?.status === 0
        ? "The connection timed out. Your email may already be verified — try signing in, or request a new link below."
        : err?.message ?? "This link could not be verified.");
    } finally { inFlight.current = false; }
  }
  async function resend(e: FormEvent) {
    e.preventDefault();
    try { const r = await api.requestVerification(email); setResent(r.message); }
    catch (err: any) { setResent(err?.message ?? "Could not send a new link right now."); }
  }
  return <main className={shell}>
    <h1 className={heading}>Verify your email</h1>
    {state === "done"
      ? <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          <p>Your email is verified.</p>
          <p className="mt-2"><Link className="underline" to="/dashboard/">Go to your dashboard</Link></p>
        </div>
      : <>
          <p className="mt-2 text-sm opacity-80">Confirm this email address for your PlacementPrep India account.</p>
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          {token
            ? <button disabled={state === "busy"} onClick={confirm} className={`${button} mt-6`}>{state === "busy" ? "Please wait…" : "Verify my email"}</button>
            : <p className="mt-4 text-sm">This page needs the link from your verification email.</p>}
          <form onSubmit={resend} className="mt-8 space-y-3">
            <label className="block text-sm">Need a new link? Enter your email
              <input className={input} type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" /></label>
            <button className={button}>Send a new verification link</button>
            {resent && <p className="text-sm opacity-80">{resent}</p>}
          </form>
        </>}
  </main>;
}

export function ForgotPassword() {
  const [emailState, setEmail] = useState(""); const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    const email = String(new FormData(e.currentTarget as HTMLFormElement).get("email") ?? emailState).trim();
    try { const r = await api.requestPasswordReset(email); setMessage(r.message); }
    catch (err: any) { setError(err?.message ?? "Could not send a reset link right now."); }
    finally { setBusy(false); }
  }
  return <main className={shell}>
    <h1 className={heading}>Reset your password</h1>
    <p className="mt-2 text-sm opacity-80">Enter your account email and we will send a reset link. It expires in 1 hour.</p>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    {message && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{message}</p>}
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-sm">Email<input className={input} type="email" value={emailState} name="email" onChange={e=>setEmail(e.target.value)} required autoComplete="email" /></label>
      <button disabled={busy} className={button}>{busy ? "Please wait…" : "Send reset link"}</button>
    </form>
    <p className="mt-4 text-sm"><Link className="underline" to="/login/">Back to sign in</Link></p>
  </main>;
}

export function ResetPassword() {
  const token = useTokenFromUrl();
  const [passwordState, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false); const [error, setError] = useState("");
  const { setUser } = useAuth();
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const password = String(new FormData(e.currentTarget as HTMLFormElement).get("password") ?? passwordState);
    try { await api.confirmPasswordReset(token, password); setUser(null); setDone(true); }
    catch (err: any) { setError(err?.message ?? "This link could not be used."); }
    finally { setBusy(false); }
  }
  return <main className={shell}>
    <h1 className={heading}>Choose a new password</h1>
    {done
      ? <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          <p>Your password has been reset and other sessions were signed out.</p>
          <p className="mt-2"><Link className="underline" to="/login/">Sign in with your new password</Link></p>
        </div>
      : <>
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          {token
            ? <form onSubmit={submit} className="mt-6 space-y-4">
                <label className="block text-sm">New password
                  <input className={input} type="password" value={passwordState} name="password" onChange={e=>setPassword(e.target.value)} required minLength={10} autoComplete="new-password" /></label>
                <p className="text-xs opacity-70">At least 10 characters.</p>
                <button disabled={busy} className={button}>{busy ? "Please wait…" : "Reset password"}</button>
              </form>
            : <p className="mt-4 text-sm">This page needs the link from your password-reset email. <Link className="underline" to="/forgot-password/">Request a new link</Link></p>}
        </>}
  </main>;
}
