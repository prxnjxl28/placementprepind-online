import type { ReactNode } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./routes/Home";
import Dashboard from "./routes/Dashboard";
import Profile from "./routes/Profile";
import { ForgotPassword, Login, Register, ResetPassword, VerifyEmail } from "./routes/Auth";
import { useAuth } from "./lib/auth";
const Placeholder = ({ title }: { title: string }) => <main className="mx-auto max-w-5xl px-6 py-16"><h1 className="text-3xl font-semibold text-pine">{title}</h1><p className="mt-3">This section migrates in a later phase. The live Next.js site remains the production experience until cutover.</p></main>;
function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth(); const location = useLocation();
  if (loading) return <main className="mx-auto max-w-5xl px-6 py-16"><p>Loading…</p></main>;
  if (!user) return <Navigate to="/login/" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
export default function App() {
  const { user, loading, logout } = useAuth(); const navigate = useNavigate();
  return <>
    <header className="border-b"><nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-5 px-6 py-4">
      <Link to="/" className="font-semibold text-pine">PlacementPrep India</Link>
      <Link to="/companies/">Companies</Link><Link to="/roles/">Roles</Link>
      <Link to="/mock-interview/">Mock Interview</Link><Link to="/dashboard/">Dashboard</Link>
      <span className="ml-auto flex items-center gap-4">
        {!loading && (user
          ? <><Link to="/profile/">{user.displayName}</Link><button onClick={async () => { await logout(); navigate("/"); }}>Sign out</button></>
          : <><Link to="/login/">Sign in</Link><Link to="/register/" className="rounded-full bg-pine px-4 py-2 text-white">Create account</Link></>)}
      </span>
    </nav></header>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login/" element={<Login />} />
      <Route path="/register/" element={<Register />} />
      <Route path="/verify-email/" element={<VerifyEmail />} />
      <Route path="/forgot-password/" element={<ForgotPassword />} />
      <Route path="/reset-password/" element={<ResetPassword />} />
      <Route path="/dashboard/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/profile/" element={<Protected><Profile /></Protected>} />
      <Route path="/companies/" element={<Placeholder title="Companies" />} />
      <Route path="/roles/" element={<Placeholder title="Roles" />} />
      <Route path="/tracks/" element={<Placeholder title="Tracks" />} />
      <Route path="/guides/" element={<Placeholder title="Guides" />} />
      <Route path="/mock-interview/" element={<Placeholder title="Mock Interview" />} />
      <Route path="/about/" element={<Placeholder title="About" />} />
      <Route path="/privacy/" element={<Placeholder title="Privacy" />} />
      <Route path="*" element={<Placeholder title="Not found" />} />
    </Routes>
  </>;
}
