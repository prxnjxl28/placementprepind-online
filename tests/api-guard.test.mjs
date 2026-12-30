import test from "node:test";
import assert from "node:assert/strict";
import { isSameOrigin, createRateLimiter, parseScorePayload, parseAiScore } from "../src/lib/api-guard.js";

const req = (headers) => new Request("https://www.placementprepind.online/api/score/", { headers });

test("same-origin: own host ok, foreign origin rejected, no origin allowed", () => {
  assert.equal(isSameOrigin(req({ origin: "https://www.placementprepind.online", host: "www.placementprepind.online" })), true);
  assert.equal(isSameOrigin(req({ origin: "https://evil.example", host: "www.placementprepind.online" })), false);
  assert.equal(isSameOrigin(req({ host: "www.placementprepind.online" })), true);
  assert.equal(isSameOrigin(req({ origin: "not a url", host: "x" })), false);
});

test("rate limiter blocks after limit", () => {
  process.env.TEST_LIMIT = "2";
  const check = createRateLimiter({ envName: "TEST_LIMIT", fallback: 10, cap: 60 });
  const r = () => req({ "x-forwarded-for": "1.2.3.4" });
  assert.equal(check(r()).ok, true);
  assert.equal(check(r()).ok, true);
  const blocked = check(r());
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfter >= 1);
});

test("score payload strict schema", () => {
  assert.ok(parseScorePayload({ question: "Explain closures in JS", answer: "A closure captures scope." }));
  assert.equal(parseScorePayload({ question: "Explain closures", answer: "short" }), null);
  assert.equal(parseScorePayload({ question: "Explain closures", answer: "long enough answer", admin: true }), null);
  assert.equal(parseScorePayload({ question: "Explain closures", answer: "x".repeat(6001) }), null);
  assert.equal(parseScorePayload(null), null);
  assert.equal(parseScorePayload([1, 2]), null);
});

test("AI score strict schema, no fabricated/extra fields", () => {
  const ok = parseAiScore({ accuracy: 8.25, depth: 7, clarity: 9, feedback: "Clear structure with a good example.", followUp: "What about edge cases" });
  assert.equal(ok.accuracy, 8.3);
  assert.equal(ok.followUp, "What about edge cases?");
  assert.equal(parseAiScore({ accuracy: 11, depth: 7, clarity: 9, feedback: "Clear structure here ok.", followUp: "What next?" }), null);
  assert.equal(parseAiScore({ accuracy: 8, depth: 7, clarity: 9, feedback: "Clear structure here ok.", followUp: "What next?", extra: 1 }), null);
  assert.equal(parseAiScore({ accuracy: "8", depth: 7, clarity: 9, feedback: "Clear structure here ok.", followUp: "What next?" }), null);
});
