# Phase 4 — Staging Environment Preparation

Branch: `staging/placementprep` (from Phase 3 `feature/phase-3-auth-persistence` @ `fbec011`).
Status: **preparation only — nothing deployed, production untouched.**
Deploying staging requires Pranjal's explicit approval.

## Staging architecture (isolated from production)

| Piece | Staging (planned) | Production (current, untouched) |
|---|---|---|
| Web | Separate Vercel project `placementprep-web-staging`, root `apps/web`, domain `staging.placementprepind.online`, `X-Robots-Tag: noindex` | Existing Next.js project, `www.placementprepind.online` |
| API | Separate Node host (Render/Railway), `apps/api`, `api-staging.placementprepind.online` | Next.js API routes on Vercel |
| Database | Atlas database `placementprep-staging`, staging-only DB user | No database (localStorage); future prod DB separate |
| Env vars | Staging host settings only | Production host settings only |
| Email | Provider TBD, staging sender | — |

Templates: `deploy/staging/vercel.web.json`, `deploy/staging/render.api.yaml`.
These are **not** applied anywhere. The root `vercel.json` (live Next.js
security headers) is unchanged.

Isolation is enforced in code, not just by convention:
`apps/api/src/lib/env-guard.ts` refuses to start if `NODE_ENV=staging`
points at a database whose name lacks "staging" or contains "prod", and
vice versa for production. Staging therefore cannot silently reach a
production database even if a URI is pasted into the wrong host.

## MongoDB Atlas setup (manual, by Pranjal — credentials never in chat/git)

1. Create a free Atlas cluster (or reuse a cluster with a **separate**
   database and user — separate cluster preferred).
2. Database name: `placementprep-staging` (must contain "staging").
3. Create a database user `placementprep-staging-app` with
   `readWrite` on `placementprep-staging` only — no admin, no other DBs.
4. Network access: allow the staging API host's egress IPs; avoid
   `0.0.0.0/0` if the host offers static IPs.
5. Copy the `mongodb+srv://…` URI into the **staging API host's**
   environment settings as `MONGODB_URI`. Never commit it, never paste
   it in chat.
6. Restart the API and check `GET /api/v1/health` →
   `"database":"connected"`, `"environment":"staging"`.

**Current status: no Atlas URI exists yet.** All database tests so far run
against in-memory MongoDB. Real Atlas CRUD + restart-persistence testing
is pending step 5 and is **not** claimed as verified.

## Environment configuration

Examples (placeholders only): `apps/api/.env.example` (local),
`.env.staging.example`, `.env.production.example`; same set in `apps/web/`.
Real values live only in each host's settings. `VITE_*` variables are
public — never put secrets in them. Session cookie: HTTP-only, `Secure`
on staging/production (default by `NODE_ENV`), `SameSite=Lax`, 7-day TTL,
server-side hashed session tokens with revocation.

## Authentication testing

Existing suites (`apps/api/tests/auth.test.ts`, `api.test.ts`) cover
registration, duplicate registration, login/logout, wrong-password and
unknown-email generic 401, HTTP-only cookie, CSRF rejection, expired
session, cross-user isolation, dashboard/profile/progress persistence,
pagination, duplicate-submission dedupe, and honest 503 without a DB.
`apps/api/tests/staging.test.ts` adds env-isolation guard, CORS
allowlist, security headers, health-without-secrets, and mailer honesty.
Rate limiting (20 auth attempts / 15 min, in-process) is implemented;
a dedicated rate-limit test is pending because it would slow the suite —
verify manually on staging. All of this runs locally/in-memory; rerun
against Atlas once staging exists.

## Email verification / password reset

Prepared, **not functional**: `apps/api/src/lib/mailer.ts` defines the
`Mailer` interface; the default implementation reports
`{ sent:false, reason:"not_configured" }` so no flow can pretend mail
was sent. Provider evaluation:

| Provider | Free tier | Notes |
|---|---|---|
| Resend | 3,000/mo | Simple API, good DX, domain verification via DNS |
| Brevo | 300/day | Generous free tier, heavier UI |
| Amazon SES | Pay-as-you-go | Cheapest at scale, more setup (sandbox exit) |
| Mailgun | Trial only | Mature, pricier |

Recommendation: Resend for staging (fastest setup), revisit at scale.
Needs from Pranjal: provider account, verified sending domain
(SPF/DKIM DNS records), `EMAIL_API_KEY` + `EMAIL_FROM` in host env.
Then implement token models (hashed, expiring, single-use) +
`/auth/verify-email` and `/auth/password-reset` endpoints with tests.
Until then email functionality is **not claimed**.

## Security checklist

- [x] CORS allowlist with credentials; unknown origins rejected (tested)
- [x] HTTP-only session cookie, Secure in staging/prod, SameSite=Lax
- [x] CSRF double-submit on mutating authenticated requests (tested)
- [x] bcrypt password hashing, generic auth errors, no hash exposure
- [x] Auth rate limiting 20/15min (in-process; move to Redis/shared store if API scales beyond one instance)
- [x] Env isolation guard staging↔production database (tested)
- [x] No secrets in repo; `.env*` examples are placeholders; health endpoint leaks no URI
- [x] User-scoped queries; cross-user access returns 404 (tested)
- [ ] Atlas DB user least-privilege + IP allowlist (at provisioning)
- [ ] Email provider + verified domain (pending decision)
- [ ] Staging `noindex` header (in template; verify after deploy)

## Staging deployment process (after explicit approval only)

1. Provision Atlas staging DB/user (above); set `MONGODB_URI` on API host.
2. Create staging API service from `deploy/staging/render.api.yaml`;
   set env from `apps/api/.env.staging.example`; health-check `/api/v1/health`.
3. Create separate Vercel project for `apps/web` using
   `deploy/staging/vercel.web.json`; set `VITE_API_BASE_URL` to staging API.
4. Point `staging.` / `api-staging.` DNS at the two services.
5. Run full test suites against staging; manual auth + persistence-after-restart check.
6. Report results before any production migration discussion.

## Rollback procedure

- Staging: delete/disable the staging services and DNS records; production
  is a separate project/database and is unaffected.
- Production (unchanged by this phase): Vercel dashboard → previous
  deployment (currently commit `cabb6fd`) → Promote/Rollback.
- Code: this branch is additive; abandoning it leaves `main` and the live
  Next.js app exactly as they are.

## Pending credentials / dependencies

1. MongoDB Atlas staging cluster + URI (Pranjal, host env only).
2. Staging API host account (Render/Railway) + separate Vercel project.
3. DNS records for `staging.` and `api-staging.` subdomains.
4. Email provider account + domain verification (Resend recommended).
5. Optional: `LLM_API_KEY` for real AI scoring on staging (else honest 503/fallback).
