# PlacementPrep India — Phase 1 Architecture Audit (MERN migration)

- Date: 2027-01-01 IST · Branch: `feature/mern-migration` · Status: **AUDIT ONLY — no implementation, no deploy, production untouched**
- Audited from actual source in `~/workspace/placementprepind-online` at commit `5dcc07f` (local `main`; note local main was ahead 13 / behind 27 vs `origin/main` at audit time — reconcile before any future merge; this audit changed nothing on `main`).
- Live site: www.placementprepind.online (Next.js on Vercel).
- **Prior prototype (pre-stop):** a separate MERN prototype already exists at `~/workspace/placementprep-mern` (Express + Mongoose + bcryptjs/jsonwebtoken/multer server, React 19 + Vite client in plain JS, own git repo on `main`). Per instruction it was **not deleted and not extended** in this phase. It is a throwaway proof-of-concept, not the migration base: it is JavaScript (proposal is TypeScript), single-file-ish (`server/src/app.js`, `store.js`, `score.js`; `client/src/App.jsx`), has no React Router/Tailwind/Framer Motion, no prerender/SEO strategy, and no data migration from the real bank. Recommendation in doc 02: mine it for lessons, do not build on it.

## 1. Current architecture & dependencies

Single Next.js 15.5.29 App Router app, React 19, TypeScript 5.7 (strict), Tailwind CSS 3.4, `lucide-react` as the only other runtime dependency. No database, no ORM, no auth library, no state library, no animation library (motion is hand-rolled CSS + `Reveal.tsx`/`IntroExperience.tsx` with `prefers-reduced-motion` handling). Dev: ESLint 9 + eslint-config-next, PostCSS/autoprefixer. Scripts: `dev/build/start/lint/test/typecheck`; `test` = `node --test tests/api-guard.test.mjs` only.

Shape: ~10,100 lines across `src/` (components ~5,700; data ~2,900 lines / 480 KB of TS literals; app pages; lib ~700). Pages are server components that prerender; interactivity lives in 22 `"use client"` components. Content is code: the entire question bank, companies, roles, tracks, guides and marketing copy are TypeScript literals in `src/data/` imported at build time.

Deployment: Vercel (`vercel.json` security headers; duplicated in `next.config.ts` `headers()` plus HSTS there). `trailingSlash: true`, `images.unoptimized: true`, `poweredByHeader: false`, no static export (API routes need a server). A stale `out/` export (12 MB) and `.next/` (231 MB) sit in the working tree (gitignored).

## 2. Pages / routes (72 prerendered + 2 API)

Static: `/`, `/mock-interview/`, `/aptitude/`, `/daily-quiz/`, `/dashboard/`, `/solve/`, `/companies/`, `/roles/`, `/tracks/`, `/guides/`, `/rubric/`, `/compare/`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, plus `not-found`, `manifest.ts`, `sitemap.ts` (71 URLs), `public/robots.txt`.
Dynamic (all `generateStaticParams` + `generateMetadata`): `/companies/[slug]/` ×31, `/roles/[slug]/` ×12, `/tracks/[slug]/` ×9, `/guides/[slug]/` ×5.
API: `POST /api/score/`, `POST /api/transcribe/` (both `runtime=nodejs`, `force-dynamic`).

Key flows: MockInterviewSimulator (1,310 lines — voice via MediaRecorder + browser SpeechRecognition fallback, typed mode, focus/paste logging, keyword/AI scoring), CompanyFlow (760), SolveWorkspace (567 — in-browser JS execution in a throwaway Web Worker, 3 s timeout), AptitudeFlow (555), DailyQuizFlow (401, deterministic seeded daily set, IST midnight), DashboardClient (185), IntroExperience (330), CommandPalette, ModePicker.

## 3. Backend APIs, data models, auth

