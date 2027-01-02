import { Router } from "express";
import mongoose from "mongoose";
import { BookmarkUpdateSchema, EmailRequestSchema, InterviewCreateSchema, LoginSchema, PaginationSchema, PasswordResetConfirmSchema, ProfileUpdateSchema, ProgressUpdateSchema, QuestionProgressRecordSchema, QuestionStateSyncSchema, RegisterSchema, StableIdSchema, TokenConfirmSchema } from "@placementprep/shared";
import { Bookmark, InterviewAnswer, InterviewSession, QuestionProgress, Session, User, UserPreferences, UserProfile, UserProgress } from "../models/index.js";
import { existingQuestionIds, questionExists } from "../lib/seed.js";
import { findMockQuestion, keywordScore } from "../lib/mock-questions.js";
import { HttpError, rateLimit, requireAuth, requireCsrf, requireDb, validateBody, validateQuery } from "../middleware/index.js";
import { DUMMY_HASH, clearSessionCookies, createSession, hashPassword, parseCookies, publicUser, SESSION_COOKIE, hashToken, verifyPassword } from "../lib/auth.js";
import { consumeEmailToken, issueEmailToken } from "../lib/email-tokens.js";
import { mailer } from "../lib/mailer.js";
import { ensureUserDocs } from "../lib/user-docs.js";

