# Google + email-OTP login — setup

Branch: `feature/google-email-otp-login` (off `staging/placementprep`).
Nothing here is deployed yet. Production is untouched.

Two free sign-in options were added next to email/password:

1. **Continue with Google** — OAuth 2.0 authorization-code flow, server-side.
   Needs a free Google Cloud OAuth client (steps below). Until the three
   `GOOGLE_*` env vars are set on the API host, the button stays disabled
   and `GET /api/v1/auth/google` returns an honest `503 google_not_configured`.
2. **Email code (OTP)** — 6-digit code sent through the existing Resend
   mailer. No new account, no new cost. It works as soon as this branch is
   deployed to staging, because staging email is already configured.
   Codes are hashed at rest, expire in 5 minutes, allow 5 attempts, have a
   60-second resend cooldown, and are single-use. First successful verify
   creates the account; an existing account with the same email is signed
   in and marked email-verified.

Both set the same HTTP-only session + CSRF cookies as password login.
`GET /api/v1/auth/providers` tells the frontend what is switched on:
`{ "email": true, "google": { "configured": false }, "emailOtp": { "configured": true } }`.

**Deferred on purpose (cost):** Sign in with Apple needs a paid Apple
Developer account ($99/year), and phone/SMS OTP costs per message plus
provider/DLT paperwork in India. Neither is built. Revisit only if the
budget decision changes.

## Google credentials — exact steps for Pranjal (free, ~10 minutes)

1. Go to <https://console.cloud.google.com/> and sign in with the Google
   account that should own this (suggested: `pranjalduster@gmail.com`,
   same owner as the other staging services).
2. Create a project (top bar → project picker → **New project**), name it
   `PlacementPrep`. No billing account is needed for OAuth sign-in.
3. Left menu → **APIs & Services → OAuth consent screen**:
   - User type: **External** → Create.
   - App name: `PlacementPrep India`. User support email: your email.
   - App logo: optional, skip for now.
   - App domain: `https://staging.placementprepind.online` for now
     (production domain can be added later; it is not required to test).
   - Developer contact email: your email. Save and continue.
   - Scopes: add only `openid`, `.../auth/userinfo.email`,
     `.../auth/userinfo.profile` (the defaults). Save and continue.
   - Test users: add your own Gmail addresses. While the app is in
     **Testing** mode only listed test users can sign in — that is fine
     for staging. Publishing to production later needs the consent screen
     completed (privacy policy URL etc.) and, for basic scopes like these,
     normally no Google verification review.
4. Left menu → **APIs & Services → Credentials → Create credentials →
   OAuth client ID**:
   - Application type: **Web application**. Name: `PlacementPrep staging`.
   - **Authorized JavaScript origins:** `https://staging.placementprepind.online`
   - **Authorized redirect URIs** (exact, copy-paste):
     - Staging: `https://api-staging.placementprepind.online/api/v1/auth/google/callback`
     - Local dev (optional): `http://localhost:4000/api/v1/auth/google/callback`
   - Create. Google shows a **Client ID** and **Client secret**.
5. Put the values into the **Render** staging API environment
   (`placementprep-api-staging` → Environment), never into chat or the repo:
   - `GOOGLE_CLIENT_ID` = the Client ID
   - `GOOGLE_CLIENT_SECRET` = the Client secret
   - `GOOGLE_REDIRECT_URI` = `https://api-staging.placementprepind.online/api/v1/auth/google/callback`
   Save → Render redeploys. Then `GET https://api-staging.placementprepind.online/api/v1/auth/providers`
   should show `"google": { "configured": true }` and the button enables.
6. Test: open `https://staging.placementprepind.online/login/`, click
   **Continue with Google**, sign in with a test-user Gmail, and confirm
   you land on the dashboard. Signing in with the same email as an
   existing password account links Google to that account.

### Future production (when the MERN app replaces production)

- Create a **second** OAuth client `PlacementPrep production` (do not
  reuse staging credentials), or add the production URIs to the same
  client only if you accept shared credentials — separate is cleaner.
- Authorized JavaScript origin: `https://www.placementprepind.online`
- Authorized redirect URI:
  `https://api.placementprepind.online/api/v1/auth/google/callback`
  (the production API domain does not exist yet; adjust if the final
  production API host differs, and set `GOOGLE_REDIRECT_URI` to match
  exactly — Google rejects any mismatch, including trailing slashes).
- Publish the OAuth consent screen (External → Publish app) with the
  production privacy-policy URL before opening it to all users.

## Email OTP — nothing to set up

It rides on the existing Resend configuration (`EMAIL_PROVIDER`,
`EMAIL_API_KEY`, `EMAIL_FROM`) that already powers verification/reset
mail on staging. If email is ever unconfigured, the option disables
itself and the endpoints return `503 email_not_configured`.

Endpoints:

- `POST /api/v1/auth/email-otp/request` `{ "email": "..." }` → generic
  `202` either way (never reveals whether the account exists).
- `POST /api/v1/auth/email-otp/verify` `{ "email": "...", "code": "123456", "displayName": "optional, first sign-in" }`
  → session cookies + `{ "user": ... }`, or `401 otp_invalid`.

## Deploy checklist (needs Pranjal's approval first)

1. Merge `feature/google-email-otp-login` into `staging/placementprep`
   (or deploy the branch to staging directly), push, let Render + Vercel
   staging redeploy. Production (`main`) is not involved.
2. Add the three `GOOGLE_*` vars on Render staging (step 5 above).
3. Verify `/api/v1/auth/providers`, Google sign-in end-to-end, email-OTP
   request/verify with a real inbox, wrong/expired code rejection, and
   that password login still works.
