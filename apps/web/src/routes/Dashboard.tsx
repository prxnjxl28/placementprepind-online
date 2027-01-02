import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
export default function Dashboard(){
  const {user}=useAuth(); const [data,setData]=useState<any>(null); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
  useEffect(()=>{api.dashboard().then(setData).catch(e=>setError(e instanceof ApiError&&e.status===401?"Your session expired. Please sign in again.":e?.message??"Could not load your dashboard."));},[]);
  if(error)return <main className="wrap" style={{paddingTop:44}}><p role="alert" className="banner err">{error}</p><p><Link className="btn primary" to="/login/">Sign in</Link></p></main>;
  if(!data)return <main className="wrap" style={{paddingTop:44}} aria-busy="true"><div className="grid g3"><div className="skeleton"/><div className="skeleton"/><div className="skeleton"/></div></main>;
  const apt=data.progress.aptitude, quiz=data.progress.quiz;
  const acc=(a:any)=>a.attempted?Math.round(a.correct/a.attempted*100):0;
  return <main className="wrap" style={{paddingTop:44}}>
    <p className="eyebrow">Your dashboard</p>
    <h2 style={{marginTop:14}}>Welcome back, {user?.displayName??data.user.displayName}</h2>
    <p className="muted">Your real practice data — only visible to you.</p>
    {!data.user.emailVerified&&data.user.email&&<div className="banner warn" style={{margin:"16px 0"}}>Your email is not verified yet. <button className="btn" style={{padding:"4px 12px"}} onClick={async()=>{try{setNotice((await api.requestVerification(data.user.email)).message);}catch(e:any){setNotice(e?.message??"Could not send a verification link.");}}}>Send a verification link</button>{notice&&<p style={{margin:"8px 0 0"}}>{notice}</p>}</div>}
    <div className="grid g4" style={{margin:"22px 0"}}>
      {[["Interviews completed",data.interviews.total],["Average score",data.interviews.averageScore==null?"—":data.interviews.averageScore.toFixed(1)+"/10"],["Questions completed",data.questionProgress?.completed??0],["Bookmarked questions",data.questionProgress?.bookmarked??0]].map(([l,n])=>
      <section key={l as string} className="card"><p className="muted small" style={{margin:0}}>{l}</p><p className="stat">{n}</p></section>)}
    </div>
    <div className="grid g2">
      <section className="card"><h3 style={{marginTop:0}}>Skill progress</h3>
        {[["Question bank",{attempted:data.questionProgress?.completed??0,correct:data.questionProgress?.correct??0}],["Aptitude",apt],["Quiz",quiz]].map(([l,a]:any)=><div key={l} style={{marginBottom:16}}><div style={{display:"flex",justifyContent:"space-between"}}><span>{l}</span><span className="muted small">{a.correct}/{a.attempted} correct · {acc(a)}%</span></div><div className="progress" style={{marginTop:6}}><i style={{width:acc(a)+"%"}}/></div></div>)}
        <p className="muted small">Quiz best score: {quiz.bestScore}</p></section>
      <section className="card"><h3 style={{marginTop:0}}>Recommended next steps</h3>
        <p>{data.interviews.total===0?"Start your first mock interview to build a baseline.":"Keep the streak: one mock and ten questions today."}</p>
        <p style={{display:"flex",gap:10,flexWrap:"wrap"}}><Link className="btn primary" to="/mock-interview/">Mock interview</Link><Link className="btn" to="/questions/">Practice questions</Link><Link className="btn" to="/companies/">Company prep</Link></p></section>
    </div>
    <section className="card" style={{marginTop:16}}><h3 style={{marginTop:0}}>Recent activity</h3>
      {data.interviews.recent.length?<ul>{data.interviews.recent.map((i:any)=><li key={i._id}><Link to={`/dashboard/interviews/${i._id}/`} style={{color:"var(--cyan)"}}>{new Date(i.createdAt).toLocaleDateString("en-IN")} — {i.roleLabel??i.companySlug??i.roleSlug??i.trackSlug??"Mock interview"} · {i.difficulty??""} · {i.overallScore??"—"}/10 · {i.scoringMode==="ai"?"AI scoring":"Keyword-based practice feedback"}</Link></li>)}</ul>
      :<p className="muted">No saved interviews yet. <Link to="/mock-interview/" style={{color:"var(--cyan)"}}>Start a mock interview</Link> and your history will appear here.</p>}
      <p><Link to="/profile/" className="small" style={{color:"var(--cyan)"}}>Edit profile and preferences →</Link></p></section>
  </main>;
}

export function InterviewDetail(){
  const { id } = useParams(); const [data,setData]=useState<any>(null); const [error,setError]=useState("");
  useEffect(()=>{ if(id) api.interview(id).then(setData).catch((e:any)=>setError(e?.message??"Could not load this attempt.")); },[id]);
  if(error)return <main className="wrap" style={{paddingTop:44}}><p role="alert" className="banner err">{error}</p><p><Link className="btn" to="/dashboard/">Back to dashboard</Link></p></main>;
  if(!data)return <main className="wrap" style={{paddingTop:44}} aria-busy="true"><div className="skeleton"/></main>;
  const i=data.interview;
  return <main className="wrap" style={{paddingTop:44,maxWidth:820}}>
    <Link to="/dashboard/" className="muted small">← Dashboard</Link>
    <h2 style={{marginTop:14}}>{i.roleLabel??i.roleSlug??"Mock interview"} · {i.difficulty}</h2>
    <p className="muted">{new Date(i.completedAt??i.createdAt).toLocaleString("en-IN")} · {i.scoringMode==="ai"?"AI scoring":"Keyword-based practice feedback — not AI evaluation"}</p>
    <div className="card" style={{textAlign:"center",margin:"18px 0"}}><div className="stat">{i.overallScore??"—"}/10</div></div>
    {data.answers.map((a:any,idx:number)=><article key={a._id??idx} className="card" style={{marginBottom:12}}>
      <p style={{fontWeight:600}}>{a.question}</p><p className="muted small">Your answer: {a.answer||"(skipped)"}</p>
      <p className="small">Score {a.score??"—"}/10 — {a.feedback??""}</p></article>)}
    <p><Link className="btn primary" to="/mock-interview/">Practice again</Link></p>
  </main>;
}
