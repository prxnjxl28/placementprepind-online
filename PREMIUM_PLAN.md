# PlacementPrep Premium SaaS — Audit & Plan (branch feature/premium-saas)

## Audit (31 Dec 2026, from main 065d2c6)
- Stack: Next.js 15.5 / React 19 / Tailwind 3.4 / lucide-react. No Framer Motion — CSS/RAF motion already strong (intro); adding FM = bundle + risk, NOT justified.
- Routes: /, mock-interview, companies(+slug), roles(+slug), tracks(+slug), aptitude, daily-quiz, dashboard, solve, guides, rubric, about/contact/privacy/terms/compare, api/score, api/transcribe. No auth/DB; progress = localStorage (attempts, company/role done, quiz streak).
- Design today: two worlds — dark emerald site chrome (canvas #0A1E15, brass #D8B36A) vs light "room" homepage/simulator (#084C38/#F7FAF8/#C6F36B). Inconsistent radius/shadow/weights across pages; homepage hero clean but static, no product visual; sections flat, no scroll reveal; dashboard cards plain, no trend chart; simulator functional but dense.
- Intro: already cinematic (spotlight, parallax, particles repel, magnetic button, circular reveal, skip, reduced-motion, mobile). Keep, minor polish only.
- SEO/a11y: metadata+OG+JSON-LD+sitemap present, skip-link, focus-visible, reduced-motion. Gaps: reveal animations must not hide content from no-JS/SEO; touch targets; contrast of muted text.
- Perf: static export friendly, fonts via next/font. Avoid new deps/images.

## Plan (priority)
1. Design tokens in globals.css: emerald/charcoal/off-white, radius/shadow/border scale, reveal + stagger utilities, card/button/input primitives, reduced-motion safe.
2. Reveal component (IntersectionObserver, content visible by default/no-JS safe).
3. Homepage: animated hero product visual (waveform + score rings, CSS), staggered hero, section reveals, premium mode cards, aptitude/quiz dedicated band.
4. Simulator: panel hierarchy, step labels, score presentation polish via CSS + minimal JSX class hooks. No API/logic change.
5. Dashboard: real-data trend sparkline (attempts), dimension-less honest stats, recommended next step from real gaps, empty states.
6. Discovery grids: consistent premium cards, filter pills, focus states.
7. Navbar/mobile polish, overflow guard.
8. Test: unit, typecheck, lint, build, route smoke (headless Chromium), mobile 390px, intro/skip, typed evaluation fallback, console errors. Screenshots before/after.