- **No database, no models, no auth, no accounts, no sessions.** Privacy page states this plainly ("No account or signup: there are no passwords, sessions, or registration codes"). All user state is browser storage (see §5).
- `POST /api/score/`: same-origin check, JSON only, 12 KB body cap, per-IP in-memory rate limit (default 10/min, env-tunable, cap 60), strict payload schema (exactly `{question, answer}`, answer 8–6,000 chars), OpenAI-compatible chat-completions call (temp 0.2, JSON mode, 20 s timeout, one retry on 5xx/network), strict response schema (accuracy/depth/clarity 0–10, feedback, followUp — extra keys rejected), `scoringMode:"ai"`, `Cache-Control: no-store`. Unconfigured key → 503.
- `POST /api/transcribe/`: same-origin, multipart only, 12 MB audio cap, magic-byte sniffing (RIFF/OggS/fLaC/ID3/MP3/ftyp/EBML), sanitised spelling hint (≤500 chars), forwards audio in memory to OpenAI-compatible `/audio/transcriptions` (60 s timeout), returns transcript ≤6,000 chars. Unconfigured key → 503. Audio is never written to disk or logged.
- Shared guards in `src/lib/api-guard.js` (plain JS so `node --test` can import it): `isSameOrigin` (allows no-Origin non-browser clients; allows `*.vercel.app` previews), `createRateLimiter` (in-memory `Map` — **per-instance only; resets on cold start and does not coordinate across Vercel instances**, so the effective limit is soft), `parseScorePayload`, `parseAiScore`.

## 4. AI integrations & fallbacks (honesty state)

- Provider is any OpenAI-compatible endpoint via env (names in §6). **Per handoff, `LLM_API_KEY` is absent in Vercel Production/Preview**, so in production today: `/api/score/` returns 503 and the client falls back to local keyword scoring; `/api/transcribe/` returns 503 and the client falls back to browser SpeechRecognition (en-IN) where available, else typed answers.
- Fallback honesty is already correct and must be preserved verbatim in any migration: `scoringMode: "keyword-fallback"`, UI copy "Keyword-based practice feedback (N words) — AI scoring was unavailable, so this estimate was calculated in your browser. It is not AI evaluation." Site description, About/Compare/Privacy/mock-interview metadata all disclose the same. Keyword scorer (`evaluateAnswer` in MockInterviewSimulator) is deterministic local heuristics (keyword coverage vs rubric concepts, length/structure) — never presented as AI.
- Risk to carry forward: marketing surfaces that say "AI mock interview" rely on these disclosures; the MERN version must keep `scoringMode`/`transcriptionMode` in API contracts and UI, and must not label fallback output as AI in dashboards, emails, or stored history.

## 5. Client-side persistence (the only "database")

| Key | Store | Contents |
|---|---|---|
| `placementprep:attempts:v1` | localStorage | Mock attempts `{track, score, at}` (max 200), streak derived (`src/lib/progress.ts`) |
| `ppi-daily-quiz:v1` | localStorage | Daily quiz history/streak (`src/lib/daily-quiz.ts`) |
| `ppi-aptitude-attempts` | localStorage | Aptitude attempt counter |
| `pp-company-<slug>` / `pp-role-<slug>` | localStorage | Practised question indices per company/role |
| `pp-solve-<key>-<hash>` | localStorage | Solve-workspace code drafts |
| `pp-sim-answer` | sessionStorage | In-progress mock answer (≤6,000 chars) |
| `pp-intro-seen` | sessionStorage | Intro gating |

Dashboard offers JSON backup export/import, but its filter (`pp-` / `placementprep` prefixes) **misses `ppi-daily-quiz:v1` and `ppi-aptitude-attempts`** — daily-quiz streak and aptitude counter are silently excluded from backups today. Progress is per-device/per-browser, lost on clear, no sync, no cross-device identity — the core product gap a MERN backend would close.

## 6. Env vars & deployment config (names only)

