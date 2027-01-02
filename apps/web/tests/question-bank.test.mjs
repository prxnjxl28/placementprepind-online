import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
test("frontend source contains no answer keys or explanations", () => {
  for (const f of ["lib/content.ts", "routes/Pages.tsx", "routes/Home.tsx"]) {
    const s = src(f);
    assert.ok(!s.includes("answerIndex"), f);
    assert.ok(!s.includes("MCQS"), f);
  }
  // Known explanation strings from the seed must not ship in web source.
  assert.ok(!src("lib/content.ts").includes("Each step halves"));
});
test("question bank is API-driven with pagination + server answer check", () => {
  const s = src("routes/Pages.tsx");
  assert.ok(s.includes("api.questionPage")); assert.ok(s.includes("api.answerQuestion"));
  assert.ok(s.includes("Load more questions")); assert.ok(s.includes("End of list"));
  assert.ok(s.includes("reachable here"));
});
test("built bundle (when present) contains no answer keys/explanations", () => {
  const dir = new URL("../dist/assets/", import.meta.url);
  if (!existsSync(dir)) return; // build step verified separately
  for (const f of readdirSync(dir).filter(x => x.endsWith(".js"))) {
    const s = readFileSync(new URL(f, dir), "utf8");
    assert.ok(!s.includes("answerIndex"), f);
    assert.ok(!s.includes("Each step halves the search space"), f);
    assert.ok(!s.includes("Stack is last-in"), f);
  }
});
