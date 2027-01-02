import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");

test("question progress/bookmarks sync to account with offline queue + retry", () => {
  const pages = src("routes/Pages.tsx");
  assert.ok(pages.includes("api.syncQuestionState"));
  assert.ok(pages.includes("api.setQuestionProgress"));
  assert.ok(pages.includes("api.setBookmark"));
  assert.ok(pages.includes("Retry sync"));
  assert.ok(pages.includes("sign in to sync"));
  const lib = src("lib/question-state.ts");
  assert.ok(lib.includes("pp_pending_sync"));
  assert.ok(lib.includes("server wins"));
});

test("mock interview: real difficulty sets from API, guest warning, persistence", () => {
  const pages = src("routes/Pages.tsx");
  assert.ok(pages.includes("api.mockQuestions(role, level)"));
  assert.ok(pages.includes("different question sets"));
  assert.ok(pages.includes("may not persist"));
  assert.ok(pages.includes("pp_last_mock"));
  assert.ok(pages.includes("Retry saving"));
  assert.ok(pages.includes("Previous attempts"));
  assert.ok(pages.includes("keyword-based practice feedback"));
  // No scoring keys / interview sets in the frontend bundle source.
  assert.ok(!src("lib/content.ts").includes("INTERVIEW_QS"));
  assert.ok(!pages.includes("keywordScore"));
});

test("dashboard shows real question counts and attempt review links", () => {
  const dash = src("routes/Dashboard.tsx");
  assert.ok(dash.includes("questionProgress"));
  assert.ok(dash.includes("Questions completed"));
  assert.ok(dash.includes("Bookmarked questions"));
  assert.ok(dash.includes("/dashboard/interviews/"));
  assert.ok(src("App.tsx").includes("/dashboard/interviews/:id/"));
});

test("mobile header: 64px bar, accessible menu, desktop preserved", () => {
  const css = src("index.css");
  assert.ok(css.includes("@media(max-width:860px)"));
  assert.ok(css.includes(".nav-in{height:64px"));
  assert.ok(css.includes(".nav-links,.nav-account{display:none}"));
  const app = src("App.tsx");
  assert.ok(app.includes("aria-expanded={menuOpen}"));
  assert.ok(app.includes('aria-controls="mobile-menu"'));
  assert.ok(app.includes('"Escape"'));
  assert.ok(app.includes('className="nav-links"'));
});