export const userRouter = Router();
const authLimit = rateLimit(20, 15 * 60 * 1000);
// Email-sending endpoints: tighter limit, they cost money and can spam inboxes.
const emailLimit = rateLimit(5, 15 * 60 * 1000);
const GENERIC_EMAIL_RESPONSE = { ok: true, message: "If an account exists for that email, a message is on its way." };
const wrap = (fn: any) => (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch(next);

async function profilePayload(user: any) {
  await ensureUserDocs(String(user._id));
  const [profile, preferences]: any[] = await Promise.all([
    UserProfile.findOne({ userId: user._id }).lean(),
    UserPreferences.findOne({ userId: user._id }).lean(),
  ]);
  return {
    user: publicUser(user),
    profile: { headline: profile?.headline ?? "", college: profile?.college ?? "", graduationYear: profile?.graduationYear ?? null, targetRole: profile?.targetRole ?? "", skills: profile?.skills ?? [] },
    preferences: { theme: preferences?.theme ?? "system", emailNotifications: preferences?.emailNotifications ?? true, dailyGoalMinutes: preferences?.dailyGoalMinutes ?? 30, defaultDifficulty: preferences?.defaultDifficulty ?? "medium" },
  };
}
const progressPayload = (p: any) => ({
  aptitude: { attempted: p?.aptitude?.attempted ?? 0, correct: p?.aptitude?.correct ?? 0 },
  quiz: { attempted: p?.quiz?.attempted ?? 0, correct: p?.quiz?.correct ?? 0, bestScore: p?.quiz?.bestScore ?? 0, lastScore: p?.quiz?.lastScore ?? null },
  dailyActivity: (p?.dailyActivity ?? []).map((d: any) => ({ dateKey: d.dateKey, minutes: d.minutes, sessions: d.sessions })),
});

// --- Auth ---
userRouter.post("/auth/register", requireDb, authLimit, validateBody(RegisterSchema), wrap(async (req: any, res: any) => {
  const { email, password, displayName } = req.body;
  const existing = await User.findOne({ email }).select("_id");
  // Generic message: do not confirm whether an account already exists.
  if (existing) throw new HttpError(409, "registration_failed", "Unable to register with these details. Try signing in instead.");
  const user: any = await User.create({ email, displayName, passwordHash: await hashPassword(password) });
  await ensureUserDocs(String(user._id));
  const mail = await issueEmailToken(user, "email_verification");
  await createSession(res, String(user._id));
  res.status(201).json({
    user: publicUser(user),
    emailVerification: mail.sent ? "sent" : mail.reason === "not_configured" ? "not_configured" : "failed",
  });
}));
userRouter.post("/auth/login", requireDb, authLimit, validateBody(LoginSchema), wrap(async (req: any, res: any) => {
  const { email, password } = req.body;
  const user: any = await User.findOne({ email }).select("+passwordHash");
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (user && !user.passwordHash) throw new HttpError(401, "invalid_credentials", "Email or password is incorrect.");
  if (!user || !ok) throw new HttpError(401, "invalid_credentials", "Email or password is incorrect.");
  await ensureUserDocs(String(user._id));
  await createSession(res, String(user._id));
  res.json({ user: publicUser(user) });
}));
userRouter.post("/auth/logout", requireDb, requireAuth, requireCsrf, wrap(async (req: any, res: any) => {
  await Session.deleteOne({ _id: req.session._id });
  clearSessionCookies(res);
  res.json({ ok: true });
}));
userRouter.get("/auth/me", requireDb, requireAuth, (req: any, res: any) => res.json({ user: publicUser(req.user) }));

// --- Email verification + password reset (Resend; honest when unconfigured) ---
// Request endpoints always answer generically so they cannot be used to
// enumerate accounts. When no mail provider is configured they say so
// (503) for every address alike, which also leaks nothing.
function requireMailer() {
  if (!mailer.configured) throw new HttpError(503, "email_not_configured", "Email is not configured on this server yet. Please try again later.");
}
userRouter.post("/auth/verify-email/request", requireDb, emailLimit, validateBody(EmailRequestSchema), wrap(async (req: any, res: any) => {
  requireMailer();
  const user: any = await User.findOne({ email: req.body.email });
  // Internal log only (response stays generic): distinguishes no-account /
  // already-verified (no send attempted, by design) from a provider failure.
  if (user && !user.emailVerifiedAt) {
    const mail = await issueEmailToken(user, "email_verification");
    console.log(`[email] verify-email request account=found sent=${mail.sent}${mail.providerStatus ? ` providerStatus=${mail.providerStatus}` : ""}`);
  } else {
    console.log(`[email] verify-email request account=${user ? "already_verified" : "not_found"} sent=false`);
  }
  res.status(202).json(GENERIC_EMAIL_RESPONSE);
}));
userRouter.post("/auth/verify-email/confirm", requireDb, authLimit, validateBody(TokenConfirmSchema), wrap(async (req: any, res: any) => {
  const record: any = await consumeEmailToken(req.body.token, "email_verification");
  if (!record) throw new HttpError(400, "invalid_token", "This link is invalid, expired, or already used. Request a new one.");
  await User.updateOne({ _id: record.userId }, { $set: { emailVerifiedAt: new Date() } });
  res.json({ ok: true, emailVerified: true });
}));
userRouter.post("/auth/password-reset/request", requireDb, emailLimit, validateBody(EmailRequestSchema), wrap(async (req: any, res: any) => {
  requireMailer();
  const user: any = await User.findOne({ email: req.body.email });
  if (user) {
    const mail = await issueEmailToken(user, "password_reset");
    console.log(`[email] password-reset request account=found sent=${mail.sent}${mail.providerStatus ? ` providerStatus=${mail.providerStatus}` : ""}`);
  } else {
    console.log("[email] password-reset request account=not_found sent=false");
  }
  res.status(202).json(GENERIC_EMAIL_RESPONSE);
}));
userRouter.post("/auth/password-reset/confirm", requireDb, authLimit, validateBody(PasswordResetConfirmSchema), wrap(async (req: any, res: any) => {
  const record: any = await consumeEmailToken(req.body.token, "password_reset");
  if (!record) throw new HttpError(400, "invalid_token", "This link is invalid, expired, or already used. Request a new one.");
  await User.updateOne({ _id: record.userId }, { $set: { passwordHash: await hashPassword(req.body.password) } });
  // A reset must sign out every existing session for the account.
  await Session.deleteMany({ userId: record.userId });
  clearSessionCookies(res);
  res.json({ ok: true });
}));

// --- Profile + preferences ---
userRouter.get("/users/profile", requireDb, requireAuth, wrap(async (req: any, res: any) => res.json(await profilePayload(req.user))));
userRouter.put("/users/profile", requireDb, requireAuth, requireCsrf, validateBody(ProfileUpdateSchema), wrap(async (req: any, res: any) => {
  const { displayName, preferences, ...profileFields } = req.body;
  if (displayName) { req.user.displayName = displayName; await req.user.save(); }
  await ensureUserDocs(String(req.user._id));
  if (Object.keys(profileFields).length) await UserProfile.updateOne({ userId: req.user._id }, { $set: profileFields });
  if (preferences && Object.keys(preferences).length) await UserPreferences.updateOne({ userId: req.user._id }, { $set: preferences });
  res.json(await profilePayload(req.user));
}));

// --- Interviews (history, answers, scores; duplicate-safe) ---
userRouter.post("/interviews", requireDb, requireAuth, requireCsrf, validateBody(InterviewCreateSchema), wrap(async (req: any, res: any) => {
  let { answers, ...sessionFields } = req.body;
  // Phase 9.2: when answers carry mock questionIds, scores are recomputed
  // server-side from the keyword keys — client-supplied scores/feedback
  // are ignored, and the mode is always honestly keyword-fallback.
  if (answers.every((a: any) => a.questionId)) {
    const scored = answers.map((a: any) => {
      const found = findMockQuestion(a.questionId);
      if (!found) throw new HttpError(400, "unknown_question", "Unknown mock question.");
      if (sessionFields.roleSlug && found.role !== sessionFields.roleSlug) throw new HttpError(400, "question_mismatch", "Question does not belong to the selected role.");
      if (found.difficulty !== sessionFields.difficulty) throw new HttpError(400, "question_mismatch", "Question does not belong to the selected difficulty.");
      const r = keywordScore(a.answer ?? "", found.keys);
      return { questionId: a.questionId, question: found.prompt, answer: a.answer ?? "", score: r.score, feedback: r.feedback };
    });
    answers = scored;
    sessionFields = { ...sessionFields, scoringMode: "keyword-fallback",
      overallScore: Math.round(scored.reduce((t: number, a: any) => t + a.score, 0) / scored.length * 10) / 10,
      completedAt: sessionFields.completedAt ? new Date(sessionFields.completedAt) : new Date(),
      startedAt: sessionFields.startedAt ? new Date(sessionFields.startedAt) : undefined };
  }
  const existing: any = await InterviewSession.findOne({ userId: req.user._id, clientSubmissionId: sessionFields.clientSubmissionId }).lean();
  if (existing) return res.json({ interview: existing, duplicate: true });
  let session: any;
  try {
    session = await InterviewSession.create({ ...sessionFields, userId: req.user._id });
  } catch (e: any) {
    if (e?.code === 11000) {
      const dup: any = await InterviewSession.findOne({ userId: req.user._id, clientSubmissionId: sessionFields.clientSubmissionId }).lean();
      return res.json({ interview: dup, duplicate: true });
    }
    throw e;
  }
  await InterviewAnswer.insertMany(answers.map((a: any) => ({ ...a, userId: req.user._id, sessionId: session._id })));
  res.status(201).json({ interview: session.toObject(), duplicate: false });
}));
userRouter.get("/interviews", requireDb, requireAuth, validateQuery(PaginationSchema), wrap(async (req: any, res: any) => {
  const { page, limit } = req.validatedQuery;
  const filter = { userId: req.user._id };
  const [items, total] = await Promise.all([
    InterviewSession.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    InterviewSession.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
}));
userRouter.get("/interviews/:id", requireDb, requireAuth, wrap(async (req: any, res: any) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, "not_found", "Interview not found.");
  const interview: any = await InterviewSession.findOne({ _id: req.params.id, userId: req.user._id }).lean();
  if (!interview) throw new HttpError(404, "not_found", "Interview not found.");
  const answers = await InterviewAnswer.find({ sessionId: interview._id, userId: req.user._id }).sort({ createdAt: 1 }).lean();
  res.json({ interview, answers });
}));

// --- Progress (aptitude, quiz, daily activity) ---
userRouter.get("/progress", requireDb, requireAuth, wrap(async (req: any, res: any) => {
  await ensureUserDocs(String(req.user._id));
  res.json({ progress: progressPayload(await UserProgress.findOne({ userId: req.user._id }).lean()) });
}));
userRouter.put("/progress", requireDb, requireAuth, requireCsrf, validateBody(ProgressUpdateSchema), wrap(async (req: any, res: any) => {
  await ensureUserDocs(String(req.user._id));
  const inc: Record<string, number> = {}; const set: Record<string, unknown> = {};
  if (req.body.aptitude) { inc["aptitude.attempted"] = req.body.aptitude.attemptedDelta; inc["aptitude.correct"] = req.body.aptitude.correctDelta; }
  if (req.body.quiz) {
    inc["quiz.attempted"] = req.body.quiz.attemptedDelta; inc["quiz.correct"] = req.body.quiz.correctDelta;
    if (req.body.quiz.score !== undefined) set["quiz.lastScore"] = req.body.quiz.score;
  }
  const update: any = {};
  if (Object.keys(inc).length) update.$inc = inc;
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(update).length) await UserProgress.updateOne({ userId: req.user._id }, update);
  if (req.body.quiz?.score !== undefined) await UserProgress.updateOne({ userId: req.user._id, "quiz.bestScore": { $lt: req.body.quiz.score } }, { $set: { "quiz.bestScore": req.body.quiz.score } });
  if (req.body.activity) {
    const { dateKey, minutesDelta, sessionsDelta } = req.body.activity;
    const hit = await UserProgress.updateOne({ userId: req.user._id, "dailyActivity.dateKey": dateKey }, { $inc: { "dailyActivity.$.minutes": minutesDelta, "dailyActivity.$.sessions": sessionsDelta } });
    if (!hit.matchedCount) await UserProgress.updateOne({ userId: req.user._id }, { $push: { dailyActivity: { dateKey, minutes: minutesDelta, sessions: sessionsDelta } } });
  }
  res.json({ progress: progressPayload(await UserProgress.findOne({ userId: req.user._id }).lean()) });
}));

