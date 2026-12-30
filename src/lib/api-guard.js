// Shared guards for the public AI API routes. Plain JS so node --test can
// exercise it directly; imported by the TypeScript route handlers.

export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients: rate limit still applies
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (host && originUrl.host === host) return true;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (site && originUrl.origin === new URL(site).origin) return true;
    // Vercel preview deployments of this project.
    return /\.vercel\.app$/.test(originUrl.hostname) && !!host && host.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

export function createRateLimiter({ envName, fallback, cap }) {
  const buckets = new Map();
  const limit = () => {
    const parsed = Number(process.env[envName]);
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(cap, Math.floor(parsed)) : fallback;
  };
  return function check(request) {
    const now = Date.now();
    const key =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + 60_000 });
      return { ok: true, retryAfter: 0 };
    }
    if (existing.count >= limit()) {
      return { ok: false, retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
    }
    existing.count += 1;
    if (buckets.size > 5_000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    return { ok: true, retryAfter: 0 };
  };
}

export function validScore(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10;
}

function cleanText(value, min, max) {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/g, " ");
  return text.length >= min && text.length <= max ? text : null;
}

/** Strict {question, answer} payload: no extra keys, bounded lengths. */
export function parseScorePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  if (keys.length !== 2 || !keys.includes("question") || !keys.includes("answer")) return null;
  const question = cleanText(body.question, 8, 1_000);
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!question || answer.length < 8 || answer.length > 6_000) return null;
  return { question, answer };
}

/** Strict AI score object: exact keys, scores 0-10, bounded text. */
export function parseAiScore(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const keys = Object.keys(parsed).sort();
  const expected = ["accuracy", "clarity", "depth", "feedback", "followUp"];
  if (keys.length !== expected.length || keys.some((k, i) => k !== expected[i])) return null;
  if (!validScore(parsed.accuracy) || !validScore(parsed.depth) || !validScore(parsed.clarity)) return null;
  const feedback = cleanText(parsed.feedback, 20, 1_000);
  const followUp = cleanText(parsed.followUp, 10, 300);
  if (!feedback || !followUp) return null;
  const round = (v) => Math.round(v * 10) / 10;
  return {
    accuracy: round(parsed.accuracy),
    depth: round(parsed.depth),
    clarity: round(parsed.clarity),
    feedback,
    followUp: followUp.endsWith("?") ? followUp : `${followUp}?`,
  };
}
