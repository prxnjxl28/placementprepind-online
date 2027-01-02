import { User, UserPreferences, UserProfile, UserProgress } from "../models/index.js";
import type { GoogleProfile } from "./social-auth.js";

export async function ensureUserDocs(userId: string) {
  await Promise.all([
    UserProfile.updateOne({ userId }, { $setOnInsert: { userId } }, { upsert: true }),
    UserPreferences.updateOne({ userId }, { $setOnInsert: { userId } }, { upsert: true }),
    UserProgress.updateOne({ userId }, { $setOnInsert: { userId } }, { upsert: true }),
  ]);
}

/**
 * Resolve a verified Google profile to an account:
 * 1. same googleId -> that account;
 * 2. else a Google-verified email matching an existing account -> link
 *    googleId onto it (never link on an unverified email);
 * 3. else create a Google-only account (no password).
 */
export async function findOrCreateGoogleUser(profile: GoogleProfile) {
  let user: any = await User.findOne({ googleId: profile.providerId });
  if (!user && profile.email && profile.emailVerified) {
    user = await User.findOne({ email: profile.email });
    if (user) {
      user.googleId = profile.providerId;
      if (!user.emailVerifiedAt) user.emailVerifiedAt = new Date();
      await user.save();
    }
  }
  if (!user) {
    user = await User.create({
      googleId: profile.providerId,
      ...(profile.email ? { email: profile.email } : {}),
      ...(profile.email && profile.emailVerified ? { emailVerifiedAt: new Date() } : {}),
      displayName: profile.displayName
        || (profile.email ? profile.email.split("@")[0] : "PlacementPrep user"),
    });
  }
  await ensureUserDocs(String(user._id));
  return user;
}

/**
 * Resolve a verified email-OTP login to an account, creating one if new.
 * Entering the code proves inbox ownership, so the email counts as
 * verified either way.
 */
export async function findOrCreateEmailOtpUser(email: string, displayName?: string) {
  let user: any = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email, emailVerifiedAt: new Date(),
      displayName: displayName?.trim() || email.split("@")[0],
    });
  } else if (!user.emailVerifiedAt) {
    user.emailVerifiedAt = new Date();
    await user.save();
  }
  await ensureUserDocs(String(user._id));
  return user;
}
