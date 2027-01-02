import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { generateKeyPairSync, createSign } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { connectDb, disconnectDb } from "../src/lib/db.js";
import { EmailOtp, User } from "../src/models/index.js";
import {
  buildGoogleAuthUrl, clearJwksCache, googleConfigured, googleProfileFromCode,
  providerStatus, verifyIdToken, type GoogleConfig,
} from "../src/lib/social-auth.js";
import { hashOtp, requestEmailOtp, verifyEmailOtp } from "../src/lib/email-otp.js";
import { findOrCreateEmailOtpUser, findOrCreateGoogleUser } from "../src/lib/user-docs.js";

let mongo: MongoMemoryServer, server: Server, base = "";
before(async () => {
  mongo = await MongoMemoryServer.create();
  assert.equal(await connectDb(mongo.getUri()), "connected");
  server = createApp().listen(0);
  await new Promise(r => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as any).port}/api/v1`;
});
after(async () => { server.close(); await disconnectDb(); await mongo.stop(); });

async function call(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = { ...(init.body ? { "content-type": "application/json" } : {}) };
  const r = await fetch(`${base}${path}`, { ...init, headers, redirect: "manual" });
  const body: any = await r.json().catch(() => ({}));
  return { status: r.status, body, headers: r.headers };
}
const post = (path: string, data: unknown) => call(path, { method: "POST", body: JSON.stringify(data) });

// --- Providers / not-configured honesty (test env has no Google/Resend) ---
test("providers endpoint reports google + emailOtp unconfigured in test env", async () => {
  const r = await call("/auth/providers");
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { email: true, google: { configured: false }, emailOtp: { configured: false } });
});
test("google start + callback return honest 503 when unconfigured", async () => {
  const start = await call("/auth/google");
  assert.equal(start.status, 503); assert.equal(start.body.error.code, "google_not_configured");
  const cb = await call("/auth/google/callback?code=x&state=y");
  assert.equal(cb.status, 503); assert.equal(cb.body.error.code, "google_not_configured");
});
test("email OTP endpoints return honest 503 when mailer unconfigured", async () => {
  const req = await post("/auth/email-otp/request", { email: "otp@example.com" });
  assert.equal(req.status, 503); assert.equal(req.body.error.code, "email_not_configured");
  const ver = await post("/auth/email-otp/verify", { email: "otp@example.com", code: "123456" });
  assert.equal(ver.status, 503); assert.equal(ver.body.error.code, "email_not_configured");
});
test("googleConfigured requires all three vars; providerStatus shape", () => {
  const full: GoogleConfig = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s", GOOGLE_REDIRECT_URI: "https://x/cb" };
  assert.equal(googleConfigured(full), true);
  assert.equal(googleConfigured({ ...full, GOOGLE_CLIENT_SECRET: " " }), false);
  assert.deepEqual(providerStatus(true, full),
    { email: true, google: { configured: true }, emailOtp: { configured: true } });
  const url = new URL(buildGoogleAuthUrl(full, "st", "nn"));
  assert.equal(url.origin + url.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.equal(url.searchParams.get("redirect_uri"), "https://x/cb");
  assert.equal(url.searchParams.get("state"), "st");
  assert.equal(url.searchParams.get("nonce"), "nn");
  assert.match(url.searchParams.get("scope") ?? "", /openid/);
});

// --- Email OTP logic with a mocked sender ---
const sentCodes = new Map<string, string>();
const mockSender = async (email: string, code: string) => { sentCodes.set(email, code); return { sent: true }; };

test("OTP request stores only a hash; verify succeeds once, reuse fails", async () => {
  const email = "otp-user@example.com";
  assert.deepEqual(await requestEmailOtp(email, mockSender), { ok: true });
  const code = sentCodes.get(email)!;
  assert.match(code, /^\d{6}$/);
  const stored: any = await EmailOtp.findOne({ email }).select("+codeHash");
  assert.equal(stored.codeHash, hashOtp(email, code));
  assert.notEqual(stored.codeHash, code);
  assert.ok(stored.expiresAt.getTime() > Date.now());
  assert.deepEqual(await verifyEmailOtp(email, code), { ok: true });
  assert.deepEqual(await verifyEmailOtp(email, code), { ok: false, reason: "invalid" });
});
test("OTP resend cooldown, and a new code invalidates the old one", async () => {
  const email = "otp-cooldown@example.com";
  await requestEmailOtp(email, mockSender);
  const first = sentCodes.get(email)!;
  assert.deepEqual(await requestEmailOtp(email, mockSender), { ok: false, reason: "cooldown" });
  // Age the record past the cooldown, then request again.
  await EmailOtp.collection.updateMany({ email }, { $set: { createdAt: new Date(Date.now() - 61_000) } });
  assert.deepEqual(await requestEmailOtp(email, mockSender), { ok: true });
  const second = sentCodes.get(email)!;
  if (second !== first) assert.equal((await verifyEmailOtp(email, first)).ok, false);
  assert.deepEqual(await verifyEmailOtp(email, second), { ok: true });
});
test("OTP wrong attempts lock after 5; expired code rejected", async () => {
  const email = "otp-lock@example.com";
  await requestEmailOtp(email, mockSender);
  const code = sentCodes.get(email)!;
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 4; i++) assert.deepEqual(await verifyEmailOtp(email, wrong), { ok: false, reason: "invalid" });
  assert.deepEqual(await verifyEmailOtp(email, wrong), { ok: false, reason: "too_many_attempts" });
  assert.deepEqual(await verifyEmailOtp(email, code), { ok: false, reason: "too_many_attempts" });

  const email2 = "otp-expired@example.com";
  await requestEmailOtp(email2, mockSender);
  await EmailOtp.updateMany({ email: email2 }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  assert.deepEqual(await verifyEmailOtp(email2, sentCodes.get(email2)!), { ok: false, reason: "expired" });
});
test("OTP provider failure leaves no live code behind", async () => {
  const email = "otp-fail@example.com";
  const r = await requestEmailOtp(email, async () => ({ sent: false, reason: "provider_error" as const }));
  assert.deepEqual(r, { ok: false, reason: "provider_error" });
  assert.equal(await EmailOtp.countDocuments({ email }), 0);
});
test("email-OTP user creation, then linking to the same account", async () => {
  const u1: any = await findOrCreateEmailOtpUser("otp-new@example.com", "Otp New");
  assert.equal(u1.displayName, "Otp New"); assert.ok(u1.emailVerifiedAt); assert.ok(!u1.passwordHash);
  const u2: any = await findOrCreateEmailOtpUser("otp-new@example.com");
  assert.equal(String(u2._id), String(u1._id));
  assert.equal(await User.countDocuments({ email: "otp-new@example.com" }), 1);
});

// --- Google ID-token verification + code exchange, mocked fetch ---
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk: any = publicKey.export({ format: "jwk" });
const b64 = (v: string | Buffer) => Buffer.from(v).toString("base64url");
function signIdToken(claims: Record<string, unknown>, kid = "test-kid") {
  const header = b64(JSON.stringify({ alg: "RS256", kid, typ: "JWT" }));
  const payload = b64(JSON.stringify(claims));
  const sig = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
  return `${header}.${payload}.${b64(sig)}`;
}
const now = Math.floor(Date.now() / 1000);
const googleCfg: GoogleConfig = {
  GOOGLE_CLIENT_ID: "client-123", GOOGLE_CLIENT_SECRET: "secret",
  GOOGLE_REDIRECT_URI: "https://api-staging.placementprepind.online/api/v1/auth/google/callback",
};
function mockGoogleFetch(idToken: string, seen: any[] = []) {
  return async (url: any, init: any = {}) => {
    seen.push({ url: String(url), init });
    if (String(url).includes("oauth2.googleapis.com/token")) {
      return { ok: true, status: 200, json: async () => ({ id_token: idToken }) } as Response;
    }
    return { ok: true, status: 200, json: async () => ({ keys: [{ ...jwk, kid: "test-kid" }] }) } as Response;
  };
}
const baseClaims = {
  iss: "https://accounts.google.com", aud: "client-123", sub: "google-sub-1",
  email: "Person@Example.com", email_verified: true, name: "Person Example",
  iat: now, exp: now + 600, nonce: "nonce-1",
};

test("googleProfileFromCode exchanges code and verifies ID token", async () => {
  clearJwksCache();
  const seen: any[] = [];
  const profile = await googleProfileFromCode("auth-code", "nonce-1", googleCfg,
    mockGoogleFetch(signIdToken(baseClaims), seen) as any);
  assert.deepEqual(profile, {
    providerId: "google-sub-1", email: "person@example.com",
    emailVerified: true, displayName: "Person Example",
  });
  const tokenCall = seen.find(s => s.url.includes("oauth2.googleapis.com/token"));
  assert.match(String(tokenCall.init.body), /grant_type=authorization_code/);
  assert.match(String(tokenCall.init.body), /redirect_uri=https%3A%2F%2Fapi-staging/);
});
test("ID token rejected on wrong aud / iss / nonce / expiry / tamper", async () => {
  const opts = {
    jwksUrl: "https://www.googleapis.com/oauth2/v3/certs", audience: "client-123",
    issuers: ["accounts.google.com", "https://accounts.google.com"], nonce: "nonce-1",
  };
  const fetchFn = mockGoogleFetch("") as any;
  await assert.rejects(verifyIdToken(signIdToken({ ...baseClaims, aud: "other" }), { ...opts, fetchFn }), /audience/);
  await assert.rejects(verifyIdToken(signIdToken({ ...baseClaims, iss: "https://evil.example" }), { ...opts, fetchFn }), /issuer/);
  await assert.rejects(verifyIdToken(signIdToken({ ...baseClaims, nonce: "nope" }), { ...opts, fetchFn }), /nonce/);
  await assert.rejects(verifyIdToken(signIdToken({ ...baseClaims, exp: now - 10 }), { ...opts, fetchFn }), /expired/);
  const good = signIdToken(baseClaims);
  const tampered = `${good.split(".")[0]}.${b64(JSON.stringify({ ...baseClaims, sub: "attacker" }))}.${good.split(".")[2]}`;
  await assert.rejects(verifyIdToken(tampered, { ...opts, fetchFn }), /signature/);
});
test("unverified Google email is dropped so it can never link accounts", async () => {
  const profile = await googleProfileFromCode("c", "nonce-1", googleCfg,
    mockGoogleFetch(signIdToken({ ...baseClaims, sub: "sub-2", email_verified: false })) as any);
  assert.equal(profile.email, null); assert.equal(profile.emailVerified, false);
});
test("Google user: create, reuse by googleId, link by verified email", async () => {
  const created: any = await findOrCreateGoogleUser(
    { providerId: "g-1", email: "guser@example.com", emailVerified: true, displayName: "G User" });
  assert.ok(created.emailVerifiedAt); assert.ok(!created.passwordHash);
  const again: any = await findOrCreateGoogleUser(
    { providerId: "g-1", email: "guser@example.com", emailVerified: true, displayName: "G User" });
  assert.equal(String(again._id), String(created._id));

  // Existing password account + Google sign-in with same verified email links.
  const reg = await post("/auth/register",
    { email: "linkme@example.com", password: "correct horse battery", displayName: "Link Me" });
  assert.equal(reg.status, 201);
  const linked: any = await findOrCreateGoogleUser(
    { providerId: "g-2", email: "linkme@example.com", emailVerified: true, displayName: "Link Me" });
  assert.equal(String(linked._id), reg.body.user.id);
  assert.equal(linked.googleId, "g-2"); assert.ok(linked.emailVerifiedAt);
  assert.equal(await User.countDocuments({ email: "linkme@example.com" }), 1);
  // Password login still works for the linked account.
  assert.equal((await post("/auth/login",
    { email: "linkme@example.com", password: "correct horse battery" })).status, 200);
});
