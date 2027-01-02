// Google OAuth plumbing. Email-OTP login lives in email-otp.ts and reuses
// the existing Resend mailer, so it needs no extra credentials.
//
// Honesty contract (same as mailer.ts / AI scoring): Google is only
// "configured" when GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET +
// GOOGLE_REDIRECT_URI are all present. Routes check that first and return
// 503 not_configured instead of faking a login. Apple / phone login are
// deliberately deferred (paid developer account / per-SMS cost).
//
// No SDKs: the Google ID token is an RS256 JWT verified against Google's
// JWKS with node:crypto, which keeps dependencies at zero and makes every
// step unit-testable with a mocked fetch.
import { createPublicKey, createVerify, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "./env.js";

export type FetchFn = typeof fetch;
export type GoogleConfig = {
  GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string; GOOGLE_REDIRECT_URI: string;
};
export const googleConfig: GoogleConfig = env as unknown as GoogleConfig;

export const googleConfigured = (c: GoogleConfig = googleConfig) =>
  [c.GOOGLE_CLIENT_ID, c.GOOGLE_CLIENT_SECRET, c.GOOGLE_REDIRECT_URI]
    .every(v => typeof v === "string" && v.trim().length > 0);

export function providerStatus(emailOtpConfigured: boolean, c: GoogleConfig = googleConfig) {
  return {
    email: true,
    google: { configured: googleConfigured(c) },
    emailOtp: { configured: emailOtpConfigured },
  };
}

// --- OAuth state / nonce (CSRF defence for the callback) ------------------
export const OAUTH_STATE_COOKIE = "pp_oauth_state";
export const newOAuthState = () => `${randomBytes(24).toString("base64url")}.${randomBytes(24).toString("base64url")}`;
export function oauthStateParts(cookieValue: string | undefined): { state: string; nonce: string } | null {
  const [state, nonce] = String(cookieValue ?? "").split(".");
  return state && nonce ? { state, nonce } : null;
}
export function stateMatches(expected: string, given: unknown): boolean {
  const a = Buffer.from(expected); const b = Buffer.from(String(given ?? ""));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function buildGoogleAuthUrl(c: GoogleConfig, state: string, nonce: string): string {
  const q = new URLSearchParams({
    client_id: c.GOOGLE_CLIENT_ID, redirect_uri: c.GOOGLE_REDIRECT_URI,
    response_type: "code", scope: "openid email profile",
    state, nonce, access_type: "online", prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

// --- RS256 ID-token verification ------------------------------------------
const b64urlJson = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
type Jwk = { kid?: string; kty?: string; n?: string; e?: string };
const jwksCache = new Map<string, { keys: Jwk[]; fetchedAt: number }>();

async function fetchJwks(url: string, fetchFn: FetchFn): Promise<Jwk[]> {
  const hit = jwksCache.get(url);
  if (hit && Date.now() - hit.fetchedAt < 60 * 60 * 1000) return hit.keys;
  const r = await fetchFn(url, { signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error("jwks_fetch_failed");
  const data: any = await r.json();
  const keys: Jwk[] = Array.isArray(data?.keys) ? data.keys : [];
  if (!keys.length) throw new Error("jwks_empty");
  jwksCache.set(url, { keys, fetchedAt: Date.now() });
  return keys;
}
export function clearJwksCache() { jwksCache.clear(); }

export type IdTokenClaims = {
  sub: string; email?: string; email_verified?: boolean | string;
  name?: string; iss: string; aud: string; exp: number; nonce?: string;
};

/** Verify an RS256 ID token: signature (JWKS), iss, aud, exp, nonce. */
export async function verifyIdToken(
  token: string,
  opts: { jwksUrl: string; audience: string; issuers: string[]; nonce?: string; fetchFn?: FetchFn; nowSeconds?: number },
): Promise<IdTokenClaims> {
  const parts = String(token ?? "").split(".");
  if (parts.length !== 3) throw new Error("id_token_malformed");
  const header = b64urlJson(parts[0]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("id_token_header");
  const keys = await fetchJwks(opts.jwksUrl, opts.fetchFn ?? fetch);
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) throw new Error("id_token_unknown_key");
  const publicKey = createPublicKey({ key: jwk as any, format: "jwk" });
  const ok = createVerify("RSA-SHA256").update(`${parts[0]}.${parts[1]}`).verify(publicKey, Buffer.from(parts[2], "base64url"));
  if (!ok) throw new Error("id_token_signature");
  const claims: IdTokenClaims = b64urlJson(parts[1]);
  const now = opts.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (!opts.issuers.includes(claims.iss)) throw new Error("id_token_issuer");
  if (claims.aud !== opts.audience) throw new Error("id_token_audience");
  if (!claims.sub || typeof claims.exp !== "number" || claims.exp <= now) throw new Error("id_token_expired");
  if (opts.nonce && claims.nonce !== opts.nonce) throw new Error("id_token_nonce");
  return claims;
}

// --- Code exchange -> verified profile ------------------------------------
export type GoogleProfile = { providerId: string; email: string | null; emailVerified: boolean; displayName: string | null };

export async function googleProfileFromCode(
  code: string, nonce: string, c: GoogleConfig = googleConfig, fetchFn: FetchFn = fetch,
): Promise<GoogleProfile> {
  const r = await fetchFn("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code, client_id: c.GOOGLE_CLIENT_ID, client_secret: c.GOOGLE_CLIENT_SECRET,
      redirect_uri: c.GOOGLE_REDIRECT_URI, grant_type: "authorization_code",
    }).toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error("token_exchange_failed");
  const data: any = await r.json();
  if (!data?.id_token) throw new Error("token_exchange_no_id_token");
  const claims = await verifyIdToken(data.id_token, {
    jwksUrl: "https://www.googleapis.com/oauth2/v3/certs",
    audience: c.GOOGLE_CLIENT_ID,
    issuers: ["accounts.google.com", "https://accounts.google.com"],
    nonce, fetchFn,
  });
  const email = claims.email?.trim().toLowerCase() || null;
  const emailVerified = claims.email_verified === true || claims.email_verified === "true";
  // Only a Google-verified email may link to an existing password account.
  return { providerId: claims.sub, email: emailVerified ? email : null, emailVerified, displayName: claims.name?.trim() || null };
}
