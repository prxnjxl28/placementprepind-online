import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { createApp } from "../src/app.js";
import { assertEnvironmentIsolation, databaseNameFromUri } from "../src/lib/env-guard.js";
import { createMailer } from "../src/lib/mailer.js";

let server: Server, base = "";
before(async () => {
  server = createApp().listen(0);
  await new Promise(r => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as any).port}/api/v1`;
});
after(() => server.close());

test("env guard: staging refuses production database", () => {
  assert.throws(() => assertEnvironmentIsolation("staging", "mongodb+srv://u:p@h/placementprep-production"));
  assert.throws(() => assertEnvironmentIsolation("staging", "mongodb+srv://u:p@h/placementprep"));
  assert.doesNotThrow(() => assertEnvironmentIsolation("staging", "mongodb+srv://u:p@h/placementprep-staging"));
});
test("env guard: production refuses staging database, empty URI is fallback", () => {
  assert.throws(() => assertEnvironmentIsolation("production", "mongodb+srv://u:p@h/placementprep-staging"));
  assert.doesNotThrow(() => assertEnvironmentIsolation("production", "mongodb+srv://u:p@h/placementprep-production"));
  assert.doesNotThrow(() => assertEnvironmentIsolation("staging", ""));
  assert.equal(databaseNameFromUri("mongodb+srv://u:p@h/db-name?x=1"), "db-name");
});
test("mailer is honestly not configured (no fake email)", async () => {
  const m = createMailer({});
  assert.equal(m.configured, false);
  assert.deepEqual(await m.send({ to: "a@example.com", subject: "s", text: "t" }), { sent: false, reason: "not_configured" });
});
test("CORS rejects non-allowlisted origin, allows configured origin", async () => {
  const bad = await fetch(`${base}/health`, { headers: { origin: "https://evil.example.com" } });
  assert.notEqual(bad.headers.get("access-control-allow-origin"), "https://evil.example.com");
  const good = await fetch(`${base}/health`, { headers: { origin: "http://localhost:5173" } });
  assert.equal(good.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.equal(good.headers.get("access-control-allow-credentials"), "true");
});
test("security headers present, no x-powered-by", async () => {
  const r = await fetch(`${base}/health`);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.equal(r.headers.get("x-powered-by"), null);
});
test("health reports environment and database state without secrets", async () => {
  const j: any = await (await fetch(`${base}/health`)).json();
  assert.ok(["connected", "fallback", "disconnected"].includes(j.database));
  assert.ok(!JSON.stringify(j).toLowerCase().includes("mongodb"));
});
test("CORS rejection is 403, not 500", async () => {
  const r = await fetch(`${base}/health`, { headers: { origin: "https://evil.example.com" } });
  assert.equal(r.status, 403);
});
test("questions never expose answer key; empty bank is honest", async () => {
  const r = await fetch(`${base}/questions?limit=3`);
  const j: any = await r.json();
  assert.equal(r.status, 200);
  for (const item of j.items) { assert.equal(item.answerIndex, undefined); assert.equal(item.explain, undefined); }
  if (j.total === 0) assert.match(j.note ?? "", /seeding/i);
});
test("phase9: seed question bank is non-empty, filterable, key stripped", async () => {
  const j: any = await (await fetch(`${base}/questions?limit=5`)).json();
  assert.ok(j.total > 0); assert.ok(j.items.length > 0);
  for (const i of j.items) { assert.equal(i.answerIndex, undefined); assert.equal(i.explain, undefined); }
  const f: any = await (await fetch(`${base}/questions?level=Easy&topic=DSA`)).json();
  assert.ok(f.items.every((i: any) => i.level === "Easy" && i.topic === "DSA"));
  const s: any = await (await fetch(`${base}/questions?q=binary%20search`)).json();
  assert.ok(s.total >= 1);
});
test("phase9: answer check is server-side, unknown question 404", async () => {
  const ok = await fetch(`${base}/questions/q1/answer`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ selectedIndex: 1 }) });
  const j: any = await ok.json(); assert.equal(j.correct, true); assert.ok(j.explain.length > 0);
  const bad = await fetch(`${base}/questions/nope/answer`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ selectedIndex: 0 }) });
  assert.equal(bad.status, 404);
});
