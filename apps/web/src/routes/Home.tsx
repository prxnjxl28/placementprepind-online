
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { api } from "../lib/api";
import type { ContentStats } from "@placementprep/shared";
export default function Home(){
  const [stats,setStats]=useState<ContentStats|null>(null); const reduce=useReducedMotion();
  useEffect(()=>{ api.stats().then(setStats).catch(()=>{}); },[]);
  return <main className="mx-auto max-w-5xl px-6 py-16">
    <motion.h1 initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} className="text-4xl font-semibold text-pine">Practise your placement interview out loud.</motion.h1>
    <p className="mt-4 max-w-2xl">Free voice mock interviews for Indian campus placements{stats?` — ${stats.totalQuestions.toLocaleString("en-IN")} practice questions across ${stats.companies} companies and ${stats.roles} roles`:""}.</p>
    <p className="mt-3 max-w-2xl text-sm opacity-80">AI scoring and transcription run only when the AI service is configured and available. Otherwise you get clearly labelled keyword-based practice feedback in your browser — never presented as AI evaluation.</p>
    <a className="mt-8 inline-block rounded-full bg-pine px-6 py-3 text-white" href="/mock-interview/">Start Free Mock Interview</a>
  </main>;
}
