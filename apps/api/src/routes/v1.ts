
import { Router } from "express";
import { AnswerSubmitSchema, ContentStatsSchema, HealthSchema, QuestionQuerySchema, ScoreRequestSchema } from "@placementprep/shared";
import { readFileSync } from "node:fs";
import path from "node:path";
// Verified counts live in packages/content/manifest.json (Phase 1 audit).
const manifest = JSON.parse(readFileSync(path.resolve(process.cwd(), "../../packages/content/manifest.json"), "utf8"));
const seed = JSON.parse(readFileSync(path.resolve(process.cwd(), "../../packages/content/seed-questions.json"), "utf8")).items;
const publicQ = (i:any)=>({ stableId:i.stableId, kind:i.kind, prompt:i.prompt, topic:i.topic, level:i.level, options:i.options, companySlug:i.companySlug, source:i.source, basis:i.basis });
const seedFilter = (q:any)=>seed.filter((i:any)=>(!q.kind||i.kind===q.kind)&&(!q.company||i.companySlug===q.company)&&(!q.topic||i.topic===q.topic)&&(!q.level||i.level===q.level)&&(!q.q||i.prompt.toLowerCase().includes(q.q.toLowerCase())));
import { dbState } from "../lib/db.js";
import { env } from "../lib/env.js";
import { Question } from "../models/index.js";
import { HttpError, validateBody, validateQuery } from "../middleware/index.js";
import { userRouter } from "./user.js";
import { socialRouter } from "./social.js";
import { mailer } from "../lib/mailer.js";
export const v1 = Router();
v1.use(userRouter);
v1.use(socialRouter);
v1.get("/health", (_req,res)=>{ res.json(HealthSchema.parse({ status:"ok", service:"placementprep-api", version:"v1", database:dbState(), environment:env.NODE_ENV, email: mailer.configured ? "configured" : "not_configured" })); });
v1.get("/content/stats", async (_req,res,next)=>{ try{
  // Honest counts: totalQuestions = actually reachable via GET /questions
  // here; manifestQuestions = full verified production bank (not all seeded).
  if (dbState()==="connected") { const total=await Question.countDocuments({status:"published"}); if(total>0) return res.json(ContentStatsSchema.parse({ totalQuestions:total, distinctQuestions:total, reachableQuestions:total, manifestQuestions:manifest.totalQuestions, companies:manifest.companies, roles:manifest.roles, source:"database" })); }
  res.json(ContentStatsSchema.parse({ totalQuestions:seed.length, distinctQuestions:seed.length, reachableQuestions:seed.length, manifestQuestions:manifest.totalQuestions, companies:manifest.companies, roles:manifest.roles, source:"seed-manifest" }));
}catch(e){ next(e); } });
v1.get("/questions", validateQuery(QuestionQuerySchema), async (req,res,next)=>{ try{
  const q=(req as any).validatedQuery;
  if (dbState()==="connected") {
    const filter:any={status:"published"}; if(q.kind)filter.kind=q.kind; if(q.company)filter.companySlug=q.company; if(q.topic)filter.topic=q.topic; if(q.level)filter.level=q.level;
    if(q.q)filter.prompt={$regex:q.q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),$options:"i"};
    const [items,total]=await Promise.all([Question.find(filter).select("-answerIndex -explain").sort({stableId:1}).skip(q.offset).limit(q.limit).lean(), Question.countDocuments(filter)]);
    if (total>0) return res.json({ items:items.map(publicQ), total, source:"database" });
  }
  // DB empty/unavailable: serve curated seed subset so the bank is never a
  // dead end. Answer key is stripped here exactly as for DB rows.
  const all=seedFilter(q);
  res.json({ items:all.slice(q.offset,q.offset+q.limit).map(publicQ), total:all.length, source:"seed", note:"Curated seed subset; full verified bank is in production data." });
}catch(e){ next(e); } });
// Server-side answer check: the key never ships in list responses; it is
// revealed only after the student submits an answer for that question.
v1.post("/questions/:stableId/answer", validateBody(AnswerSubmitSchema), async (req,res,next)=>{ try{
  const { selectedIndex }=(req as any).validatedBody ?? req.body;
  let item:any = seed.find((i:any)=>i.stableId===req.params.stableId);
  if (!item && dbState()==="connected") item = await Question.findOne({stableId:req.params.stableId,status:"published"}).lean();
  if (!item || typeof item.answerIndex!=="number") return next(new HttpError(404,"question_not_found","Question not found."));
  res.json({ correct: selectedIndex===item.answerIndex, correctIndex:item.answerIndex, explain:item.explain??"" });
}catch(e){ next(e); } });
// Honesty contract: no LLM key -> clean 503, never fake AI scoring. Keyword fallback runs in the browser, labelled.
v1.post("/ai/score", validateBody(ScoreRequestSchema), (_req,_res,next)=>{ if(!env.LLM_API_KEY) return next(new HttpError(503,"ai_not_configured","AI scoring is not configured.")); next(new HttpError(501,"not_implemented","AI scoring arrives in Phase 6.")); });
