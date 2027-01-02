import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { randomUUID } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { connectDb, disconnectDb } from "../src/lib/db.js";
import { Bookmark, QuestionProgress } from "../src/models/index.js";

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
  const headers: Record<string, string> = { ...(init.body ? { "content-type": "application/json" } : {}) };
  if (client) { headers.cookie = client.cookie; if (init.method && init.method !== "GET") headers["x-csrf-token"] = client.csrf; }
  const r = await fetch(`${base}${path}`, { ...init, headers });
  const body: any = await r.json().catch(() => ({}));
  const setCookie = r.headers.get("set-cookie") ?? "";
  const pick = (n: string) => setCookie.match(new RegExp(`${n}=([^;]+)`))?.[1] ?? "";
  return { status: r.status, body, client: { cookie: `pp_session=${pick("pp_session")}; pp_csrf=${pick("pp_csrf")}`, csrf: pick("pp_csrf") } as Client };
}
const post = (p: string, d: unknown, c?: Client) => call(p, { method: "POST", body: JSON.stringify(d) }, c);
const put = (p: string, d: unknown, c?: Client) => call(p, { method: "PUT", body: JSON.stringify(d) }, c);
let alice: Client, bob: Client;

test("setup: two accounts", async () => {
  alice = (await post("/auth/register", { email: "a92@example.com", password: "correct horse battery", displayName: "A92" })).client;
  bob = (await post("/auth/register", { email: "b92@example.com", password: "correct horse battery", displayName: "B92" })).client;
  assert.ok(alice.csrf && bob.csrf);
});

test("guest cannot read/write question state", async () => {
  assert.equal((await call("/users/question-state")).status, 401);
  assert.equal((await put("/users/question-state/bookmarks/q1", { bookmarked: true })).status, 401);
  assert.equal((await post("/users/question-state/sync", { progress: [], bookmarks: [] })).status, 401);
});

test("progress create/update, no duplicate records", async () => {
  let r = await put("/users/question-state/progress/q1", { correct: false, selectedIndex: 0 }, alice);
  assert.equal(r.status, 200); assert.equal(r.body.counts.completed, 1); assert.equal(r.body.counts.correct, 0);
  r = await put("/users/question-state/progress/q1", { correct: true, selectedIndex: 1 }, alice);
  assert.equal(r.body.counts.completed, 1); assert.equal(r.body.counts.correct, 1);
  assert.equal(r.body.progress[0].attempts, 2);
  assert.equal(await QuestionProgress.countDocuments({ stableId: "q1" }), 1);
  assert.equal((await put("/users/question-state/progress/nope999", { correct: true }, alice)).status, 404);
});

test("bookmark create/remove/read, duplicate-safe", async () => {
  let r = await put("/users/question-state/bookmarks/q2", { bookmarked: true }, alice);
  assert.deepEqual(r.body.bookmarks, ["q2"]);
  r = await put("/users/question-state/bookmarks/q2", { bookmarked: true }, alice);
  assert.deepEqual(r.body.bookmarks, ["q2"]);
  assert.equal(await Bookmark.countDocuments({ stableId: "q2" }), 1);
  r = await put("/users/question-state/bookmarks/q2", { bookmarked: false }, alice);
  assert.deepEqual(r.body.bookmarks, []);
  assert.equal((await put("/users/question-state/bookmarks/nope999", { bookmarked: true }, alice)).status, 404);
});

test("sync merges local into account; empty local never wipes server; idempotent", async () => {
  await put("/users/question-state/bookmarks/q3", { bookmarked: true }, alice);
  // Local device has q4 progress + q5 bookmark, plus junk id.
  let r = await post("/users/question-state/sync",
    { progress: [{ stableId: "q4", correct: true }, { stableId: "junk999", correct: true }], bookmarks: ["q5", "junk999"] }, alice);
  assert.equal(r.status, 200);
  assert.equal(r.body.migrated.progress, 1); assert.equal(r.body.migrated.bookmarks, 1);
  assert.ok(r.body.bookmarks.includes("q3") && r.body.bookmarks.includes("q5"));
  assert.ok(r.body.progress.some((p: any) => p.stableId === "q1") && r.body.progress.some((p: any) => p.stableId === "q4"));
  // Empty local payload must not delete anything.
  r = await post("/users/question-state/sync", { progress: [], bookmarks: [] }, alice);
  assert.equal(r.body.counts.completed, 2); assert.equal(r.body.counts.bookmarked, 2);
  // Same payload again: nothing new migrates.
  r = await post("/users/question-state/sync", { progress: [{ stableId: "q4", correct: false }], bookmarks: ["q5"] }, alice);
  assert.equal(r.body.migrated.progress, 0); assert.equal(r.body.migrated.bookmarks, 0);
  // Server record wins on conflict (q4 stays correct).
  assert.equal(r.body.progress.find((p: any) => p.stableId === "q4").correct, true);
});

