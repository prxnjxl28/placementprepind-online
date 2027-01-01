import { randomBytes } from "node:crypto";
import { AuthToken } from "../models/index.js";
import { hashToken } from "./auth.js";
import { env } from "./env.js";
import { mailer, type MailResult } from "./mailer.js";

export type AuthTokenPurpose = "email_verification" | "password_reset";

const TTL_MS: Record<AuthTokenPurpose, number> = {
  email_verification: 24 * 60 * 60 * 1000,
  password_reset: 60 * 60 * 1000,
};
const PATHS: Record<AuthTokenPurpose, string> = {
  email_verification: "/verify-email/",
  password_reset: "/reset-password/",
};

/**
 * Issue a single-use token and email its link. Only the SHA-256 hash is
 * stored; the raw token exists only in the email. Issuing a new token
 * invalidates every earlier unused token for the same user and purpose.
 * If the mailer is not configured, no token is created.
 */
export async function issueEmailToken(
  user: { _id: unknown; email: string },
  purpose: AuthTokenPurpose,
): Promise<MailResult> {
  if (!mailer.configured) return { sent: false, reason: "not_configured" };
  await AuthToken.deleteMany({ userId: user._id, purpose, usedAt: { $exists: false } });
  const token = randomBytes(32).toString("base64url");
  await AuthToken.create({
    userId: user._id,
    purpose,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + TTL_MS[purpose]),
  });
  const link = `${env.WEB_APP_URL.replace(/\/$/, "")}${PATHS[purpose]}?token=${encodeURIComponent(token)}`;
  const isVerification = purpose === "email_verification";
  const result = await mailer.send({
    to: user.email,
    subject: isVerification
      ? "Verify your PlacementPrep India email"
      : "Reset your PlacementPrep India password",
    text: isVerification
      ? `Confirm this email address for your PlacementPrep India account:\n\n${link}\n\nThe link expires in 24 hours and can be used once. If you did not create this account, ignore this email.`
      : `Reset the password for your PlacementPrep India account:\n\n${link}\n\nThe link expires in 1 hour and can be used once. If you did not request this, ignore this email and your password stays unchanged.`,
  });
  if (!result.sent) {
    // Do not leave a live token behind for an email that never went out.
    await AuthToken.deleteOne({ tokenHash: hashToken(token) });
  }
  return result;
}

/**
 * Atomically consume a token: it must exist, match the purpose, be unused,
 * and be unexpired. The findOneAndUpdate makes reuse impossible even under
 * concurrent requests. Returns the token document or null.
 */
export async function consumeEmailToken(token: string, purpose: AuthTokenPurpose) {
  return AuthToken.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      purpose,
      usedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    },
    { $set: { usedAt: new Date() } },
    { new: true },
  );
}
