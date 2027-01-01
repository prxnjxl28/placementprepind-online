# Phase 4 — Infrastructure Integration (execution)

Branch `staging/placementprep`. **Nothing deployed, nothing merged,
production untouched.** External credentials are configured by Pranjal in
host dashboards only — never in chat, never in this repo. This document
lists environment variable **names** only.

## What was implemented

### Email verification + password reset (Resend)

- `apps/api/src/lib/mailer.ts` — Resend HTTP API implementation. It reports
  `sent` only when Resend accepts the message. Without
  `EMAIL_PROVIDER=resend` + `EMAIL_API_KEY` + `EMAIL_FROM` together, the
  mailer is `not_configured` and email endpoints return an honest
  `503 email_not_configured`. Provider failures return `provider_error`;
  no fake success anywhere. Keys, recipients, bodies and reset links are
  never logged.
- `apps/api/src/lib/email-tokens.ts` + `AuthToken` model — raw token
  (32 random bytes) exists only in the email link; MongoDB stores its
  SHA-256 hash. Verification tokens live 24h, reset tokens 1h. Issuing a
  new token deletes earlier unused tokens for that user+purpose. Consuming
  is an atomic `findOneAndUpdate` (unused + unexpired), so tokens are
  single-use even under concurrent requests. TTL index cleans up expired
  tokens. If sending fails, the just-created token is deleted.
- Endpoints (all under `/api/v1`):
  - `POST /auth/verify-email/request` `{email}` → generic `202`
  - `POST /auth/verify-email/confirm` `{token}` → sets `emailVerifiedAt`
  - `POST /auth/password-reset/request` `{email}` → generic `202`
  - `POST /auth/password-reset/confirm` `{token, password}` → new bcrypt
    hash, **all sessions revoked**, cookies cleared
  - Registration now sends a verification email and reports
    `emailVerification: "sent" | "not_configured" | "failed"`.
  - Request endpoints answer identically for known/unknown emails (no
    account enumeration) and are rate-limited to 5 per 15 min per IP;
    confirm endpoints share the 20/15min auth limit. Rate limiting is
    in-process — move to a shared store if the API ever runs >1 instance.
- Frontend: `/verify-email/`, `/forgot-password/`, `/reset-password/`
  pages, "Forgot your password?" on login, verification notice after
  register. Verification confirms on an explicit click (mail scanners
  pre-opening links cannot burn the token). Tokens are stripped from the
  address bar after reading.
- `publicUser` now includes `emailVerified`. Existing auth, sessions and
  user data are unchanged; `emailVerifiedAt` already existed on the model.

**Not yet proven:** live Resend delivery. Tests mock the provider HTTP
call; real delivery needs Pranjal's API key + verified sender domain.

## Exact environment variables

### API (Render staging service)

| Name | Secret? | Notes |
|---|---|---|
| `NODE_ENV` | no | `staging` |
| `PORT` | no | injected by Render; do not hardcode |
| `MONGODB_URI` | **yes** | Atlas staging user; DB name `placementprep_staging` (guard enforces `staging` in name) |
| `CORS_ORIGINS` | no | `https://staging.placementprepind.online` |
| `COOKIE_SECURE` | no | `true` |
| `COOKIE_SAMESITE` | no | `lax` (web/API are same-site subdomains) |
| `COOKIE_DOMAIN` | no | `.placementprepind.online` — required so the frontend can read the CSRF cookie set by the API subdomain |
| `SESSION_TTL_DAYS` | no | `7` |
| `WEB_APP_URL` | no | `https://staging.placementprepind.online` (email link base) |
| `EMAIL_PROVIDER` | no | `resend` |
| `EMAIL_API_KEY` | **yes** | Resend API key |
| `EMAIL_FROM` | no | verified sender, e.g. `PlacementPrep India <no-reply@placementprepind.online>` |
| `LLM_API_KEY` | **yes, optional** | real AI scoring; absent = honest 503/keyword fallback |

### Web (Vercel staging project — public values only, never secrets)

| Name | Notes |
|---|---|
| `VITE_API_BASE_URL` | `https://api-staging.placementprepind.online/api/v1` |
| `VITE_SITE_URL` | `https://staging.placementprepind.online` |

## Confirmed build/start configuration

- **Render (API):** repo root is the build root because
  `@placementprep/api` depends on the `@placementprep/shared` workspace
  package. Build: `npm ci && npm run build -w @placementprep/shared &&
  npm run build -w @placementprep/api`. Start:
  `npm run start -w @placementprep/api` (`node dist/index.js`).
  Health check: `/api/v1/health`. Branch: `staging/placementprep`.
  Template: `deploy/staging/render.api.yaml`.
- **Vercel (web):** Root Directory `apps/web`; Install Command
  `cd ../.. && npm ci`; Build Command `cd ../.. && npm run build -w
  @placementprep/shared && npm run build -w @placementprep/web`
  (shared types must build before `tsc`); Output Directory `dist`.
  SPA rewrite included so `/login/`, `/verify-email/` etc. resolve;
  prerendered public routes are static files and take precedence.
  Template: `deploy/staging/vercel.web.json` (place as
  `apps/web/vercel.json` when connecting the staging project).

## Manual setup steps (Pranjal, in order)

1. **Atlas:** set a known password on `placementprep_staging_user`
   (Database & Network Access → Edit). Build the URI with database
   `placementprep_staging`. Keep it only for step 2 — do not paste it in
   chat. After Render exists, add Render's egress IPs to Atlas Network
   Access (currently only a home IP is allow-listed; do **not** open
   `0.0.0.0/0` permanently — if used briefly for a first test, remove it).
   Optionally delete the auto-created `pranjalduster_db_user` admin user
   once the scoped staging user works.
2. **Render:** create Web Service from repo
   `prxnjxl28/placementprepind-online`, branch `staging/placementprep`,
   using the build/start commands above. Enter every API env var from the
   table in the Render dashboard. Note the service URL; point
   `api-staging.placementprepind.online` DNS at it.
3. **Resend:** verify the sending domain (add the SPF/DKIM DNS records
   Resend shows), create an API key, and put `EMAIL_API_KEY` +
   `EMAIL_FROM` into the Render env (step 2). Send yourself a test
   registration after staging is up to prove delivery.
4. **Vercel:** in the existing empty `placementprep-staging` project,
   connect the same repo + branch, set Root Directory/build/output as
   above, add the two `VITE_*` env vars, point
   `staging.placementprepind.online` DNS at it. Do not touch the
   production project.
5. **Approval gate:** staging deployment itself still needs Pranjal's
   explicit approval. After deploy: health check, register → verification
   email arrives → verify → logout/login → forgot/reset → restart API →
   data persists → cross-user isolation spot-check.

## Tests run (this change)

- API: **36/36 pass** (27 existing + 9 new email tests: hashed-only token
  storage, single-use, wrong-purpose rejection, invalid/expired tokens,
  generic anti-enumeration responses, new-token invalidation, password
  reset + session revocation, provider-failure honesty, email rate
  limit). In-memory MongoDB; Resend HTTP mocked — live delivery unproven.
- Web: build + prerender 9 routes pass, tests **2/2 pass**.
- Legacy Next.js: tests **4/4 pass**, root typecheck pass, production
  build pass. Production was not modified or deployed.
