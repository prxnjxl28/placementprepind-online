# Phase 2 — MERN Foundation (branch feature/mern-migration)

Status: foundation only. Production Next.js site untouched; no deploy, no merge.
Audit docs `01`/`02` remain the source of truth.

## Layout
- `apps/web` — React 19 + Vite + TypeScript + React Router + Tailwind + Framer Motion. Public routes prerendered at build (`scripts/prerender.mjs`): title/meta/canonical/OG/JSON-LD, trailing-slash URLs, `sitemap.xml`, `robots.txt`, dashboard `noindex`. Full 72-route content parity is the Phase 3 gate.
- `apps/api` — Express + TypeScript modular monolith. Versioned REST under `/api/v1` (`health`, `content/stats`, `questions`, `ai/score`). Helmet, CORS allowlist, request IDs, zod validation, central error handler (`{error:{code,message,requestId}}`).
- `packages/shared` — shared API types + zod schemas (single contract for web/api).
- `packages/content/manifest.json` — verified counts from the Phase 1 audit. Question bank: **1,850 entries / 1,842 distinct**. Stale claims (1,550 company questions; 2,327 total) are wrong and must not be used; counts are derived from the database when seeded, else this manifest. Note: the live Next.js homepage still shows "1,550" — fixing production copy needs separate approval; this branch does not touch production.

## Database
Mongoose models (foundation): `User`, `Question` (stable IDs, indexes), `Attempt`, `DailyQuizResult`.
No `MONGODB_URI` configured yet: API runs in honest `fallback` mode — stats from manifest, questions empty with a note, health reports `database:"fallback"`. With a URI it connects and stats/questions come from MongoDB. Production database/env were not touched.

## AI honesty
`POST /api/v1/ai/score` without `LLM_API_KEY` returns clean `503 ai_not_configured`. Keyword-based practice feedback runs in the browser and is labelled as such; it is never presented as AI evaluation.

## Environments (separate staging / production)
- API: `NODE_ENV=development|staging|production`, `PORT`, `MONGODB_URI`, `CORS_ORIGINS`, `LLM_API_KEY` — see `apps/api/.env.example`. Real values live only in host env settings, never in git or chat.
- Web: `VITE_API_BASE_URL`, `VITE_SITE_URL` (public only; never secrets in `VITE_*`) — see `apps/web/.env.example`.
- Staging plan: separate Atlas database + separate API service + web preview domain; production values are never copied into staging. Hosting choice (Render/Railway/Fly + Vercel/Cloudflare) is still an open decision from the proposal.
- Redis: not added — no real requirement yet (proposal triggers apply).

## Local development
```bash
npm install
npm run build -w @placementprep/shared
npm run dev:api    # http://localhost:4000/api/v1/health
npm run dev:web    # http://localhost:5173 (proxies /api to :4000)
npm run build:mern
npm run test:mern  # web tests expect a prior build (prerender output)
```

## Remaining risks / next gate
Phase 3: seed pipeline (1,850 → Mongo, dedupe, stable IDs), content read APIs, prerender parity for all 72 routes vs live HTML/meta/sitemap — SEO gate before any cutover. Auth, simulator port, and AI provider decision are later phases. Stop here for review before migrating major product features.
