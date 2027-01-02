// Email OTP login codes, sent through the existing Resend mailer (free on
// the current setup — no SMS provider, no per-message cost).
// 6-digit code, only its SHA-256 hash is stored (bound to the email
// address), 5-minute expiry, 5 attempts max, 60-second resend cooldown,
// single use. The sender is injected so tests can mock the mailer;
// production passes a mailer-backed sender from the route.
import { randomInt, timingSafeEqual } from "node:crypto";
import { EmailOtp } from "../models/index.js";
import { hashToken } from "./auth.js";
import type { MailResult } from "./mailer.js";

export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

export const hashOtp = (email: string, code: string) => hashToken(`${email}:${code}`);
export const generateOtp = () => String(randomInt(100000, 1000000));

export type OtpRequestResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "provider_error" | "cooldown" };

export async function requestEmailOtp(
  email: string,
  sender: (email: string, code: string) => Promise<MailResult>,
): Promise<OtpRequestResult> {
  const recent: any = await EmailOtp.findOne({ email, consumedAt: { $exists: false } }).sort({ createdAt: -1 });
  if (recent && Date.now() - new Date(recent.createdAt).getTime() < OTP_RESEND_COOLDOWN_MS
      && recent.expiresAt.getTime() > Date.now()) {
    return { ok: false, reason: "cooldown" };
  }
  const code = generateOtp();
  // A new code invalidates every earlier unconsumed code for this address.
  await EmailOtp.deleteMany({ email, consumedAt: { $exists: false } });
  const record: any = await EmailOtp.create({
    email, codeHash: hashOtp(email, code), expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });
  const result = await sender(email, code);
  if (!result.sent) {
    // Do not leave a live code behind for an email that never went out.
    await EmailOtp.deleteOne({ _id: record._id });
    return { ok: false, reason: result.reason ?? "provider_error" };
  }
  return { ok: true };
}

export type OtpVerifyResult = { ok: true } | { ok: false; reason: "invalid" | "expired" | "too_many_attempts" };

export async function verifyEmailOtp(email: string, code: string): Promise<OtpVerifyResult> {
  const record: any = await EmailOtp.findOne({ email, consumedAt: { $exists: false } })
    .sort({ createdAt: -1 }).select("+codeHash");
  if (!record) return { ok: false, reason: "invalid" };
  if (record.expiresAt.getTime() <= Date.now()) {
    await EmailOtp.deleteOne({ _id: record._id });
    return { ok: false, reason: "expired" };
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, reason: "too_many_attempts" };
  const expected = Buffer.from(record.codeHash);
  const given = Buffer.from(hashOtp(email, code));
  const match = expected.length === given.length && timingSafeEqual(expected, given);
  if (!match) {
    record.attempts += 1;
    await record.save();
    return { ok: false, reason: record.attempts >= OTP_MAX_ATTEMPTS ? "too_many_attempts" : "invalid" };
  }
  // Atomic single-use consume: a concurrent verify of the same code loses.
  const consumed = await EmailOtp.findOneAndUpdate(
    { _id: record._id, consumedAt: { $exists: false } },
    { $set: { consumedAt: new Date() } },
    { new: true },
  );
  return consumed ? { ok: true } : { ok: false, reason: "invalid" };
}
