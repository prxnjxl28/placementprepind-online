import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyQuestion,
  pickFromSelection,
  selectByDifficulty,
  selectByKindAndDifficulty,
  toDifficulty,
} from "../src/lib/test-pool.ts";

const id = (arr) => arr; // deterministic shuffle for tests
const cand = (kind, difficulty, n, prefix) =>
  Array.from({ length: n }, (_, i) => ({ item: `${prefix}${i}`, kind, difficulty }));

test("toDifficulty maps both vocabularies", () => {
  assert.equal(toDifficulty("Beginner"), "Easy");
  assert.equal(toDifficulty("Easy"), "Easy");
  assert.equal(toDifficulty("Intermediate"), "Medium");
  assert.equal(toDifficulty("Medium"), "Medium");
  assert.equal(toDifficulty("Advanced"), "Hard");
  assert.equal(toDifficulty("Hard"), "Hard");
});

test("classify: coding/SQL prompts are code, explain/HR are interview", () => {
  assert.equal(classifyQuestion({ topic: "Arrays", q: "Coding: two-sum in O(n)." }), "code");
  assert.equal(classifyQuestion({ topic: "DBMS", q: "Write SQL: second-highest salary." }), "code");
  assert.equal(classifyQuestion({ topic: "DSA", q: "Find the longest subarray with sum K." }), "code");
  assert.equal(classifyQuestion({ topic: "OOP", q: "Explain polymorphism with an example." }), "interview");
  assert.equal(classifyQuestion({ topic: "HR", q: "Tell me about yourself." }), "interview");
  assert.equal(classifyQuestion({ topic: "Essay writing", q: "Write an essay on AI." }), "interview");
});

test("exact difficulty enough: no top-up, no note", () => {
  const sel = selectByDifficulty(cand("code", "Easy", 8, "e"), "Easy", 5, "Code questions");
  assert.equal(sel.exact.length, 8);
  assert.equal(sel.note, null);
  assert.equal(pickFromSelection(sel, 5, id).length, 5);
});

test("zero exact difficulty: nearest level used, note says so, never empty", () => {
  const all = [...cand("code", "Medium", 6, "m"), ...cand("code", "Hard", 4, "h")];
  const sel = selectByDifficulty(all, "Easy", 5, "Code questions");
  assert.equal(sel.exact.length, 0);
  assert.match(sel.note, /No Easy Code questions.*nearest level \(Medium\)/);
  const picked = pickFromSelection(sel, 5, id);
  assert.equal(picked.length, 5);
  assert.ok(picked.every((x) => x.startsWith("m")), "Medium before Hard for Easy");
});

test("under count: exact picked first, topped up to full count", () => {
  const all = [...cand("code", "Easy", 2, "e"), ...cand("code", "Medium", 9, "m")];
  const sel = selectByDifficulty(all, "Easy", 5, "Code questions");
  assert.match(sel.note, /Only 2 Easy.*topped up/);
  const picked = pickFromSelection(sel, 5, id);
  assert.equal(picked.length, 5);
  assert.ok(picked.includes("e0") && picked.includes("e1"), "both exact included");
});

test("Hard tops up from Medium before Easy", () => {
  const all = [...cand("code", "Easy", 9, "e"), ...cand("code", "Medium", 9, "m")];
  const sel = selectByDifficulty(all, "Hard", 5, "Code questions");
  const picked = pickFromSelection(sel, 5, id);
  assert.ok(picked.every((x) => x.startsWith("m")));
});

test("All difficulty: whole bank, note only when bank smaller than count", () => {
  const sel = selectByDifficulty(cand("code", "Hard", 3, "h"), "All", 5, "Code questions");
  assert.equal(sel.available, 3);
  assert.match(sel.note, /Only 3/);
  assert.equal(pickFromSelection(sel, 5, id).length, 3);
});

test("unlevelled items (MCQ bank) are eligible at every difficulty", () => {
  const all = cand("mcq", null, 17, "b");
  for (const d of ["Easy", "Medium", "Hard"]) {
    const sel = selectByDifficulty(all, d, 10, "MCQ questions");
    assert.equal(sel.exact.length, 17, d);
    assert.equal(sel.note, null, d);
  }
});

test("mode with zero questions falls back to nearest mode, never dead-ends", () => {
  // e.g. Code on a non-coding role: only interview prompts exist.
  const all = cand("interview", "Easy", 7, "i");
  const sel = selectByKindAndDifficulty(all, "code", "Easy", 5);
  assert.equal(sel.fallbackKind, "interview");
  assert.match(sel.note, /No Code questions.*Interview prompts instead/);
  assert.equal(pickFromSelection(sel, 5, id).length, 5);
});

test("screenshot case: Code + Easy + 5 on a bank with no Easy code", () => {
  const all = [
    ...cand("code", "Medium", 4, "cm"),
    ...cand("code", "Hard", 3, "ch"),
    ...cand("interview", "Easy", 6, "ie"),
  ];
  const sel = selectByKindAndDifficulty(all, "code", "Easy", 5);
  assert.equal(sel.fallbackKind, null, "code mode kept");
  const picked = pickFromSelection(sel, 5, id);
  assert.equal(picked.length, 5);
  assert.ok(picked.every((x) => x.startsWith("c")), "still code questions");
});

test("every mode x difficulty x count yields a full set when bank is big enough", () => {
  const all = [
    ...cand("interview", "Easy", 3, "ie"), ...cand("interview", "Medium", 3, "im"),
    ...cand("code", "Hard", 12, "ch"),
    ...cand("mcq", null, 17, "b"),
  ];
  for (const kind of ["interview", "mcq", "code"]) {
    for (const d of ["All", "Easy", "Medium", "Hard"]) {
      for (const count of [5, 10]) {
        const sel = selectByKindAndDifficulty(all, kind, d, count);
        const picked = pickFromSelection(sel, count, id);
        assert.ok(picked.length > 0, `${kind}/${d}/${count} empty`);
        assert.equal(new Set(picked).size, picked.length, `${kind}/${d}/${count} duplicates`);
      }
    }
  }
});
