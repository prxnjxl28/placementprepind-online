# Phase 3 — Authentication + MongoDB + Persistent User Data

Branch: `feature/phase-3-auth-persistence` (from Phase 2 foundation `204eb9c`).
Status: implemented and tested locally. **No merge, no deploy.** Production Next.js
site, Vercel settings, production env vars and any production database were not touched.
This work is separate from the Medical Family Health Memory project.

## Architecture
Modular monolith (unchanged): `apps/web` (React 19 + Vite + TypeScript + React Router),
`apps/api` (Express + TypeScript), `packages/shared` (zod contracts), MongoDB via Mongoose.
All APIs are versioned under `/api/v1` with the central error shape
`{ error: { code, message, requestId } }`.

## Database models
`User` (unique lowercase email, bcrypt `passwordHash` with `select:false`, role),
`UserProfile` (unique per user: headline, college, graduation year, target role, skills),
`UserPreferences` (unique per user: theme, email notifications, daily goal, difficulty),
`Session` (hashed opaque token + hashed CSRF token, TTL index on `expiresAt`),
`InterviewSession` (unique `{userId, clientSubmissionId}` for duplicate-safe submission,
index `{userId, createdAt}`), `InterviewAnswer` (refs to user + session),
`UserProgress` (unique per user: aptitude, quiz, daily activity array).
Phase 2 models `Question`, `Attempt`, `DailyQuizResult` are preserved.
All models use timestamps, validation and references.

Connection: env-based `MONGODB_URI`, 5s server-selection/connect timeouts, up to 3
attempts with backoff, graceful shutdown on SIGTERM/SIGINT, health endpoint reports
`database: connected | fallback | disconnected`. Without a URI the API stays in honest
fallback mode and account endpoints return `503 database_unavailable` — there is no
fake authentication or pretend persistence.

## Authentication flow
1. `POST /api/v1/auth/register` — zod validation, bcrypt (cost 12) hashing, generic
   `409 registration_failed` for duplicates (no account enumeration).
2. `POST /api/v1/auth/login` — generic `401 invalid_credentials`; a dummy bcrypt
   comparison runs for unknown emails so timing does not reveal accounts.
3. On success the server creates an opaque random session token, stores only its
   SHA-256 hash, and sets `pp_session` as an **HTTP-only** cookie
   (`Secure` in staging/production, `SameSite=Lax` by default, 7-day expiry) plus a
   readable `pp_csrf` double-submit cookie. No tokens in localStorage.
4. `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` (revokes the server session).
5. Mutating authenticated requests require the `x-csrf-token` header to match the
   CSRF cookie and the stored hash. Auth routes are rate limited (20 / 15 min / IP).
6. Passwords and hashes are never returned; API user payloads are allow-listed.

Email verification and password reset are **not** in this phase (no mail provider
configured); they remain pending and must not be claimed as live.

## API endpoints
- `POST /api/v1/auth/register|login|logout`, `GET /api/v1/auth/me`
- `GET|PUT /api/v1/users/profile` (profile + preferences)
- `POST /api/v1/interviews`, `GET /api/v1/interviews?page&limit`, `GET /api/v1/interviews/:id`
- `GET|PUT /api/v1/progress` (aptitude, quiz, daily activity deltas)
- `GET /api/v1/dashboard` (profile, preferences, progress, interview totals/recent)
- Phase 2 endpoints preserved: `/health`, `/content/stats`, `/questions`, `/ai/score`
  (still honest `503 ai_not_configured` without an LLM key; keyword fallback is never
  presented as AI evaluation).

Every user-data query is scoped by the authenticated `userId`; another user's record
returns `404`, not `403`, so existence is not leaked. History endpoints paginate.

## Frontend
`/register/`, `/login/`, protected `/dashboard/` and `/profile/` (redirect to login with
return path when signed out), auth state via `/auth/me`, sign-out in the nav, loading,
error, empty and session-expired states. Existing design tokens and responsive layout kept.
Public prerendered routes and SEO behaviour from Phase 2 are unchanged.

## MongoDB setup (local / staging)
1. Create a MongoDB Atlas cluster (or run local MongoDB). Use **separate databases and
   database users for staging and production**; never copy production values to staging.
2. Put the connection string only in host environment settings as `MONGODB_URI`
   (see `apps/api/.env.example`). Never commit it or paste it in chat.
3. Restrict Atlas network access to the API host; use a least-privilege database user.
4. Start: `npm install && npm run build -w @placementprep/shared && npm run dev:api`
   and `npm run dev:web`. Check `GET /api/v1/health` shows `database:"connected"`.

## Tests actually executed
- API auth/persistence suite against a real in-memory MongoDB
  (`mongodb-memory-server`): 15/15 pass — registration, duplicate rejection, short
  password validation, wrong-password and unknown-email generic 401, login + `/auth/me`,
  unauthenticated rejection on all protected endpoints, CSRF rejection, profile
  persistence, interview create + duplicate-submission dedupe + pagination + detail,
  progress persistence, dashboard aggregation, cross-user isolation (404/empty),
  expired-session rejection, logout revocation, health connected.
- Phase 2 API suite: 6/6 pass, including honest `503 database_unavailable` for auth
  without a database and `503 ai_not_configured` for AI scoring without a key.
- Web prerender suite: 2/2 pass. `npm run build:mern` (shared + api + web + prerender)
  passes. Existing Next.js regression suite and root typecheck: see final report.

## Honest limitations
- **Real Atlas/staging MongoDB is untested**: no `MONGODB_URI` exists yet. Integration
  is verified against in-memory MongoDB only; it is not production-verified.
- No email verification, password reset, or account deletion yet.
- Rate limiting is in-process (single instance); move to a shared store before scaling out.
- Interview saving API exists, but the simulator UI migration that calls it is a later phase.
- Question seeding and full prerender parity remain later-phase gates.

## Next steps (approval required)
1. Review this branch. 2. Provision staging Atlas + API host, set env vars in host settings,
   run the same suites against staging. 3. Decide email provider for verification/reset.
4. Only then plan merge/deploy — nothing ships without explicit approval.
