# PlacementPrep India (`placementprepind.online`)

**Public, search-discoverable portal for PlacementPrep, the B.Tech CSE Final Year Capstone Project at Bennett University (batch 2023–2027).**

- **Portal (this repo):** https://placementprepind.online
- **Voice mock + exam IDE:** https://www.placementprepind.online/mock-interview/

## About the capstone

**PlacementPrep: An Autonomous Voice-Based AI Mock Interview and Assessment Platform** conducts a spoken technical or behavioural interview, adapts follow-up questions to the candidate's answers and resume, scores each answer against a fixed 0–10 rubric (technical accuracy, depth and trade-offs, communication structure), and returns a diagnostic report with the transcript.

It targets three gaps in interview practice: inconsistent peer feedback, the cost of expert mock interviews, and coding platforms that never test explaining answers aloud. It is built for Indian campus-placement preparation, is free to use, and supports a typed-answer fallback for accessibility. It supports SDG 4 (Target 4.4), SDG 8 (Target 8.6) and SDG 10 (Target 10.2).

| Layer | PlacementPrep app (separate repo) |
|---|---|
| Frontend | React 19 + Vite (client-rendered SPA) |
| Backend | Node.js + Express 5, MongoDB (Mongoose) |
| AI and speech | Browser Web Speech API on this site; hosted LLM/TTS are planned capstone work |
| Resume parsing | pdf-parse, mammoth, Tesseract.js |

## What this repo is

This repo is the whole public product today: a Next.js 15 site (pages prerendered, plus a server route for AI scoring) with company/role question banks, a timed exam workspace (real Python/JavaScript run in-browser), voice/text mock practice with AI rubric scoring and a labelled keyword fallback, search and a local progress dashboard. No account is required.

### Features

- Unique per-page `<title>`, meta description, canonical URL (`https://placementprepind.online/...`), Open Graph and Twitter Card tags
- JSON-LD structured data: `EducationalOrganization`, `WebSite`, `SoftwareApplication`, `LearningResource`, `Article`, `ItemList`, `BreadcrumbList`, `FAQPage`
- Automatic `sitemap.xml` and `robots.txt`
- 9 SEO landing pages, one per PlacementPrep track: `/tracks/dsa/`, `/os/`, `/networks/`, `/dbms/`, `/web-dev/`, `/react/`, `/javascript/`, `/cybersecurity/`, `/hr/`
- 5 long-form Indian campus placement guides (`/guides/...`)
- Zero-install **browser mock interview simulator** (`/mock-interview/`) using the Web Speech API (`en-IN`), `SpeechSynthesis`, a typed-answer fallback (WCAG 2.1 AA target) and an instant 0–10 rubric preview
- Apache `.htaccess` (HTTPS redirect, non-www canonical, GZIP, cache headers) for cPanel hosting

### Tech stack

Next.js 15 (static export), TypeScript, Tailwind CSS (PostCSS).

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to ./out/
```

Copy `.env.example` to `.env.local` and optionally set:

- `NEXT_PUBLIC_GSC_VERIFICATION`: Google Search Console HTML-tag token
- `NEXT_PUBLIC_GA_ID`: Google Analytics 4 Measurement ID
- `LLM_API_KEY`: server-only key for AI scoring (set in Vercel; never `NEXT_PUBLIC_`)
- `LLM_MODEL` / `LLM_BASE_URL`: optional OpenAI-compatible provider settings
- `AI_SCORE_RATE_LIMIT_PER_MINUTE`: optional per-IP scoring limit (default 10)
- `STT_MODEL`: optional speech-to-text model (default `gpt-transcribe`, about $0.0045/minute of audio; `whisper-1` also works until its 26 Feb 2027 shutdown)
- `STT_API_KEY` / `STT_BASE_URL`: optional separate transcription provider; by default the same `LLM_API_KEY` / `LLM_BASE_URL` are reused, so no new key is needed if that key is an OpenAI key
- `STT_RATE_LIMIT_PER_MINUTE`: optional per-IP transcription limit (default 10)

Voice answers are recorded with MediaRecorder (works on iPhone, max 2 minutes) and sent to `/api/transcribe`, which forwards the audio in memory to the speech-to-text provider with the question's technical terms as a hint; audio is never stored. Without a key, `/api/transcribe` returns 503 and the simulator falls back to browser speech recognition (en-IN). Cost is about $0.0045 per minute of audio with the default `gpt-transcribe` model (a 2-minute answer ≈ $0.009), billed to the same OpenAI account as scoring.

Without `LLM_API_KEY`, `/api/score` returns 503 ("AI scoring is not configured.") and the simulator uses its labelled keyword fallback. On Vercel, set `LLM_API_KEY` (optionally `LLM_MODEL`, `LLM_BASE_URL`) for **Preview** deployments as well as Production — a Production-only variable does not reach preview URLs — then redeploy the preview.

## Deployment

**Option A: Vercel + GoDaddy DNS (recommended; free HTTPS and CDN)**

1. Import this repo in [Vercel](https://vercel.com/) with the Next.js preset and deploy.
2. In Project Settings → Domains, add `placementprepind.online` and `www.placementprepind.online`.
3. In GoDaddy DNS, set an A record (`@`) to `76.76.21.21` (or the IP Vercel shows) and a CNAME (`www`) to `cname.vercel-dns.com`.
4. Wait 5–30 minutes for DNS and SSL.

**Option B: GoDaddy cPanel hosting**

1. Run `npm run build`.
2. Zip the contents of `out/` (including `.htaccess`, `index.html`, `sitemap.xml`, `robots.txt` and all folders).
3. In cPanel File Manager, upload and extract into `public_html/`, and make sure SSL/HTTPS is enabled.

## Verification checklist

1. Add the Search Console and GA4 values in `.env.local`.
2. Submit `https://placementprepind.online/sitemap.xml` in Google Search Console.
3. Validate structured data with the [Rich Results Test](https://search.google.com/test/rich-results).
4. Audit Core Web Vitals and SEO score on [PageSpeed Insights](https://pagespeed.web.dev/).

## Team

| Member | Role |
|---|---|
| Arshit Anand | Project lead, full-stack developer |
| Pranjal Kumar | Requirements and research lead, presentation coordinator |

Capstone roadmap: Milestone 1 (Oct 2026, submitted), Milestone 2 (Dec 2026, in progress)

## MERN migration (in progress, not production)

The live site above remains the production experience. A MERN migration
(React + Vite, Express, MongoDB/Mongoose, `/api/v1`, SEO prerendering) is being built
incrementally on branches and is not deployed. Phase 3 adds authentication and
persistent user data; see `docs/mern-migration/04-phase3-auth-persistence.md` for the
architecture, API, MongoDB setup and local development instructions.
