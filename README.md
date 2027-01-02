# PlacementPrep India

**Free interview preparation for Indian campus placements — company-wise questions, voice mock interviews, coding practice and a daily quiz, in one place.**

- **Live site:** https://www.placementprepind.online
- **Mock interview simulator:** https://www.placementprepind.online/mock-interview/
- **Built and maintained solo by [Pranjal Kumar](https://github.com/prxnjxl28)** — design, frontend, backend, question bank and deployment.

## What it is

PlacementPrep India helps final-year students and freshers prepare for campus placement interviews. Pick a company or a role, practise real interview questions by voice or text, run code in the browser, and track your progress locally — no account needed on the live site.

The question bank currently holds **1,850 questions** across company packs, role packs, topic tracks, aptitude and MCQ pools. The count shown on the homepage is derived from the bank itself, so it stays correct as questions are added.

## Live features

- **Company and role preparation** — question packs organised by company and by role, with Prepare and Test modes
- **Mock interview simulator** — answer by voice (browser speech recognition, `en-IN`) or by typing, with an editable transcript before evaluation
- **Honest scoring** — answers are scored against a fixed rubric. When no AI key is configured, the site clearly labels its keyword-based feedback as keyword feedback, not AI
- **Coding practice** — JavaScript and Python run directly in the browser, with a timed exam-style workspace
- **MCQ and aptitude practice** — timed sets with explanations and self-rating
- **Daily quiz** — a fresh set of questions every day
- **Progress dashboard** — attempts, scores and streaks stored in your browser (localStorage), with backup export/import
- **Guides and tracks** — long-form Indian campus placement guides and topic tracks (DSA, OS, DBMS, networks, web dev, React, JavaScript, cybersecurity, HR)
- **Search** — jump to any company, role or question with Ctrl/⌘K
- **SEO-ready** — per-page metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD structured data, `sitemap.xml` and `robots.txt`

## Tech stack (production)

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, pages prerendered) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 3.4 |
| Voice | Web Speech API + MediaRecorder, optional server speech-to-text |
| Scoring | Optional server-side LLM via `/api/score`; labelled keyword fallback without a key |
| Hosting | Vercel (production), Cloudflare DNS |

## AI and fallback behaviour (honest by design)

- `/api/score` uses an LLM only when `LLM_API_KEY` is configured on the server. Without it, the endpoint returns a clean `503` ("AI scoring is not configured.") and the simulator uses its labelled keyword fallback. The site never presents keyword feedback as AI.
- `/api/transcribe` forwards recorded audio (max 2 minutes) in memory to a speech-to-text provider when a key is configured; audio is never stored. Without a key it returns `503` and the simulator falls back to browser speech recognition.
- API keys are server-only environment variables — never `NEXT_PUBLIC_`, never committed.

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm test         # API guard tests
```

Optional environment variables (copy `.env.example` to `.env.local`):

- `NEXT_PUBLIC_GA_ID` — Google Analytics 4 Measurement ID
- `NEXT_PUBLIC_GSC_VERIFICATION` — Google Search Console HTML-tag token
- `LLM_API_KEY` — server-only key for AI scoring (set in Vercel for Preview **and** Production)
- `LLM_MODEL` / `LLM_BASE_URL` — optional OpenAI-compatible provider settings
- `STT_API_KEY` / `STT_MODEL` / `STT_BASE_URL` — optional separate transcription provider; by default the LLM key/provider are reused
- `AI_SCORE_RATE_LIMIT_PER_MINUTE` / `STT_RATE_LIMIT_PER_MINUTE` — optional per-IP limits (default 10)

## Deployment

Production runs on Vercel from the `main` branch, with DNS on Cloudflare (`www` and apex point to Vercel). Environment variables are managed in the Vercel project settings; redeploy after changing them.

## MERN migration and staging (in progress)

A full MERN rebuild is being developed on the `staging/placementprep` branch. It does **not** replace production yet.

- **Staging frontend:** https://staging.placementprepind.online — React 19 + Vite + TypeScript + React Router + Tailwind + Framer Motion, with prerendered public routes, deployed on Vercel
- **Staging API:** https://api-staging.placementprepind.online — Express with a versioned `/api/v1` API, deployed on Render; health check at `/api/v1/health`
- **Database:** MongoDB Atlas (Mongoose models for users, profiles, preferences, sessions, interview sessions/answers and progress)
- **Auth:** register/login/logout with bcrypt password hashing, HTTP-only session cookies, CSRF protection and rate limiting; Google sign-in (OAuth, enabled once credentials are set on the API host) and email-code (OTP) sign-in through Resend are built on the `feature/google-email-otp-login` branch — see `docs/mern-migration/social-login-setup.md`
- **Email:** verification and password-reset flows with hashed, single-use, expiring tokens, sent through Resend from a verified sending domain (`mail.placementprepind.online`); the API reports honestly when email is not configured instead of pretending a message was sent
- **Monorepo layout:** `apps/web`, `apps/api`, `packages/shared`, `packages/content`
- **Tests:** API test suite runs against in-memory MongoDB; web and legacy Next.js regression tests run alongside

Staging uses its own database, domains and environment variables, fully isolated from production. Design and phase notes live in `docs/mern-migration/`.

## Author

**Pranjal Kumar** — BTech CSE, Bennett University (2027 batch). Solo project: product, design, code, content and deployment.

- GitHub: https://github.com/prxnjxl28
- LinkedIn: https://www.linkedin.com/in/pranjalkr28