test("cross-user isolation: bob sees none of alice's state", async () => {
  const r = await call("/users/question-state", {}, bob);
  assert.equal(r.body.counts.completed, 0); assert.equal(r.body.counts.bookmarked, 0);
  const dash = await call("/dashboard", {}, alice);
  assert.equal(dash.body.questionProgress.completed, 2);
  assert.equal(dash.body.questionProgress.bookmarked, 2);
  const dashBob = await call("/dashboard", {}, bob);
  assert.equal(dashBob.body.questionProgress.completed, 0);
});

test("mock sets differ by difficulty and role; prompts only, no keys", async () => {
  const sets: Record<string, string[]> = {};
  for (const difficulty of ["easy", "medium", "hard"]) {
    const r = await call(`/mock/questions?role=software-engineer&difficulty=${difficulty}`);
    assert.equal(r.status, 200); assert.equal(r.body.sufficient, true); assert.equal(r.body.items.length, 5);
    assert.equal(r.body.difficulty, difficulty); assert.equal(r.body.roleLabel, "Software Engineer");
    for (const i of r.body.items) { assert.ok(!("keys" in i)); assert.equal(i.level, difficulty); }
    sets[difficulty] = r.body.items.map((i: any) => i.id);
  }
  assert.notDeepEqual(sets.easy, sets.medium);
  assert.notDeepEqual(sets.medium, sets.hard);
  assert.equal(new Set([...sets.easy, ...sets.medium, ...sets.hard]).size, 15);
  const da = await call("/mock/questions?role=data-analyst&difficulty=easy");
  assert.notDeepEqual(da.body.items.map((i: any) => i.id), sets.easy);
  assert.equal((await call("/mock/questions?role=nope&difficulty=easy")).status, 400);
});

test("mock score endpoint: keyword feedback, unknown question rejected", async () => {
  const r = await post("/mock/score", { answers: [{ questionId: "se-m2", answer: "Use slow and fast pointer, they meet if there is a cycle." }] });
  assert.equal(r.status, 200); assert.equal(r.body.scoringMode, "keyword-fallback");
  assert.ok(r.body.answers[0].score >= 7); assert.match(r.body.answers[0].feedback, /Covered/);
  assert.equal((await post("/mock/score", { answers: [{ questionId: "nope", answer: "x" }] })).status, 400);
});

test("interview persistence: server recomputes scores, history + review, cross-user 404", async () => {
  const set = (await call("/mock/questions?role=software-engineer&difficulty=hard")).body;
  const payload = {
    clientSubmissionId: randomUUID(), roleSlug: "software-engineer", roleLabel: "Software Engineer",
    difficulty: "hard", scoringMode: "ai", overallScore: 10, // client claims must be ignored
    startedAt: new Date(Date.now() - 600000).toISOString(), completedAt: new Date().toISOString(),
    answers: set.items.map((i: any) => ({ questionId: i.id, question: "tampered", answer: "hashmap doubly linked list evict constant order redis window limit distributed burst b-tree query write storage selectivity race atomic lock synchronized visibility metrics logs rollback profile database cache", score: 10, feedback: "fake" })),
  };
  const r = await post("/interviews", payload, alice);
  assert.equal(r.status, 201);
  assert.equal(r.body.interview.scoringMode, "keyword-fallback");
  assert.equal(r.body.interview.roleLabel, "Software Engineer");
  assert.equal(r.body.interview.difficulty, "hard");
  assert.ok(r.body.interview.startedAt && r.body.interview.completedAt);
  const id = r.body.interview._id;
  const detail = await call(`/interviews/${id}`, {}, alice);
  assert.equal(detail.body.answers.length, 5);
  assert.notEqual(detail.body.answers[0].question, "tampered");
  assert.notEqual(detail.body.answers[0].feedback, "fake");
  // Duplicate save (refresh/retry) returns existing, no second attempt.
  const dup = await post("/interviews", payload, alice);
  assert.equal(dup.body.duplicate, true); assert.equal(dup.body.interview._id, id);
  const list = await call("/interviews?page=1&limit=10", {}, alice);
  assert.equal(list.body.total, 1);
  // Bob cannot read alice's attempt.
  assert.equal((await call(`/interviews/${id}`, {}, bob)).status, 404);
  assert.equal((await call("/interviews?page=1&limit=10", {}, bob)).body.total, 0);
  // Wrong difficulty for the question ids is rejected.
  const bad = await post("/interviews", { ...payload, clientSubmissionId: randomUUID(), difficulty: "easy" }, alice);
  assert.equal(bad.status, 400);
});
