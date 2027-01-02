// Google + email-OTP login routes.
//
// Google is opt-in via env (see lib/social-auth.ts); email OTP reuses the
// Resend mailer. Unconfigured providers answer an honest 503 — the
// frontend disables those options using GET /auth/providers, and no fake
// login ever happens. Successful Google/OTP login sets the exact same
// session + CSRF cookies as email/password login.
import { Router } from "express";
import { EmailOtpRequestSchema, EmailOtpVerifySchema } from "@placementprep/shared";
import { HttpError, rateLimit, requireDb, validateBody } from "../middleware/index.js";
import { cookieOpts, createSession, parseCookies, publicUser } from "../lib/auth.js";
import { env } from "../lib/env.js";
import { mailer } from "../lib/mailer.js";
import {
  OAUTH_STATE_COOKIE, buildGoogleAuthUrl, googleConfig, googleConfigured,
  googleProfileFromCode, newOAuthState, oauthStateParts, providerStatus, stateMatches,
} from "../lib/social-auth.js";
import { requestEmailOtp, verifyEmailOtp } from "../lib/email-otp.js";
import { findOrCreateEmailOtpUser, findOrCreateGoogleUser } from "../lib/user-docs.js";

export const socialRouter = Router();
const authLimit = rateLimit(20, 15 * 60 * 1000);
// OTP sends can spam an inbox: same tighter limit as other email endpoints.
const emailLimit = rateLimit(5, 15 * 60 * 1000);
const wrap = (fn: any) => (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch(next);
const webUrl = (path: string) => `${env.WEB_APP_URL.replace(/\/$/, "")}${path}`;

socialRouter.get("/auth/providers", (_req: any, res: any) =>
  res.json(providerStatus(mailer.configured)));

// --- Google ---
socialRouter.get("/auth/google", requireDb, authLimit, wrap(async (_req: any, res: any) => {
  if (!googleConfigured()) throw new HttpError(503, "google_not_configured", "Google sign-in is not configured on this server yet.");
  const value = newOAuthState();
  const { state, nonce } = oauthStateParts(value)!;
  res.cookie(OAUTH_STATE_COOKIE, value, cookieOpts(true, 10 * 60 * 1000));
  res.redirect(302, buildGoogleAuthUrl(googleConfig, state, nonce));
}));
socialRouter.get("/auth/google/callback", requireDb, authLimit, wrap(async (req: any, res: any) => {
  if (!googleConfigured()) throw new HttpError(503, "google_not_configured", "Google sign-in is not configured on this server yet.");
  const fail = () => res.redirect(302, webUrl("/login/?error=google_failed"));
  const parts = oauthStateParts(parseCookies(req)[OAUTH_STATE_COOKIE]);
  res.clearCookie(OAUTH_STATE_COOKIE, cookieOpts(true, 0));
  const code = String(req.query?.code ?? "");
  if (!parts || !code || !stateMatches(parts.state, req.query?.state)) return fail();
  let profile;
  try {
    profile = await googleProfileFromCode(code, parts.nonce);
  } catch (err: any) {
    // Log the machine-readable reason only — never codes/tokens/profile.
    console.error(`[social] google callback failed error=${err?.message ?? "unknown"}`);
    return fail();
  }
  const user = await findOrCreateGoogleUser(profile);
  await createSession(res, String(user._id));
  return res.redirect(302, webUrl("/dashboard/"));
}));

// --- Email OTP ---
function requireMailer() {
  if (!mailer.configured) throw new HttpError(503, "email_not_configured", "Email sign-in is not configured on this server yet. Please try again later.");
}
socialRouter.post("/auth/email-otp/request", requireDb, emailLimit, validateBody(EmailOtpRequestSchema), wrap(async (req: any, res: any) => {
  requireMailer();
  // Anti-enumeration: the response is identical whether or not this email
  // already has an account — a code is sent either way, and verify creates
  // the account on first login. Cooldown also answers generically (the
  // earlier code stays valid), so resend-spam reveals nothing.
  const result = await requestEmailOtp(req.body.email, (email, code) => mailer.send({
    to: email,
    subject: "Your PlacementPrep India sign-in code",
    text: `Your PlacementPrep India sign-in code is ${code}. It expires in 5 minutes and can be used once.\n\nIf you did not request this, ignore this email — nobody can sign in without the code.`,
  }));
  if (!result.ok && result.reason === "provider_error") {
    throw new HttpError(502, "otp_provider_error", "We could not send the code. Please try again.");
  }
  if (!result.ok && result.reason === "not_configured") requireMailer();
  console.log(`[email-otp] request sent=${result.ok}${!result.ok ? ` reason=${result.reason}` : ""}`);
  res.status(202).json({ ok: true, message: "If that email can receive mail, a 6-digit sign-in code is on its way. It expires in 5 minutes." });
}));
socialRouter.post("/auth/email-otp/verify", requireDb, authLimit, validateBody(EmailOtpVerifySchema), wrap(async (req: any, res: any) => {
  requireMailer();
  const result = await verifyEmailOtp(req.body.email, req.body.code);
  if (!result.ok) {
    const message = result.reason === "expired"
      ? "That code has expired. Request a new one."
      : result.reason === "too_many_attempts"
        ? "Too many wrong attempts. Request a new code."
        : "That code is incorrect.";
    throw new HttpError(401, "otp_invalid", message);
  }
  const user = await findOrCreateEmailOtpUser(req.body.email, req.body.displayName);
  await createSession(res, String(user._id));
  res.json({ user: publicUser(user) });
}));
