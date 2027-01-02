import { test } from "node:test"; import assert from "node:assert/strict"; import { readFile } from "node:fs/promises";
const read = p => readFile(new URL(p, import.meta.url), "utf8");
test("no placeholder pages remain; all routes wired", async () => {
  const app = await read("../src/App.tsx");
  assert.doesNotMatch(app, /Placeholder|migrates in a later phase/);
  for (const r of ["/companies/","/companies/:slug/","/questions/","/mock-interview/","/dashboard/","/about/","/privacy/"]) assert.ok(app.includes(r), r);
});
test("company cards keyboard accessible, reduced motion respected", async () => {
  const pages = await read("../src/routes/Pages.tsx"); const css = await read("../src/index.css");
  assert.match(pages, /aria-label=\{`Explore \$\{c\.name\} preparation`\}/); assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /company-card:focus-visible/); assert.match(css, /:focus-visible/);
});
test("honest labelling: no fake testimonials/claims, keyword feedback labelled", async () => {
  const home = await read("../src/routes/Home.tsx"); const pages = await read("../src/routes/Pages.tsx");
  assert.doesNotMatch(home + pages, /testimonial|success rate|placed students|users love/i);
  assert.match(pages, /keyword-based practice feedback/i); assert.match(pages, /not affiliated/i);
});
test("responsive grids collapse, no fixed wide layout", async () => {
  const css = await read("../src/index.css");
  assert.match(css, /@media\(max-width:560px\)/); assert.match(css, /repeat\(3,1fr\)/);
});

test("real brand logos for all 10 companies, no monogram squares", async () => {
  const content = await read("../src/lib/content.ts"); const pages = await read("../src/routes/Pages.tsx");
  for (const slug of ["google","microsoft","amazon","adobe","flipkart","atlassian","accenture","tcs","infosys","wipro"])
    assert.match(content, new RegExp(`logo:"/logos/${slug}\\.(svg|png)"`), slug);
  assert.doesNotMatch(pages, /className="mono"/);
  assert.match(pages, /Explore Preparation/); assert.match(pages, /onPointerMove/);
});

test("company v3: no podium/disc/halo, clean logo panel, subtle tilt", async () => {
  const pages = await read("../src/routes/Pages.tsx"); const css = await read("../src/index.css");
  assert.doesNotMatch(css + pages, /cc-disc|cc-halo|cc-ring|pedestal|cc-float/);
  for (const cls of ["cc-stage","cc-light","cc-cta"]) assert.ok(css.includes("."+cls), cls);
  assert.match(css, /object-fit:contain/); assert.match(css, /radial-gradient\(320px circle at var\(--mx\) var\(--my\)/);
  assert.match(pages, /\* 6\)/); assert.match(css, /translateZ\(34px\)/);
});
