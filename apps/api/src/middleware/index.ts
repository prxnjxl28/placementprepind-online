import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { ZodError, type ZodSchema } from "zod";
import { dbState } from "../lib/db.js";
import { csrfValid, resolveSession } from "../lib/auth.js";
export class HttpError extends Error { constructor(public status:number, public code:string, message:string){ super(message); } }
export function requestId(req:Request,res:Response,next:NextFunction){ const id=randomUUID(); (req as any).requestId=id; res.setHeader("x-request-id",id); next(); }
export function validateQuery(schema:ZodSchema){ return (req:Request,_res:Response,next:NextFunction)=>{ const r=schema.safeParse(req.query); if(!r.success) return next(new HttpError(400,"validation_error",r.error.issues.map(i=>i.message).join("; "))); (req as any).validatedQuery=r.data; next(); }; }
export function validateBody(schema:ZodSchema){ return (req:Request,_res:Response,next:NextFunction)=>{ const r=schema.safeParse(req.body); if(!r.success) return next(new HttpError(400,"validation_error",r.error.issues.map(i=>i.message).join("; "))); req.body=r.data; next(); }; }
export function requireDb(_req:Request,_res:Response,next:NextFunction){
  if (dbState() !== "connected") return next(new HttpError(503,"database_unavailable","Accounts are unavailable right now. Please try again later."));
  next();
}
export async function requireAuth(req:Request,_res:Response,next:NextFunction){
  try {
    const resolved = await resolveSession(req);
    if (!resolved) return next(new HttpError(401,"unauthorized","Please sign in to continue."));
    (req as any).user = resolved.user; (req as any).session = resolved.session; next();
  } catch (e) { next(e); }
}
export function requireCsrf(req:Request,_res:Response,next:NextFunction){
  if (["GET","HEAD","OPTIONS"].includes(req.method)) return next();
  if (!csrfValid(req, (req as any).session)) return next(new HttpError(403,"csrf_failed","Security check failed. Refresh the page and try again."));
  next();
}
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(max: number, windowMs: number) {
  return (req:Request,_res:Response,next:NextFunction)=>{
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    if (buckets.size > 10000) for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) { buckets.set(key, { count: 1, resetAt: now + windowMs }); return next(); }
    if (bucket.count >= max) return next(new HttpError(429,"rate_limited","Too many attempts. Please wait and try again."));
    bucket.count++; next();
  };
}
export function notFound(_req:Request,_res:Response,next:NextFunction){ next(new HttpError(404,"not_found","Route not found.")); }
export function errorHandler(err:unknown,req:Request,res:Response,_next:NextFunction){
  const dup = (err as any)?.code === 11000;
  const status = err instanceof HttpError ? err.status : err instanceof ZodError ? 400 : dup ? 409 : typeof (err as any)?.status === "number" ? (err as any).status : 500;
  const code = err instanceof HttpError ? err.code : status===400 ? "validation_error" : dup ? "conflict" : (err as any)?.code ?? "internal_error";
  const message = status===500 ? "Internal server error." : dup ? "That record already exists." : (err as Error).message;
  if (status===500) console.error("api_error", (req as any).requestId, (err as Error)?.name);
  res.status(status).json({ error:{ code, message, requestId:(req as any).requestId } });
}
