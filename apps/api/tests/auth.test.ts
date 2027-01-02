import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { randomUUID } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { connectDb, disconnectDb } from "../src/lib/db.js";
import { Session, User } from "../src/models/index.js";

let mongo: MongoMemoryServer, server: Server, base = "";
before(async () => {
  mongo = await MongoMemoryServer.create();
  assert.equal(await connectDb(mongo.getUri()), "connected");
  server = createApp().listen(0);
  await new Promise(r => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as any).port}/api/v1`;
});
after(async () => { server.close(); await disconnectDb(); await mongo.stop(); });

type Client = { cookie: string; csrf: string };
async function call(path: string, init: RequestInit = {}, client?: Client) {
  const headers: Record<string,string> = { ...(init.body ? { "content-type": "application/json" } : {}) };
  if (client) { headers.cookie = client.cookie; if (init.method && init.method !== "GET") headers["x-csrf-token"] = client.csrf; }
  const r = await fetch(`${base}${path}`, { ...init, headers });
  const body: any = await r.json().catch(() => ({}));
  const setCookie = r.headers.get("set-cookie") ?? "";
  const pick = (name: string) => setCookie.match(new RegExp(`${name}=([^;]+)`))?.[1] ?? "";
  const next: Client = { cookie: `pp_session=${pick("pp_session")}; pp_csrf=${pick("pp_csrf")}`, csrf: pick("pp_csrf") };
  return { status: r.status, body, headers: r.headers, client: next };
}
const post = (path: string, data: unknown, client?: Client) => call(path, { method: "POST", body: JSON.stringify(data) }, client);
let alice: Client, bob: Client, aliceInterviewId = "";

test("register creates account, httpOnly session cookie, no sensitive fields", async () => {
  const r = await post("/auth/register", { email: "Alice@Example.com", password: "correct horse battery", displayName: "Alice" });
  assert.equal(r.status, 201); alice = r.client;
  assert.equal(r.body.user.email, "alice@example.com");
  assert.ok(!("passwordHash" in r.body.user) && !JSON.stringify(r.body).includes("password"));
  assert.match(r.headers.get("set-cookie") ?? "", /pp_session=[^;]+;[^]*HttpOnly/i);
  const stored: any = await User.findOne({ email: "alice@example.com" }).select("+passwordHash");
  assert.ok(stored.passwordHash.startsWith("$2")); assert.notEqual(stored.passwordHash, "correct horse battery");
});
test("duplicate registration rejected generically", async () => {
  const r = await post("/auth/register", { email: "alice@example.com", password: "another password 1", displayName: "Alice2" });
  assert.equal(r.status, 409); assert.equal(r.body.error.code, "registration_failed");
});
test("validation rejects short password", async () => {
  assert.equal((await post("/auth/register", { email: "x@example.com", password: "short", displayName: "X" })).status, 400);
});
test("login wrong password and unknown email both generic 401", async () => {
  assert.equal((await post("/auth/login", { email: "alice@example.com", password: "wrong password here" })).status, 401);
  assert.equal((await post("/auth/login", { email: "nobody@example.com", password: "wrong password here" })).status, 401);
});
test("login succeeds and /auth/me returns the user", async () => {
  const r = await post("/auth/login", { email: "alice@example.com", password: "correct horse battery" });
  assert.equal(r.status, 200); alice = r.client;
  const me = await call("/auth/me", {}, alice);
  assert.equal(me.status, 200); assert.equal(me.body.user.displayName, "Alice");
});
test("unauthenticated protected endpoints reject", async () => {
  for (const p of ["/auth/me", "/users/profile", "/interviews", "/progress", "/dashboard"]) assert.equal((await call(p)).status, 401, p);
});
test("CSRF: mutating request without token rejected", async () => {
  const r = await fetch(`${base}/users/profile`, { method: "PUT", headers: { "content-type": "application/json", cookie: alice.cookie }, body: JSON.stringify({ headline: "x" }) });
  assert.equal(r.status, 403);
});
test("profile update persists", async () => {
  const r = await call("/users/profile", { method: "PUT", body: JSON.stringify({ headline: "Final-year CSE", graduationYear: 2027, skills: ["TypeScript"], preferences: { dailyGoalMinutes: 45 } }) }, alice);
  assert.equal(r.status, 200); assert.equal(r.body.profile.headline, "Final-year CSE"); assert.equal(r.body.preferences.dailyGoalMinutes, 45);
  const again = await call("/users/profile", {}, alice);
  assert.equal(again.body.profile.skills[0], "TypeScript");
});
test("interview create, duplicate submission returns existing, pagination", async () => {
  const payload = { clientSubmissionId: randomUUID(), companySlug: "tcs", difficulty: "medium", scoringMode: "keyword-fallback", overallScore: 7.5, answers: [{ question: "Tell me about yourself", answer: "I built two live products.", score: 7.5, feedback: "Add numbers." }] };
  const r = await post("/interviews", payload, alice);
  assert.equal(r.status, 201); aliceInterviewId = r.body.interview._id;
  const dup = await post("/interviews", payload, alice);
  assert.equal(dup.status, 200); assert.equal(dup.body.duplicate, true); assert.equal(dup.body.interview._id, aliceInterviewId);
  const list = await call("/interviews?page=1&limit=10", {}, alice);
  assert.equal(list.body.total, 1); assert.equal(list.body.pages, 1);
  const detail = await call(`/interviews/${aliceInterviewId}`, {}, alice);
  assert.equal(detail.body.answers.length, 1); assert.equal(detail.body.answers[0].feedback, "Add numbers.");
});
test("progress update persists aptitude/quiz/activity", async () => {
  const r = await call("/progress", { method: "PUT", body: JSON.stringify({ aptitude: { attemptedDelta: 10, correctDelta: 7 }, quiz: { attemptedDelta: 5, correctDelta: 4, score: 80 }, activity: { dateKey: "2027-01-01", minutesDelta: 25, sessionsDelta: 1 } }) }, alice);
  assert.equal(r.status, 200); assert.equal(r.body.progress.aptitude.correct, 7); assert.equal(r.body.progress.quiz.bestScore, 80);
  assert.equal(r.body.progress.dailyActivity[0].minutes, 25);
});
test("dashboard aggregates only own data", async () => {
  const r = await call("/dashboard", {}, alice);
  assert.equal(r.status, 200); assert.equal(r.body.interviews.total, 1); assert.equal(r.body.interviews.averageScore, 7.5);
});
test("user B cannot access user A data", async () => {
  const r = await post("/auth/register", { email: "bob@example.com", password: "bob password 123", displayName: "Bob" });
  assert.equal(r.status, 201); bob = r.client;
  assert.equal((await call(`/interviews/${aliceInterviewId}`, {}, bob)).status, 404);
  const list = await call("/interviews", {}, bob); assert.equal(list.body.total, 0);
  const dash = await call("/dashboard", {}, bob); assert.equal(dash.body.interviews.total, 0); assert.equal(dash.body.progress.aptitude.attempted, 0);
});
test("expired session rejected", async () => {
  await Session.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  assert.equal((await call("/auth/me", {}, bob)).status, 401);
});
test("logout revokes session", async () => {
  const login = await post("/auth/login", { email: "alice@example.com", password: "correct horse battery" });
  alice = login.client;
  assert.equal((await post("/auth/logout", {}, alice)).status, 200);
  assert.equal((await call("/auth/me", {}, alice)).status, 401);
});
test("health reports connected database", async () => {
  const r = await call("/health"); assert.equal(r.body.database, "connected");
});
test("progress rejects correct greater than attempted", async () => {
  const login = await post("/auth/login", { email: "alice@example.com", password: "correct horse battery" });
  const r = await call("/progress", { method: "PUT", body: JSON.stringify({ aptitude: { attemptedDelta: 2, correctDelta: 5 } }) }, login.client);
  assert.equal(r.status, 400);
});
