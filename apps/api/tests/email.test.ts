import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { MongoMemoryServer } from "mongodb-memory-server";

// Configure the Resend mailer BEFORE importing the app (env is parsed at
// import). The provider HTTP call is mocked below, so this verifies our
// integration code and token flows — it does NOT prove live Resend
// delivery, which needs a real key and verified sender domain.
process.env.EMAIL_PROVIDER = "resend";
process.env.EMAIL_API_KEY = "test-key-not-real";
process.env.EMAIL_FROM = "PlacementPrep India <no-reply@example.com>";
process.env.WEB_APP_URL = "https://staging.example.com";

type SentMail = { to: string[]; subject: string; text: string };
const sentMail: SentMail[] = [];
let providerOk = true;
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: any, init: any) => {
  if (String(url).startsWith("https://api.resend.com/")) {
    assert.equal(init.headers.authorization, "Bearer test-key-not-real");
    sentMail.push(JSON.parse(init.body));
    return new Response(JSON.stringify(providerOk ? { id: "mock" } : { message: "nope" }), {
      status: providerOk ? 200 : 422,
      headers: { "content-type": "application/json" },
    });
  }
  return realFetch(url, init);
}) as typeof fetch;

const { createApp } = await import("../src/app.js");
const { connectDb, disconnectDb } = await import("../src/lib/db.js");
const { AuthToken, Session, User } = await import("../src/models/index.js");
const { createMailer } = await import("../src/lib/mailer.js");

let mongo: MongoMemoryServer, server: Server, base = "";
before(async () => {
  mongo = await MongoMemoryServer.create();
  assert.equal(await connectDb(mongo.getUri()), "connected");
  server = createApp().listen(0);
  await new Promise(r => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as any).port}/api/v1`;
});
after(async () => { server.close(); await disconnectDb(); await mongo.stop(); globalThis.fetch = realFetch; });

async function post(path: string, data: unknown, cookie = "") {
  const r = await realFetch(`${base}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(data),
  });
  return { status: r.status, body: await r.json().catch(() => ({})), setCookie: r.headers.get("set-cookie") ?? "" };
}
const tokenFromMail = (mail: SentMail) => mail.text.match(/token=([A-Za-z0-9_-]+)/)?.[1] ?? "";
const lastMailTo = (email: string) => [...sentMail].reverse().find(m => m.to.includes(email));

test("mailer: resend configured only with provider+key+from, provider error is honest", async () => {
  assert.equal(createMailer({}).configured, false);
  assert.equal(createMailer({ EMAIL_PROVIDER: "resend" }).configured, false);
  const failing = createMailer(
    { EMAIL_PROVIDER: "resend", EMAIL_API_KEY: "k", EMAIL_FROM: "a@example.com" },
    (async () => new Response("{}", { status: 500 })) as typeof fetch,
  );
  assert.deepEqual(await failing.send({ to: "x@example.com", subject: "s", text: "t" }), { sent: false, reason: "provider_error", providerStatus: 500 });
});

test("register sends verification email; token stored hashed only", async () => {
  const r = await post("/auth/register", { email: "carol@example.com", password: "carol password 1", displayName: "Carol" });
  assert.equal(r.status, 201);
  assert.equal(r.body.emailVerification, "sent");
  assert.equal(r.body.user.emailVerified, false);
  const mail = lastMailTo("carol@example.com");
  assert.ok(mail && mail.text.includes("https://staging.example.com/verify-email/?token="));
  const raw = tokenFromMail(mail!);
  assert.ok(raw.length >= 40);
  const stored: any = await AuthToken.findOne({ purpose: "email_verification" }).select("+tokenHash");
  assert.ok(stored);
  assert.notEqual(stored.tokenHash, raw);
  assert.match(stored.tokenHash, /^[a-f0-9]{64}$/);
  assert.ok(stored.expiresAt.getTime() > Date.now());
});

test("verification confirm works once; reuse and wrong-purpose tokens rejected", async () => {
  const raw = tokenFromMail(lastMailTo("carol@example.com")!);
  // A verification token must not work as a password-reset token.
  assert.equal((await post("/auth/password-reset/confirm", { token: raw, password: "brand new password" })).status, 400);
  const ok = await post("/auth/verify-email/confirm", { token: raw });
  assert.equal(ok.status, 200); assert.equal(ok.body.emailVerified, true);
  const user: any = await User.findOne({ email: "carol@example.com" });
  assert.ok(user.emailVerifiedAt);
  // Single-use: second confirm fails.
  assert.equal((await post("/auth/verify-email/confirm", { token: raw })).status, 400);
});

