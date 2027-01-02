import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./routes/Home";
import Dashboard, { InterviewDetail } from "./routes/Dashboard";
import Profile from "./routes/Profile";
import { ForgotPassword, Login, Register, ResetPassword, VerifyEmail } from "./routes/Auth";
import { useAuth } from "./lib/auth";
import * as P from "./routes/Pages";
function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth(); const location = useLocation();
  if (loading) return <main className="wrap" style={{paddingTop:44}}><div className="skeleton"/></main>;
  if (!user) return <Navigate to="/login/" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
export default function App() {
  const { user, loading, logout } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenuOpen(false); menuBtn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const links = <>
    <NavLink to="/companies/">Companies</NavLink>
    <NavLink to="/questions/">Questions</NavLink>
    <NavLink to="/mock-interview/">Mock Interview</NavLink>
    <NavLink to="/dashboard/">Dashboard</NavLink>
  </>;
  const account = !loading && (user
    ? <><Link to="/profile/">{user.displayName}</Link><button className="btn nav-cta" onClick={async () => { await logout(); navigate("/"); }}>Sign out</button></>
    : <><Link to="/login/">Sign in</Link><Link to="/register/" className="btn primary nav-cta">Create account</Link></>);
  return <>
    <header className="nav"><nav className="wrap nav-in" aria-label="Main">
      <Link to="/" className="logo nav-logo">Placement<b>Prep</b> India</Link>
      <span className="nav-links">{links}</span>
      <span className="nav-account">{account}</span>
      <button ref={menuBtn} className="btn nav-menu-btn" aria-expanded={menuOpen} aria-controls="mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(o => !o)}>{menuOpen ? "✕" : "☰"}</button>
    </nav>
    {menuOpen && <div id="mobile-menu" className="mobile-menu"><nav aria-label="Mobile">{links}{account}</nav></div>}
    </header>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login/" element={<Login />} />
      <Route path="/register/" element={<Register />} />
      <Route path="/verify-email/" element={<VerifyEmail />} />
      <Route path="/forgot-password/" element={<ForgotPassword />} />
      <Route path="/reset-password/" element={<ResetPassword />} />
      <Route path="/dashboard/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/dashboard/interviews/:id/" element={<Protected><InterviewDetail /></Protected>} />
      <Route path="/profile/" element={<Protected><Profile /></Protected>} />
      <Route path="/companies/" element={<P.Companies />} />
      <Route path="/companies/:slug/" element={<P.CompanyDetail />} />
      <Route path="/questions/" element={<P.Questions />} />
      <Route path="/mock-interview/" element={<P.Mock />} />
      <Route path="/roles/" element={<P.Simple title="Role-wise preparation" body={["Prepare by target role — software engineer, data analyst, QA and more — with role-matched mock interviews and question practice.","Pick a role in the mock interview setup to start practising the questions that role actually gets asked."]} />} />
      <Route path="/tracks/" element={<P.Simple title="Interview tracks" body={["Structured tracks across DSA, DBMS, OS, networks, aptitude and HR — practise topic by topic in the question bank."]} />} />
      <Route path="/guides/" element={<P.Simple title="Placement guides" body={["Practical guidance: how campus drives work, how to structure answers with STAR, and how to plan the last 30 days before placements."]} />} />
      <Route path="/about/" element={<P.Simple title="About PlacementPrep India" body={["PlacementPrep India is a free placement-preparation platform built for Indian campus placements: company-wise preparation, a large verified question bank and mock interviews with honest feedback labelling.","We never invent user counts, success rates or placement claims, and keyword-based feedback is never presented as AI evaluation."]} />} />
      <Route path="/privacy/" element={<P.Simple title="Privacy" body={[
        "What we store for an account: your display name and email address, whether your email is verified, and — only if you add them — profile details such as headline, college, graduation year, target role and skills, plus your preferences. Passwords are never stored as plain text; only a one-way hash is kept.",
        "Ways to sign in: email and password, a one-time code sent to your email (only a hash of the code is stored, and codes expire), or Google sign-in. With Google we receive your Google account ID, your name, and your verified email address; an unverified Google email is never used to link accounts. Account emails such as verification, password-reset and sign-in codes are sent through our email provider, Resend.",
        "Synced practice data: when you are signed in, your per-question progress (which questions you attempted, whether you got them right, and your attempt counts), your bookmarks, and your mock interview sessions — including your answers, scores and feedback — are saved to your account so they follow you across devices. This data is visible only to you when signed in as your account.",
        "Guest practice: if you practise without an account, your progress and bookmarks are stored only in your browser's local storage on your own device. If you later sign in on that device, that local progress and those bookmarks are merged into your account. Your most recent mock result is also kept in local storage so you can reopen it.",
        "Cookies: signing in sets a session cookie that keeps you signed in and a security (CSRF) cookie that protects account actions. We do not use advertising or analytics trackers in the app, and we do not sell personal data.",
        "Retention and deletion: sign-in sessions, email codes and verification/reset tokens expire automatically. Account and synced practice data are kept while your account exists. There is currently no self-service account deletion or data export inside the app, so please do not add profile details you do not want stored.",
      ]} />} />
      <Route path="*" element={<main className="wrap state"><h2>Page not found</h2><p>That page does not exist.</p><Link className="btn primary" to="/">Go home</Link></main>} />
    </Routes>
    <footer><div className="wrap" style={{display:"flex",gap:28,flexWrap:"wrap",justifyContent:"space-between"}}>
      <div><div className="logo" style={{color:"var(--text)"}}>Placement<b>Prep</b> India</div><p className="small">Free placement preparation for Indian campus placements.<br/>Not affiliated with any company named on this site.</p></div>
      <nav style={{display:"flex",gap:22,flexWrap:"wrap"}} aria-label="Footer">
        <Link to="/companies/">Companies</Link><Link to="/questions/">Questions</Link><Link to="/mock-interview/">Mock Interview</Link>
        <Link to="/roles/">Roles</Link><Link to="/tracks/">Tracks</Link><Link to="/guides/">Guides</Link>
        <Link to="/about/">About</Link><Link to="/privacy/">Privacy</Link>
      </nav>
    </div></footer>
  </>;
}