// --- Phase 9.2: question progress + bookmark sync ---
// Ownership: every query is scoped to req.user._id; there is no way to
// read or write another user's state. stableIds must exist in the
// reachable bank (seed or published DB rows) — junk ids are rejected.
async function questionStatePayload(userId: any) {
  const [progress, bookmarks] = await Promise.all([
    QuestionProgress.find({ userId }).sort({ stableId: 1 }).lean(),
    Bookmark.find({ userId }).sort({ stableId: 1 }).lean(),
  ]);
  return {
    progress: progress.map((p: any) => ({ stableId: p.stableId, correct: p.correct, selectedIndex: p.selectedIndex ?? null, attempts: p.attempts, lastAnsweredAt: p.lastAnsweredAt })),
    bookmarks: bookmarks.map((b: any) => b.stableId),
    counts: { completed: progress.length, correct: progress.filter((p: any) => p.correct).length, bookmarked: bookmarks.length },
  };
}
userRouter.get("/users/question-state", requireDb, requireAuth, wrap(async (req: any, res: any) => {
  res.json(await questionStatePayload(req.user._id));
}));
userRouter.put("/users/question-state/progress/:stableId", requireDb, requireAuth, requireCsrf, validateBody(QuestionProgressRecordSchema.omit({ stableId: true })), wrap(async (req: any, res: any) => {
  const stableId = StableIdSchema.parse(req.params.stableId);
  if (!(await questionExists(stableId))) throw new HttpError(404, "question_not_found", "Question not found.");
  const now = new Date();
  await QuestionProgress.updateOne(
    { userId: req.user._id, stableId },
    { $set: { correct: req.body.correct, selectedIndex: req.body.selectedIndex, lastAnsweredAt: now },
      $inc: { attempts: 1 }, $setOnInsert: { firstAnsweredAt: now } },
    { upsert: true });
  res.json(await questionStatePayload(req.user._id));
}));
userRouter.put("/users/question-state/bookmarks/:stableId", requireDb, requireAuth, requireCsrf, validateBody(BookmarkUpdateSchema), wrap(async (req: any, res: any) => {
  const stableId = StableIdSchema.parse(req.params.stableId);
  if (req.body.bookmarked) {
    if (!(await questionExists(stableId))) throw new HttpError(404, "question_not_found", "Question not found.");
    await Bookmark.updateOne({ userId: req.user._id, stableId }, { $setOnInsert: { userId: req.user._id, stableId } }, { upsert: true });
  } else {
    await Bookmark.deleteOne({ userId: req.user._id, stableId });
  }
  res.json(await questionStatePayload(req.user._id));
}));
// Local-storage migration / cross-device merge. Union semantics only:
// server records are never deleted or overwritten by local data (empty
// local state cannot wipe the account), bookmarks union, progress
// unions with the server record winning on conflict. Idempotent —
// syncing the same payload twice changes nothing the second time.
userRouter.post("/users/question-state/sync", requireDb, requireAuth, requireCsrf, validateBody(QuestionStateSyncSchema), wrap(async (req: any, res: any) => {
  const progressIn: any[] = req.body.progress ?? [];
  const bookmarksIn: string[] = [...new Set<string>(req.body.bookmarks ?? [])];
  const known = await existingQuestionIds([...new Set([...progressIn.map(p => p.stableId), ...bookmarksIn])]);
  const [existingProgress, existingBookmarks] = await Promise.all([
    QuestionProgress.find({ userId: req.user._id }).select("stableId").lean(),
    Bookmark.find({ userId: req.user._id }).select("stableId").lean(),
  ]);
  const haveProgress = new Set(existingProgress.map((p: any) => p.stableId));
  const haveBookmarks = new Set(existingBookmarks.map((b: any) => b.stableId));
  const now = new Date();
  const newProgress = progressIn.filter(p => known.has(p.stableId) && !haveProgress.has(p.stableId));
  // Dedupe within the payload itself, first record wins.
  const seen = new Set<string>();
  const deduped = newProgress.filter(p => (seen.has(p.stableId) ? false : (seen.add(p.stableId), true)));
  if (deduped.length) await QuestionProgress.insertMany(
    deduped.map(p => ({ userId: req.user._id, stableId: p.stableId, correct: p.correct, selectedIndex: p.selectedIndex, attempts: 1, firstAnsweredAt: now, lastAnsweredAt: now })),
    { ordered: false }).catch((e: any) => { if (e?.code !== 11000 && !e?.writeErrors) throw e; });
  const newBookmarks = bookmarksIn.filter(id => known.has(id) && !haveBookmarks.has(id));
  if (newBookmarks.length) await Bookmark.insertMany(
    newBookmarks.map(stableId => ({ userId: req.user._id, stableId })), { ordered: false })
    .catch((e: any) => { if (e?.code !== 11000 && !e?.writeErrors) throw e; });
  const state = await questionStatePayload(req.user._id);
  res.json({ ...state, migrated: { progress: deduped.length, bookmarks: newBookmarks.length },
    ignored: { progress: progressIn.length - deduped.length, bookmarks: bookmarksIn.length - newBookmarks.length } });
}));

// --- Dashboard aggregate ---
userRouter.get("/dashboard", requireDb, requireAuth, wrap(async (req: any, res: any) => {
  await ensureUserDocs(String(req.user._id));
  const [profile, progress, recent, totals, questionState] = await Promise.all([
    profilePayload(req.user),
    UserProgress.findOne({ userId: req.user._id }).lean(),
    InterviewSession.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5).lean(),
    InterviewSession.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, count: { $sum: 1 }, averageScore: { $avg: "$overallScore" }, bestScore: { $max: "$overallScore" } } },
    ]),
    questionStatePayload(req.user._id),
  ]);
  const t = totals[0] ?? { count: 0, averageScore: null, bestScore: null };
  res.json({ ...profile, progress: progressPayload(progress), questionProgress: questionState.counts, interviews: { total: t.count, averageScore: t.averageScore, bestScore: t.bestScore, recent } });
}));
