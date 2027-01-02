
import { Router } from "express";
import { ContentStatsSchema, HealthSchema, QuestionQuerySchema, ScoreRequestSchema } from "@placementprep/shared";
import { readFileSync } from "node:fs";
import path from "node:path";
// Verified counts live in packages/content/manifest.json (Phase 1 audit).
const manifest = JSON.parse(readFileSync(path.resolve(process.cwd(), "../../packages/content/manifest.json"), "utf8"));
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
  if (dbState()==="connected") { const total=await Question.countDocuments({status:"published"}); if(total>0) return res.json(ContentStatsSchema.parse({ totalQuestions:total, distinctQuestions:total, companies:manifest.companies, roles:manifest.roles, source:"database" })); }
  res.json(ContentStatsSchema.parse({ totalQuestions:manifest.totalQuestions, distinctQuestions:manifest.distinctQuestions, companies:manifest.companies, roles:manifest.roles, source:"seed-manifest" }));
}catch(e){ next(e); } });
v1.get("/questions", validateQuery(QuestionQuerySchema), async (req,res,next)=>{ try{
  const q=(req as any).validatedQuery;
  if (dbState()!=="connected") return res.json({ items:[], total:0, source:"seed-manifest", note:"Question seeding is a later phase; counts come from the verified manifest." });
  const filter:any={status:"published"}; if(q.kind)filter.kind=q.kind; if(q.company)filter.companySlug=q.company;
  // Never ship the answer key to unauthenticated clients.
  const [items,total]=await Promise.all([Question.find(filter).select("-answerIndex -explain").skip(q.offset).limit(q.limit).lean(), Question.countDocuments(filter)]);
  if (total===0 && !q.kind && !q.company) return res.json({ items:[], total:0, source:"seed-manifest", note:"Question seeding is a later phase; counts come from the verified manifest." });
  res.json({ items, total, source:"database" });
}catch(e){ next(e); } });
// Honesty contract: no LLM key -> clean 503, never fake AI scoring. Keyword fallback runs in the browser, labelled.
v1.post("/ai/score", validateBody(ScoreRequestSchema), (_req,_res,next)=>{ if(!env.LLM_API_KEY) return next(new HttpError(503,"ai_not_configured","AI scoring is not configured.")); next(new HttpError(501,"not_implemented","AI scoring arrives in Phase 6.")); });
