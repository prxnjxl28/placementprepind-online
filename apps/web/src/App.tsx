import type { ReactNode } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./routes/Home";
import Dashboard from "./routes/Dashboard";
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
  const { user, loading, logout } = useAuth(); const navigate = useNavigate();
  return <>
    <header className="nav"><nav className="wrap nav-in" aria-label="Main">
      <Link to="/" className="logo" style={{color:"var(--text)",fontSize:18}}>Placement<b>Prep</b> India</Link>
      <NavLink to="/companies/">Companies</NavLink>
      <NavLink to="/questions/">Questions</NavLink>
      <NavLink to="/mock-interview/">Mock Interview</NavLink>
      <NavLink to="/dashboard/">Dashboard</NavLink>
      <span style={{marginLeft:"auto",display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
        {!loading && (user
          ? <><Link to="/profile/">{user.displayName}</Link><button className="btn" style={{padding:"7px 14px"}} onClick={async () => { await logout(); navigate("/"); }}>Sign out</button></>
          : <><Link to="/login/">Sign in</Link><Link to="/register/" className="btn primary" style={{padding:"8px 16px"}}>Create account</Link></>)}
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
      <Route path="/companies/" element={<P.Companies />} />
      <Route path="/companies/:slug/" element={<P.CompanyDetail />} />
      <Route path="/questions/" element={<P.Questions />} />
      <Route path="/mock-interview/" element={<P.Mock />} />
      <Route path="/roles/" element={<P.Simple title="Role-wise preparation" body={["Prepare by target role — software engineer, data analyst, QA and more — with role-matched mock interviews and question practice.","Pick a role in the mock interview setup to start practising the questions that role actually gets asked."]} />} />
      <Route path="/tracks/" element={<P.Simple title="Interview tracks" body={["Structured tracks across DSA, DBMS, OS, networks, aptitude and HR — practise topic by topic in the question bank."]} />} />
      <Route path="/guides/" element={<P.Simple title="Placement guides" body={["Practical guidance: how campus drives work, how to structure answers with STAR, and how to plan the last 30 days before placements."]} />} />
      <Route path="/about/" element={<P.Simple title="About PlacementPrep India" body={["PlacementPrep India is a free placement-preparation platform built for Indian campus placements: company-wise preparation, a large verified question bank and mock interviews with honest feedback labelling.","We never invent user counts, success rates or placement claims, and keyword-based feedback is never presented as AI evaluation."]} />} />
      <Route path="/privacy/" element={<P.Simple title="Privacy" body={["Your account, progress and interview history are visible only to you. Practice bookmarks and progress on the question bank page are stored on your own device.","We do not sell personal data."]} />} />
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
