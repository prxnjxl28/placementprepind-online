import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 2 minutes of phone audio (mp4/aac on iPhone, webm/opus elsewhere) is
// normally well under this; the cap only stops abuse.
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;
const MAX_HINT_CHARS = 500;
const WINDOW_MS = 60_000;

type RateBucket = { count: number; resetAt: number };

// Best-effort per-instance limiter, same approach as /api/score.
const buckets = new Map<string, RateBucket>();

function rateLimitPerMinute(): number {
  const parsed = Number(process.env.STT_RATE_LIMIT_PER_MINUTE);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(30, Math.floor(parsed)) : 10;
}

function checkRateLimit(request: Request): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const key =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfter: 0 };
  }
  if (existing.count >= rateLimitPerMinute()) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  if (buckets.size > 5_000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }
  return { ok: true, retryAfter: 0 };
}

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store", ...headers } }
  );
}

const AUDIO_EXTENSIONS = /\.(mp4|m4a|mp3|mpeg|mpga|wav|webm|ogg|oga|flac)$/i;

export async function POST(request: Request) {
  const limit = checkRateLimit(request);
  if (!limit.ok) {
    return jsonError("Too many transcription requests. Please wait a minute and try again.", 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_AUDIO_BYTES + 65_536) {
    return jsonError("Recording is too large. Keep it under 2 minutes.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Invalid transcription request.", 400);
  }

  const audio = form.get("audio");
  if (!(audio instanceof File) || audio.size === 0) {
    return jsonError("No audio recording was received.", 400);
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return jsonError("Recording is too large. Keep it under 2 minutes.", 413);
  }
  const isAudio =
    audio.type.startsWith("audio/") || audio.type === "video/mp4" || AUDIO_EXTENSIONS.test(audio.name);
  if (!isAudio) {
    return jsonError("That file is not an audio recording.", 400);
  }

  // Technical terms from the question, used only as a spelling hint.
  const hintRaw = form.get("hint");
  const hint =
    typeof hintRaw === "string"
      ? hintRaw.replace(/[^\p{L}\p{N}\s.,+/#-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, MAX_HINT_CHARS)
      : "";

  // Server-only keys. The same OpenAI key used for scoring works here;
  // STT_* overrides exist for a separate provider/account.
  const apiKey = process.env.STT_API_KEY || process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return jsonError("Speech transcription is not configured.", 503);
  }
  const model = process.env.STT_MODEL || "gpt-transcribe";
  const baseUrl = (process.env.STT_BASE_URL || process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");

  // Audio is forwarded in memory only — never written to disk or logged.
  const providerForm = new FormData();
  providerForm.append("file", audio, audio.name || "answer.webm");
  providerForm.append("model", model);
  providerForm.append("language", "en");
  providerForm.append("response_format", "json");
  if (hint) {
    providerForm.append(
      "prompt",
      `A campus-placement mock interview answer in Indian English. Technical terms that may appear: ${hint}`
    );
  }

  let providerResponse: Response;
  try {
    providerResponse = await fetch(`${baseUrl}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: providerForm,
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return jsonError("Speech transcription is unavailable right now.", 502);
  }

  if (!providerResponse.ok) {
    console.error(`Transcription provider failed with status ${providerResponse.status}`);
    return jsonError("Speech transcription is unavailable right now.", 502);
  }

  let text: unknown;
  try {
    const data = (await providerResponse.json()) as { text?: unknown };
    text = data.text;
  } catch {
    return jsonError("Speech transcription returned an invalid response.", 502);
  }
  if (typeof text !== "string" || !text.trim()) {
    return jsonError("No speech could be heard in that recording. Please try again.", 422);
  }

  return NextResponse.json(
    { transcript: text.trim().slice(0, 6_000), transcriptionMode: "ai" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
