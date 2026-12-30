import { NextResponse } from "next/server";
import { createRateLimiter, isSameOrigin } from "@/lib/api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 2 minutes of phone audio (mp4/aac on iPhone, webm/opus elsewhere) is
// normally well under this; the cap only stops abuse.
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;
const MAX_HINT_CHARS = 500;
const checkRateLimit = createRateLimiter({ envName: "STT_RATE_LIMIT_PER_MINUTE", fallback: 10, cap: 30 });

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

const AUDIO_EXTENSIONS = /\.(mp4|m4a|mp3|mpeg|mpga|wav|webm|ogg|oga|flac)$/i;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Cross-origin transcription requests are not allowed.", 403);
  if (!(request.headers.get("content-type") || "").includes("multipart/form-data")) {
    return jsonError("Expected a multipart audio upload.", 415);
  }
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
  const head = new Uint8Array(await audio.slice(0, 12).arrayBuffer());
  const ascii = (a: number, b: number) => String.fromCharCode(...head.slice(a, b));
  const magicOk =
    ascii(0, 4) === "RIFF" || ascii(0, 4) === "OggS" || ascii(0, 4) === "fLaC" ||
    ascii(0, 3) === "ID3" || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0) ||
    ascii(4, 8) === "ftyp" || (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3);
  if (!magicOk) return jsonError("That file is not an audio recording.", 400);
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