From `.env.example` + source: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_GA_ID`, `LLM_API_KEY` (fallback `OPENAI_API_KEY`), `LLM_MODEL` (fallback `OPENAI_MODEL`), `LLM_BASE_URL`, `AI_SCORE_RATE_LIMIT_PER_MINUTE`, `STT_API_KEY`, `STT_MODEL`, `STT_BASE_URL`, `STT_RATE_LIMIT_PER_MINUTE`. Server secrets are correctly never `NEXT_PUBLIC_`. GA4 loads only if `NEXT_PUBLIC_GA_ID` matches `G-…`; GSC verification meta optional. Security headers set twice (vercel.json + next.config.ts) — drift risk; HSTS only in next.config.ts. `public/.htaccess` is dead weight on Vercel.

## 7. Question bank — verified counts (not claimed counts)

Counted by compiling `src/data/**` and enumerating exports (2027-01-01):

| Bank | Entries | Distinct (normalised text) |
|---|---|---|
| Company questions (31 companies × 40; 6 inline + 34 from `src/data/questions/*` EXTRA files each) | 1,240 | 1,240 |
| Role questions (12 roles × 15) | 180 | 180 |
| Track questions (9 tracks) | 29 | 29 |
| Aptitude bank | 174 | 172 |
| MCQ bank (`MCQ_BANK`, matched by substring) | 17 | 17 |
| MCQ pools (`MCQ_POOLS`, 5 pools × 42) | 210 | 210 |
| **Total** | **1,850 entries** | **1,842 distinct** (8 duplicate copies) |

So: the "~2,327 claimed" figure is **not supported by source**; 1,850 is the entry count and 1,842 the distinct-question count. Also stale in-product: homepage claims "1,550 COMPANY QUESTIONS" (31×50) while source has 1,240 (31×40) — an honesty fix needed regardless of migration. Daily quiz reuses aptitude + technical pools deterministically (seeded shuffle by IST date), so it adds no new questions. Guides (5), comparison/rubric/platform content are editorial, not questions.

## 8. SEO / performance posture

Strengths to preserve: every public route prerendered with per-page metadata (17 static `metadata` exports, 4 `generateMetadata`), canonical trailing-slash URLs via `absoluteUrl()`, OpenGraph/Twitter cards, Organization/WebSite JSON-LD + per-listing ItemList, sitemap (71 URLs) + robots.txt pointing at it, `next/font` (Inter/Bricolage/JetBrains Mono, swap), semantic server-rendered content — search engines see full text without JS.

Issues: sitemap `lastModified` is hard-coded `2026-11-23` for almost everything (stale freshness signal); `images.unoptimized` (only SVG icons/OG today, so low impact); no `next/dynamic` code-splitting — heavy client components (simulator, company flow, solve) and the full data bank ship in client bundles for interactive pages (`CompanyGrid`/`ModePicker`/`SolvePageClient` import all 31 companies incl. 1,240 questions client-side; layout imports companies/roles/tracks/guides to build command-palette items server-side, serialising ~57 items into every page); 3 font families; intro experience adds first-paint cost on `/` (session-gated). No bundle analysis or Lighthouse budget in repo.

## 9. Duplicate code / tech debt

- Near-duplicate practice flows: `CompanyPractice` vs `RolePractice` (same localStorage done-list pattern), `CompanyGrid`/`RoleGrid`/`TrackGrid`, grid+flow logic repeated per mode; CompanyFlow (760) and AptitudeFlow (555) re-implement timers/option handling that DailyQuizFlow also has.
- Giant components: MockInterviewSimulator 1,310 lines mixes recording, recognition, scoring, focus-logging and rendering; no hooks extraction (`useRecorder`, `useScoring` would be natural seams).
- Data-as-code: adding a question = code deploy; company questions split across `companies.ts` inline + 4 EXTRA files merged by mutation (`c.questions.push(...extra)`); MCQ matching by lowercase substring (`findMcq`) is fragile; no IDs on questions (progress stored as array indices — reordering questions silently corrupts saved progress).
- `api-guard.js` is untyped JS inside a TS app; only 4 tests exist (all for api-guard) — zero component/flow/data-integrity tests; `next lint` script is deprecated in Next 15.5.
- Duplicated security headers (vercel.json vs next.config.ts); stale `out/` export; `.htaccess`; homepage 1,550 claim; sitemap dates; dashboard backup prefix bug (§5).
- In-memory rate limiting (§3) and no request logging/observability beyond `console.error` on provider failure.

## 10. Baseline verification (this phase)

- `npm test` → 4/4 pass (`tests/api-guard.test.mjs`). One Node warning: `api-guard.js` reparsed as ESM (no `"type":"module"`).
- `npm run typecheck` (`tsc --noEmit`) → clean.
- No build run in this phase (audit only; avoid touching `.next`/production artefacts). No code changed; only these docs added on `feature/mern-migration`.

## 11. What MERN must not break

Trailing-slash canonical URLs and all 72 routes' indexable HTML; honest AI/fallback labelling; free/no-signup practice (auth must be additive, not a wall); voice flow incl. iPhone MediaRecorder formats; deterministic daily quiz (same set for everyone, IST); local progress of existing users (import path, §5 keys); security headers; privacy promises (audio not stored, answers sent only when AI configured).
