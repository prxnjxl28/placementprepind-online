
import { z } from "zod";
export const ApiErrorSchema = z.object({ error: z.object({ code: z.string(), message: z.string(), requestId: z.string().optional() }) });
export type ApiError = z.infer<typeof ApiErrorSchema>;
export const HealthSchema = z.object({ status: z.literal("ok"), service: z.string(), version: z.string(), database: z.enum(["connected","fallback","disconnected"]), environment: z.string(), email: z.enum(["configured","not_configured"]).optional() });
export type Health = z.infer<typeof HealthSchema>;
export const ContentStatsSchema = z.object({ totalQuestions: z.number().int().nonnegative(), distinctQuestions: z.number().int().nonnegative(), companies: z.number().int().nonnegative(), roles: z.number().int().nonnegative(), source: z.enum(["database","seed-manifest"]), reachableQuestions: z.number().int().nonnegative().optional(), manifestQuestions: z.number().int().nonnegative().optional() });
export type ContentStats = z.infer<typeof ContentStatsSchema>;
export const QuestionQuerySchema = z.object({ kind: z.enum(["company","role","track","aptitude","mcq"]).optional(), company: z.string().max(80).optional(), topic: z.string().max(80).optional(), level: z.enum(["Easy","Medium","Hard"]).optional(), q: z.string().max(120).optional(), limit: z.coerce.number().int().min(1).max(100).default(20), offset: z.coerce.number().int().min(0).default(0) });
export const AnswerSubmitSchema = z.object({ selectedIndex: z.number().int().min(0).max(10) });
export type QuestionQuery = z.infer<typeof QuestionQuerySchema>;
export const ScoreRequestSchema = z.object({ question: z.string().min(1).max(2000), answer: z.string().min(1).max(6000) });
export type ScoreRequest = z.infer<typeof ScoreRequestSchema>;
export type ScoringMode = "ai" | "keyword-fallback";

// Phase 3 — auth + persistent user data contracts
export const RegisterSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(10).max(128), displayName: z.string().trim().min(1).max(80) });
export type RegisterInput = z.infer<typeof RegisterSchema>;
export const LoginSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(1).max(128) });
export type LoginInput = z.infer<typeof LoginSchema>;
export const PublicUserSchema = z.object({ id: z.string(), email: z.string().nullable().default(null), displayName: z.string(), role: z.enum(["user","admin"]), emailVerified: z.boolean().default(false), createdAt: z.string().optional() });
export type PublicUser = z.infer<typeof PublicUserSchema>;
export const ProfileUpdateSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(), headline: z.string().trim().max(160).optional(),
  college: z.string().trim().max(160).optional(), graduationYear: z.number().int().min(2020).max(2035).optional(),
  targetRole: z.string().trim().max(120).optional(), skills: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  preferences: z.object({ theme: z.enum(["light","dark","system"]).optional(), emailNotifications: z.boolean().optional(), dailyGoalMinutes: z.number().int().min(5).max(480).optional(), defaultDifficulty: z.enum(["easy","medium","hard"]).optional() }).optional(),
}).refine(v=>Object.keys(v).length>0,{message:"Nothing to update."});
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;
export const InterviewCreateSchema = z.object({
  clientSubmissionId: z.string().uuid(), trackSlug: z.string().trim().max(80).optional(), companySlug: z.string().trim().max(80).optional(), roleSlug: z.string().trim().max(80).optional(),
  roleLabel: z.string().trim().max(80).optional(),
  startedAt: z.string().datetime().optional(), completedAt: z.string().datetime().optional(),
  difficulty: z.enum(["easy","medium","hard"]).default("medium"), scoringMode: z.enum(["ai","keyword-fallback"]), overallScore: z.number().min(0).max(10).optional(),
  answers: z.array(z.object({ questionId: z.string().trim().max(80).optional(), question: z.string().trim().min(1).max(2000), answer: z.string().max(6000).default(""), score: z.number().min(0).max(10).optional(), feedback: z.string().max(4000).optional() })).min(1).max(50),
});
export type InterviewCreate = z.infer<typeof InterviewCreateSchema>;
const deltaFields = { attemptedDelta: z.number().int().min(0).max(500), correctDelta: z.number().int().min(0).max(500) };
const correctWithinAttempted = (v: { attemptedDelta: number; correctDelta: number }) => v.correctDelta <= v.attemptedDelta;
const deltaMessage = { message: "Correct answers cannot exceed attempted answers." };
export const ProgressUpdateSchema = z.object({
  aptitude: z.object(deltaFields).refine(correctWithinAttempted, deltaMessage).optional(),
  quiz: z.object({ ...deltaFields, score: z.number().min(0).max(100).optional() }).refine(correctWithinAttempted, deltaMessage).optional(),
  activity: z.object({ dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), minutesDelta: z.number().int().min(0).max(1440), sessionsDelta: z.number().int().min(0).max(100).default(0) }).optional(),
}).refine(v=>v.aptitude||v.quiz||v.activity,{message:"Nothing to update."});
export type ProgressUpdate = z.infer<typeof ProgressUpdateSchema>;
export const PaginationSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(10) });
export type Pagination = z.infer<typeof PaginationSchema>;

export const EmailRequestSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
export type EmailRequest = z.infer<typeof EmailRequestSchema>;
export const TokenConfirmSchema = z.object({ token: z.string().trim().min(20).max(200) });
export type TokenConfirm = z.infer<typeof TokenConfirmSchema>;
export const PasswordResetConfirmSchema = z.object({ token: z.string().trim().min(20).max(200), password: z.string().min(10).max(128) });
export type PasswordResetConfirm = z.infer<typeof PasswordResetConfirmSchema>;

// Google + email-OTP login contracts
export const AuthProvidersSchema = z.object({
  email: z.boolean(),
  google: z.object({ configured: z.boolean() }),
  emailOtp: z.object({ configured: z.boolean() }),
});
export type AuthProviders = z.infer<typeof AuthProvidersSchema>;
export const EmailOtpRequestSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
export type EmailOtpRequest = z.infer<typeof EmailOtpRequestSchema>;
export const EmailOtpVerifySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code."),
  displayName: z.string().trim().min(1).max(80).optional(),
});
export type EmailOtpVerify = z.infer<typeof EmailOtpVerifySchema>;

// Phase 9.2 — question progress + bookmark sync, mock question sets
export const StableIdSchema = z.string().trim().regex(/^[A-Za-z0-9_-]{1,80}$/, "Invalid question id.");
export const QuestionProgressRecordSchema = z.object({
  stableId: StableIdSchema, correct: z.boolean(),
  selectedIndex: z.number().int().min(0).max(10).optional(),
});
export type QuestionProgressRecord = z.infer<typeof QuestionProgressRecordSchema>;
export const QuestionStateSyncSchema = z.object({
  progress: z.array(QuestionProgressRecordSchema).max(500).default([]),
  bookmarks: z.array(StableIdSchema).max(500).default([]),
});
export type QuestionStateSync = z.infer<typeof QuestionStateSyncSchema>;
export const BookmarkUpdateSchema = z.object({ bookmarked: z.boolean() });
export const MockQuestionsQuerySchema = z.object({
  role: z.enum(["software-engineer", "data-analyst", "hr-round"]).default("software-engineer"),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
});
export type MockQuestionsQuery = z.infer<typeof MockQuestionsQuerySchema>;
export const MockScoreSchema = z.object({
  answers: z.array(z.object({ questionId: StableIdSchema, answer: z.string().max(6000).default("") })).min(1).max(50),
});
