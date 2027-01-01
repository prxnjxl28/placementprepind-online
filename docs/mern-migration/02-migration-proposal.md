# PlacementPrep India — MERN Migration Proposal (Phase 1, for approval)

Status: **PROPOSAL ONLY. No implementation until approved.** Companion: `01-architecture-audit.md`.
Prior prototype `~/workspace/placementprep-mern` (built before the stop instruction) is reference only — not extended, not the base (see audit). Production Next.js site stays live and untouched throughout; migration proceeds strangler-style behind the same domain.

## 1. Target stack & shape

- **MongoDB Atlas + Mongoose** (TypeScript), **Express** (TypeScript, modular monolith — one deployable, clear module boundaries, no microservices), **React 19 + Vite + TypeScript**, **React Router**, **Tailwind CSS** (port existing design tokens from `tailwind.config.ts`), **Framer Motion** (replace hand-rolled reveal/intro motion; respect `prefers-reduced-motion` as today).
- **Redis: deferred, justified only when needed** — (a) distributed rate limiting for AI routes once >1 API instance (today's in-memory limiter is per-instance), (b) refresh-token revocation/session denylist, (c) cache for daily-quiz set + leaderboard if/when leaderboards exist, (d) job queue (BullMQ) if email/report generation arrives. Start without it (Mongo TTL indexes + in-process limits); add Upstash Redis at the phase that needs it. Do not add Redis "because MERN".
- **Secure cloud storage:** S3-compatible bucket (Cloudflare R2 preferred: no egress fees) with presigned, short-lived, content-type/size-restricted uploads — only for future user artefacts (resume PDF, avatar). **Voice audio is not stored** (current privacy promise); transcription stays in-memory streaming to provider. Private bucket, no public listing, server-side virus/type checks on resume upload if that feature is approved.
- Repo layout (in this repo, on the migration branch, alongside the Next app until cutover):
  `apps/web` (Vite React), `apps/api` (Express), `packages/shared` (types, zod schemas, scoring contract), `packages/content` (seed source generated from current `src/data`). pnpm/npm workspaces. Next app remains deployable for rollback until Phase 8 sign-off.

## 2. SEO strategy — do not sacrifice visibility for Vite

A plain Vite SPA would lose the current prerendered, indexable HTML for 72 routes. Non-negotiable: **every public route ships prerendered HTML with title/meta/canonical/OG/JSON-LD identical in spirit to today, same trailing-slash URLs.**

Options, in preference order:
1. **Prerender at build (SSG) from the Vite app** — enumerate routes from seeded content (31 companies, 12 roles, 9 tracks, 5 guides + 15 static), render each to static HTML (`vite-plugin-ssg`-style or a small custom prerender script using `react-dom/server` + React Router static handler), inject per-route head tags + JSON-LD, generate `sitemap.xml` (real `lastModified` from content `updatedAt`, fixing today's hard-coded date) and `robots.txt`. Hydrate on client. Interactive-only routes (`/dashboard/`, `/solve/` workspace state) prerender a shell + `noindex` where appropriate (dashboard is personal; keep indexable landing copy if desired).
2. **Hybrid/strangler (fallback if prerender quality fails):** keep Next.js serving marketing/SEO routes, mount MERN app for authed/product routes (`/app/*`, dashboard, account) on same domain via rewrites. More moving parts, but zero SEO risk. Decide at Phase 3 gate with a prerender spike + Search Console comparison.
3. SSR via Express rendering React on request — only if content becomes user-dynamic at scale; unnecessary cost/complexity now. Rejected for v1.

Cutover rules: URL-for-URL parity checklist (72 routes), 301 map for anything that must move, canonical host `www`, trailing slash preserved, sitemap resubmitted, GSC monitored 4 weeks post-cutover, Next deployment kept warm for instant rollback (DNS/rewrite flip).

## 3. Backend modules (modular monolith)

`auth`, `users`, `content` (companies/roles/tracks/guides/questions — read APIs, cached), `progress` (attempts, practised, daily quiz, streaks), `sessions` (mock interview sessions + evaluations), `ai` (score/transcribe proxy preserving current guards), `admin` (content CRUD, later), `health`. Cross-cutting: zod validation, central error handler, request-id logging (no answer/audio logging), helmet + CORS allowlist (same-site first), rate limits, idempotency keys on progress writes.

API sketch: `GET /api/v1/companies[/:slug]`, `/roles`, `/tracks`, `/guides`, `/questions?company=&topic=&level=`, `/daily-quiz?date=`; `POST /api/v1/auth/{register,login,refresh,logout,forgot,reset,verify}` + Google OAuth; `GET/PUT /api/v1/me/progress`, `POST /api/v1/me/attempts`, `POST /api/v1/me/daily-quiz`; `POST /api/v1/ai/score`, `POST /api/v1/ai/transcribe` (contract-compatible with today, incl. `scoringMode`/`transcriptionMode`).

## 4. Data model (Mongoose)

- `User` (email unique, passwordHash argon2id, googleId, displayName, role user/admin, emailVerifiedAt, createdAt) + `RefreshToken` (hashed, family, expiry, revokedAt — rotation + reuse detection).
- `Company/Role/Track/Guide` (slug unique, editorial fields as today, `updatedAt` for sitemap).
- `Question` — unified bank with **stable IDs** (fixing today's index-based progress): `{ slug/stableId, kind: company|role|track|aptitude|mcq, prompt, topic, level, hint, options?, answerIndex?, explain?, source?, basis?, companySlug?, roleSlug?, trackSlug?, section?, contentHash, status }`, indexes on `(kind, companySlug)`, `(kind, section)`, text index for search. MCQ substring-matching replaced by explicit `linkedQuestionIds`.
- `Attempt` (userId?, anonId?, trackSlug, score, scoringMode, at), `PractisedItem` (userId, questionId, at), `DailyQuizResult` (userId, dateKey IST, score, answers), `MockSession` (userId?, questionIds, evaluations incl. mode, focus summary — **no raw audio; transcript stored only with explicit consent setting, default off**), `SolveDraft` (userId, questionId, code) if sync approved.
- Anonymous-first: practice works logged-out exactly as today (localStorage), account syncs/merges on signup.

## 5. Data migration (question bank)

Verified source truth (audit §7): **1,850 entries / 1,842 distinct** — company 1,240 (31×40), role 180, track 29, aptitude 174 (172 distinct), MCQ bank 17, MCQ pools 210. The "~2,327" claim and homepage "1,550 company questions" are both wrong vs source; fix copy to derived counts (`{count}` from API/seed manifest, never hard-coded).
Seed pipeline: script compiles current `src/data/**` → normalised JSON manifest with stable IDs (`company:tcs:<hash8>` etc. from slug+normalised prompt), dedupe report for the 8 duplicate copies (keep one canonical, alias the rest), validation (every MCQ has 4 options + key; every company question has source/basis), idempotent upsert by stableId into Mongo, count reconciliation report (expected vs inserted per bank) as a CI gate. Content edits thereafter via admin/seed PRs, not code deploys.

## 6. Auth & progress migration

- Auth: email+password (argon2id, verify email, reset via signed expiring token, breached-password check optional) + Google OAuth. Access token short-lived; refresh in `httpOnly; Secure; SameSite=Lax` cookie with rotation; CSRF token for cookie-authenticated mutations; rate-limit + lockout on login; no tokens in localStorage.
- Progress import: on first login, client offers one-time import of existing local keys (`placementprep:attempts:v1`, `ppi-daily-quiz:v1`, `ppi-aptitude-attempts`, `pp-company-*`, `pp-role-*`, `pp-solve-*` — including the two `ppi-` keys today's backup misses), maps index-based practised lists to stable question IDs via seed manifest order snapshot, merges by max/union with server state, keeps local copy until user confirms. Also accept dashboard backup JSON upload. No forced signup wall — free practice unchanged.

## 7. AI fallback honesty (contract)

Keep exactly: `scoringMode: "ai" | "keyword-fallback"` and transcription source labelling in API, UI, stored history and any future email/report. If `LLM_API_KEY` (or successor env) is absent/unavailable/rate-limited → labelled keyword fallback, never silently "AI". Preserve current guards (same-origin/CORS, size caps, strict schemas, prompt-injection framing, timeouts, no-store). Decide explicitly before Phase 6 whether to actually configure a paid provider key in production (cost/abuse controls: per-user + per-IP limits, daily budget cap, Redis limiter if multi-instance) or keep honest fallback as the product. Marketing copy must match whichever is true.

## 8. Phases 2–8 (each gated, production safe)

- **Phase 2 — Foundations:** workspace scaffold (`apps/web`, `apps/api`, `packages/shared`), TS/Tailwind tokens port, CI (typecheck, lint, unit tests), env schema (names documented, secrets only in host env), Atlas + API hosting choice (Render/Railway/Fly + Vercel/Cloudflare for web — decide on cost/region; API in Mumbai/Singapore region for Indian users).
- **Phase 3 — Content + SEO spike:** seed pipeline + manifest + dedupe, content read APIs, Vite prerender spike for all 72 routes, parity diff vs current HTML/meta/sitemap. **Gate: SEO parity proven or switch to hybrid (§2.2).**
- **Phase 4 — Public site rebuild:** all public pages/flows in React Router + Framer Motion (home, companies, roles, tracks, guides, aptitude, daily quiz, rubric/compare/about/legal), command palette, intro; anonymous localStorage progress preserved.
- **Phase 5 — Auth + progress sync:** accounts, Google OAuth, import/merge of local progress, dashboard on server data, backup export/import fixed (incl. `ppi-` keys).
- **Phase 6 — Mock interview + AI:** simulator port (recorder/recognition/solve worker), `/ai/score` + `/ai/transcribe` with guards + honesty contract, provider-key decision, abuse/budget controls.
- **Phase 7 — Hardening:** e2e (Playwright: voice-mock happy path with fake media, daily quiz, auth, import), load/rate-limit tests, a11y + Lighthouse budgets, security review (headers, CSRF, upload rules), observability (error tracking, uptime, structured logs), admin content CRUD if approved, Redis only if a §1 trigger is met.
- **Phase 8 — Cutover:** staging on subdomain, GSC/redirect/sitemap checklist, DNS/rewrite flip with Next rollback warm, 4-week SEO + error monitoring, then decommission decision for Next app and the `placementprep-mern` prototype (archive, don't silently delete).

## 9. Risks

SEO regression (mitigated §2 gate + rollback) · scope creep into accounts/payments (auth additive only) · AI cost/abuse once a real key exists (caps, limits, honesty) · progress-import data loss (union merge, keep local copy, manifest order snapshot) · voice quirks on iPhone Safari (port MediaRecorder logic verbatim, test on device) · Mongo/Express hosting cost & cold starts (region, min instances) · duplicate/stale content claims (derived counts only) · solo-maintainer burden of two stacks during strangler period (time-box phases, Next frozen except fixes).

## 10. Decisions needed at approval

1. Prerender-first (§2.1) vs hybrid Next+MERN (§2.2) — recommend prerender spike with hybrid fallback.
2. Hosting: Atlas tier/region + API host + web host.
3. Configure real AI provider key in production (budget cap?) or keep labelled keyword fallback.
4. Auth scope v1: email+Google (recommended) vs email only; transcript storage default off (recommended).
5. Redis now vs deferred (recommend deferred until a trigger in §1).
6. Fate of `~/workspace/placementprep-mern` prototype after Phase 8 (archive recommended).

**Waiting for approval before any Phase 2 implementation.**
