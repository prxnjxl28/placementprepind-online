import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Response } from "express";
import { Session, User } from "../models/index.js";
import { cookieSecure, env } from "./env.js";
export const SESSION_COOKIE = "pp_session";
export const CSRF_COOKIE = "pp_csrf";
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);
// Compared against when the email does not exist, so login timing does not reveal accounts.
export const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);
export function publicUser(u: any) {
  return { id: String(u._id), email: u.email ?? null, displayName: u.displayName, role: u.role, emailVerified: Boolean(u.emailVerifiedAt), createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : undefined };
}
export function cookieOpts(httpOnly: boolean, maxAgeMs: number) {
  return { httpOnly, secure: cookieSecure, sameSite: env.COOKIE_SAMESITE, path: "/", maxAge: maxAgeMs, ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}) };
}
export async function createSession(res: Response, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const csrf = randomBytes(32).toString("base64url");
  const ttlMs = env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
  await Session.create({ userId, tokenHash: hashToken(token), csrfTokenHash: hashToken(csrf), expiresAt: new Date(Date.now() + ttlMs) });
  res.cookie(SESSION_COOKIE, token, cookieOpts(true, ttlMs));
  res.cookie(CSRF_COOKIE, csrf, cookieOpts(false, ttlMs));
}
export function clearSessionCookies(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOpts(true, 0));
  res.clearCookie(CSRF_COOKIE, cookieOpts(false, 0));
}
export function parseCookies(req: any): Record<string,string> {
  const out: Record<string,string> = {};
  for (const part of String(req.headers.cookie ?? "").split(";")) {
    const i = part.indexOf("="); if (i > 0) out[part.slice(0,i).trim()] = decodeURIComponent(part.slice(i+1).trim());
  }
  return out;
}
export async function resolveSession(req: any) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const session: any = await Session.findOne({ tokenHash: hashToken(token) }).select("+tokenHash +csrfTokenHash");
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) { await session.deleteOne(); return null; }
  const user: any = await User.findById(session.userId);
  if (!user) return null;
  return { session, user };
}
export function csrfValid(req: any, session: any): boolean {
  const header = String(req.headers["x-csrf-token"] ?? "");
  const cookie = parseCookies(req)[CSRF_COOKIE] ?? "";
  if (!header || header !== cookie) return false;
  const a = Buffer.from(hashToken(header)); const b = Buffer.from(session.csrfTokenHash);
  return a.length === b.length && timingSafeEqual(a, b);
}
