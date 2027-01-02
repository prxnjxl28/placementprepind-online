import test from "node:test";
import assert from "node:assert/strict";
import { buildDemoPool, pickNextDemoEntry, shouldAutoRotate } from "../src/lib/demo-rotation.ts";

const tracks = [
  { slug: "dsa", shortName: "DSA", targetCompanies: ["Amazon"], questions: [{ id: "dsa-1" }, { id: "dsa-2" }] },
  { slug: "hr", shortName: "HR", targetCompanies: ["TCS"], questions: [{ id: "hr-1" }] },
];

test("pool flattens all tracks with company context", () => {
  const pool = buildDemoPool(tracks);
  assert.equal(pool.length, 3);
  assert.deepEqual(pool[2], { trackSlug: "hr", trackShortName: "HR", questionId: "hr-1", questionIndexInTrack: 0, companies: ["TCS"] });
});

test("pick never repeats current question", () => {
  const pool = buildDemoPool(tracks);
  for (let i = 0; i < 50; i++) assert.notEqual(pickNextDemoEntry(pool, "dsa-1").questionId, "dsa-1");
  assert.equal(pickNextDemoEntry([], "x"), null);
});

test("auto-rotate pauses on hover, interaction, answer, busy, evaluation, hidden, reduced motion", () => {
  const base = { enabled: true, hoveredOrFocused: false, interacted: false, hasAnswer: false, busy: false, hasEvaluation: false, documentVisible: true, reducedMotion: false };
  assert.equal(shouldAutoRotate(base), true);
  for (const k of ["hoveredOrFocused", "interacted", "hasAnswer", "busy", "hasEvaluation", "reducedMotion"]) {
    assert.equal(shouldAutoRotate({ ...base, [k]: true }), false, k);
  }
  assert.equal(shouldAutoRotate({ ...base, documentVisible: false }), false);
  assert.equal(shouldAutoRotate({ ...base, enabled: false }), false);
});

import { readFileSync } from "node:fs";
test("smooth transition: crossfade layers, height transition, reduced motion", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /pp-demo-out/);
  assert.match(css, /transition:height/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.pp-demo-question\{transition:none\}/s);
  const tsx = readFileSync(new URL("../src/components/MockInterviewSimulator.tsx", import.meta.url), "utf8");
  assert.match(tsx, /demoOutgoing/);
  assert.match(tsx, /ResizeObserver/);
});