test("invalid and expired tokens rejected generically", async () => {
  assert.equal((await post("/auth/verify-email/confirm", { token: "x".repeat(43) })).status, 400);
  await post("/auth/register", { email: "dave@example.com", password: "dave password 123", displayName: "Dave" });
  const raw = tokenFromMail(lastMailTo("dave@example.com")!);
  await AuthToken.updateMany({ purpose: "email_verification", usedAt: { $exists: false } }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  const r = await post("/auth/verify-email/confirm", { token: raw });
  assert.equal(r.status, 400); assert.equal(r.body.error.code, "invalid_token");
  const user: any = await User.findOne({ email: "dave@example.com" });
  assert.ok(!user.emailVerifiedAt);
});

test("request endpoints are generic (no account enumeration)", async () => {
  const known = await post("/auth/password-reset/request", { email: "carol@example.com" });
  const unknown = await post("/auth/password-reset/request", { email: "ghost@example.com" });
  assert.equal(known.status, 202); assert.equal(unknown.status, 202);
  assert.deepEqual(known.body, unknown.body);
  assert.ok(!lastMailTo("ghost@example.com"));
  const vKnown = await post("/auth/verify-email/request", { email: "dave@example.com" });
  const vUnknown = await post("/auth/verify-email/request", { email: "ghost@example.com" });
  assert.deepEqual(vKnown.body, vUnknown.body);
});

test("new token invalidates the previous unused one", async () => {
  const first = tokenFromMail(lastMailTo("dave@example.com")!);
  await post("/auth/verify-email/request", { email: "dave@example.com" });
  const second = tokenFromMail(lastMailTo("dave@example.com")!);
  assert.notEqual(first, second);
  assert.equal((await post("/auth/verify-email/confirm", { token: first })).status, 400);
  assert.equal((await post("/auth/verify-email/confirm", { token: second })).status, 200);
});

test("password reset: changes password, revokes sessions, token single-use", async () => {
  const login = await post("/auth/login", { email: "carol@example.com", password: "carol password 1" });
  assert.equal(login.status, 200);
  const sessionCookie = login.setCookie.match(/pp_session=([^;]+)/)?.[1] ?? "";
  assert.ok(sessionCookie);
  await post("/auth/password-reset/request", { email: "carol@example.com" });
  const raw = tokenFromMail(lastMailTo("carol@example.com")!);
  // Short password rejected by validation before the token is consumed.
  assert.equal((await post("/auth/password-reset/confirm", { token: raw, password: "short" })).status, 400);
  assert.equal((await post("/auth/password-reset/confirm", { token: raw, password: "carol new password" })).status, 200);
  // Old session revoked, old password dead, new password works.
  const me = await realFetch(`${base}/auth/me`, { headers: { cookie: `pp_session=${sessionCookie}` } });
  assert.equal(me.status, 401);
  assert.equal(await Session.countDocuments({}), 1); // only Dave's register session remains
  assert.equal((await post("/auth/login", { email: "carol@example.com", password: "carol password 1" })).status, 401);
  assert.equal((await post("/auth/login", { email: "carol@example.com", password: "carol new password" })).status, 200);
  // Reuse fails.
  assert.equal((await post("/auth/password-reset/confirm", { token: raw, password: "another password 1" })).status, 400);
});

test("provider failure on register is reported honestly, no live token left", async () => {
  providerOk = false;
  try {
    const r = await post("/auth/register", { email: "erin@example.com", password: "erin password 123", displayName: "Erin" });
    assert.equal(r.status, 201);
    assert.equal(r.body.emailVerification, "failed");
    const user: any = await User.findOne({ email: "erin@example.com" });
    assert.equal(await AuthToken.countDocuments({ userId: user._id, usedAt: { $exists: false } }), 0);
  } finally { providerOk = true; }
});

test("email request endpoints are rate limited", async () => {
  let limited = false;
  for (let i = 0; i < 8; i++) {
    const r = await post("/auth/password-reset/request", { email: "carol@example.com" });
    if (r.status === 429) { limited = true; break; }
  }
  assert.ok(limited);
});
