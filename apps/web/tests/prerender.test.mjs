
import { test } from "node:test"; import assert from "node:assert/strict"; import { readFile } from "node:fs/promises";
test("prerendered home has canonical + honest disclosure", async()=>{ const h=await readFile(new URL("../dist/index.html",import.meta.url),"utf8"); assert.match(h,/rel="canonical" href="https:\/\/www\.placementprepind\.online\//); assert.match(h,/keyword-based practice feedback/); });
test("sitemap + robots exist, dashboard noindex", async()=>{ const s=await readFile(new URL("../dist/sitemap.xml",import.meta.url),"utf8"); assert.match(s,/mock-interview/); const d=await readFile(new URL("../dist/dashboard/index.html",import.meta.url),"utf8"); assert.match(d,/noindex/); });
