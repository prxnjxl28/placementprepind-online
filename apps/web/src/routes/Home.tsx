import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { COMPANIES, MCQS, STATS } from "../lib/content";
import { CompanyCard } from "./Pages";
export default function Home(){
  const [stats,setStats]=useState<any>(null);
  useEffect(()=>{api.stats().then(setStats).catch(()=>{});},[]);
  const total=stats?.totalQuestions??STATS.questions;
  return <main>
    <div className="wrap hero">
      <span className="eyebrow">Free for Indian campus placements</span>
      <h1>Practise your placement interview <span className="grad">out loud, with confidence.</span></h1>
      <p className="sub">Company-wise preparation, a {total.toLocaleString("en-IN")}-question bank and mock interviews with honest, clearly labelled feedback.</p>
      <p style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginTop:28}}>
        <Link className="btn primary" to="/mock-interview/">Start free mock interview</Link>
        <Link className="btn" to="/companies/">Prepare by company</Link>
      </p>
      <p className="small muted" style={{marginTop:16}}>AI scoring runs only when configured and available. Otherwise you get clearly labelled keyword-based practice feedback — never presented as AI evaluation.</p>
    </div>
    <div className="wrap"><div className="grid g4">
      {[[total.toLocaleString("en-IN"),"practice questions"],[String(STATS.companies),"companies covered"],[String(STATS.roles),"roles covered"],[String(STATS.tracks),"interview tracks"]].map(([n,l])=>
      <div key={l} className="card" style={{textAlign:"center"}}><div className="stat">{n}</div><p className="muted small" style={{margin:0}}>{l}</p></div>)}
    </div></div>
    <section className="wrap block"><h2>Everything you need to prepare</h2><p className="muted">Real workflows, no filler.</p>
      <div className="grid g3" style={{marginTop:20}}>
        {[["Company mode","Rounds, focus areas and curated practice for the companies visiting your campus.","/companies/"],
          ["Question bank","Search and filter by topic and difficulty, bookmark, and track your accuracy.","/questions/"],
          ["Mock interviews","Role-based questions with instant practice feedback and saved history.","/mock-interview/"]].map(([t,d,to])=>
        <Link key={t} to={to} className="card"><h3 style={{marginTop:0}}>{t}</h3><p className="muted">{d}</p><span className="small" style={{color:"var(--cyan)"}}>Open →</span></Link>)}
      </div></section>
    <section className="wrap block"><h2>Prepare for top companies</h2><p className="muted">Curated practice based on publicly reported patterns. Not affiliated with any company.</p>
      <div className="company-grid" style={{marginTop:20}}>{COMPANIES.map(c=><CompanyCard key={c.slug} c={c}/>)}</div>
      <p style={{marginTop:18}}><Link className="btn" to="/companies/">View all companies</Link></p></section>
    <section className="wrap block"><div className="grid g2">
      <div className="card"><h3 style={{marginTop:0}}>Question bank preview</h3>{MCQS.slice(0,3).map(m=><p key={m.id}><span className="chip">{m.topic}</span> {m.prompt}</p>)}<Link className="btn primary" to="/questions/">Practice now</Link></div>
      <div className="card"><h3 style={{marginTop:0}}>Mock interview preview</h3><p className="muted">“Explain a project you built end to end. What was hardest?”</p><p className="muted small">Five questions · instant keyword-based practice feedback · saved history when signed in.</p><Link className="btn primary" to="/mock-interview/">Try a mock</Link></div>
    </div></section>
  </main>;
}
