import mongoose, { Schema } from "mongoose";
const oid = (ref: string) => ({ type: Schema.Types.ObjectId, ref, required: true, index: true });
const UserSchema = new Schema({
  // Password is optional: Google / email-OTP accounts may have none.
  // Email is sparse-unique so a Google account without a verified email
  // can still exist without colliding with other email-less accounts.
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, index: true, maxlength: 254 },
  passwordHash: { type: String, select: false },
  googleId: { type: String, unique: true, index: true, sparse: true },
  displayName: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, enum: ["user","admin"], default: "user" },
  emailVerifiedAt: Date,
}, { timestamps: true });
const UserProfileSchema = new Schema({
  userId: { ...oid("User"), unique: true },
  headline: { type: String, trim: true, maxlength: 160, default: "" },
  college: { type: String, trim: true, maxlength: 160, default: "" },
  graduationYear: { type: Number, min: 2020, max: 2035 },
  targetRole: { type: String, trim: true, maxlength: 120, default: "" },
  skills: { type: [String], default: [], validate: (v: string[]) => v.length <= 30 },
}, { timestamps: true });
const UserPreferencesSchema = new Schema({
  userId: { ...oid("User"), unique: true },
  theme: { type: String, enum: ["light","dark","system"], default: "system" },
  emailNotifications: { type: Boolean, default: true },
  dailyGoalMinutes: { type: Number, min: 5, max: 480, default: 30 },
  defaultDifficulty: { type: String, enum: ["easy","medium","hard"], default: "medium" },
}, { timestamps: true });
const SessionSchema = new Schema({
  userId: oid("User"),
  tokenHash: { type: String, required: true, unique: true, index: true, select: false },
  csrfTokenHash: { type: String, required: true, select: false },
  expiresAt: { type: Date, required: true },
  lastSeenAt: { type: Date, default: Date.now },
}, { timestamps: true });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const InterviewSessionSchema = new Schema({
  userId: oid("User"),
  clientSubmissionId: { type: String, required: true },
  trackSlug: String, companySlug: String, roleSlug: String, roleLabel: String,
  startedAt: Date,
  difficulty: { type: String, enum: ["easy","medium","hard"], default: "medium" },
  scoringMode: { type: String, enum: ["ai","keyword-fallback"], required: true },
  overallScore: { type: Number, min: 0, max: 10 },
  status: { type: String, enum: ["completed"], default: "completed" },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });
InterviewSessionSchema.index({ userId: 1, clientSubmissionId: 1 }, { unique: true });
InterviewSessionSchema.index({ userId: 1, createdAt: -1 });
const InterviewAnswerSchema = new Schema({
  userId: oid("User"), sessionId: oid("InterviewSession"),
  questionId: { type: String, maxlength: 80 },
  question: { type: String, required: true, maxlength: 2000 },
  answer: { type: String, default: "", maxlength: 6000 },
  score: { type: Number, min: 0, max: 10 }, feedback: { type: String, maxlength: 4000 },
}, { timestamps: true });
InterviewAnswerSchema.index({ sessionId: 1, createdAt: 1 });
const UserProgressSchema = new Schema({
  userId: { ...oid("User"), unique: true },
  aptitude: { attempted: { type: Number, default: 0, min: 0 }, correct: { type: Number, default: 0, min: 0 } },
  quiz: { attempted: { type: Number, default: 0, min: 0 }, correct: { type: Number, default: 0, min: 0 }, bestScore: { type: Number, default: 0, min: 0, max: 100 }, lastScore: { type: Number, min: 0, max: 100 } },
  dailyActivity: [{ dateKey: { type: String, required: true }, minutes: { type: Number, default: 0, min: 0 }, sessions: { type: Number, default: 0, min: 0 } }],
}, { timestamps: true });
const QuestionSchema = new Schema({ stableId:{type:String,required:true,unique:true,index:true}, kind:{type:String,enum:["company","role","track","aptitude","mcq"],required:true,index:true}, prompt:{type:String,required:true}, topic:String, level:String, hint:String, options:[String], answerIndex:Number, explain:String, source:String, basis:String, companySlug:{type:String,index:true}, roleSlug:String, trackSlug:String, section:String, contentHash:String, status:{type:String,default:"published"} }, { timestamps:true });
QuestionSchema.index({ kind:1, companySlug:1 }); QuestionSchema.index({ prompt:"text" });
const AttemptSchema = new Schema({ userId:{type:Schema.Types.ObjectId,ref:"User",index:true}, anonId:String, trackSlug:String, score:Number, scoringMode:{type:String,enum:["ai","keyword-fallback"]}, at:{type:Date,default:Date.now} }, { timestamps:true });
const DailyQuizResultSchema = new Schema({ userId:{type:Schema.Types.ObjectId,ref:"User",index:true}, dateKey:{type:String,required:true}, score:Number, answers:[Schema.Types.Mixed] }, { timestamps:true });
DailyQuizResultSchema.index({ userId: 1, dateKey: 1 });
const AuthTokenSchema = new Schema({
  userId: oid("User"),
  purpose: { type: String, enum: ["email_verification", "password_reset"], required: true, index: true },
  tokenHash: { type: String, required: true, unique: true, index: true, select: false },
  expiresAt: { type: Date, required: true },
  usedAt: Date,
}, { timestamps: true });
AuthTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
AuthTokenSchema.index({ userId: 1, purpose: 1, usedAt: 1 });
const EmailOtpSchema = new Schema({
  email: { type: String, required: true, index: true, lowercase: true, trim: true, maxlength: 254 },
  // SHA-256 of "<email>:<code>"; the raw 6-digit code is never stored.
  codeHash: { type: String, required: true, select: false },
  attempts: { type: Number, default: 0, min: 0 },
  expiresAt: { type: Date, required: true },
  consumedAt: Date,
}, { timestamps: true });
EmailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
EmailOtpSchema.index({ email: 1, consumedAt: 1, createdAt: -1 });
// Phase 9.2: per-question progress + bookmarks, one record per user+question
// (unique index prevents duplicates; ownership is always via userId).
const QuestionProgressSchema = new Schema({
  userId: oid("User"),
  stableId: { type: String, required: true, maxlength: 80 },
  correct: { type: Boolean, required: true },
  selectedIndex: { type: Number, min: 0, max: 10 },
  attempts: { type: Number, default: 1, min: 1 },
  firstAnsweredAt: { type: Date, default: Date.now },
  lastAnsweredAt: { type: Date, default: Date.now },
}, { timestamps: true });
QuestionProgressSchema.index({ userId: 1, stableId: 1 }, { unique: true });
const BookmarkSchema = new Schema({
  userId: oid("User"),
  stableId: { type: String, required: true, maxlength: 80 },
}, { timestamps: true });
BookmarkSchema.index({ userId: 1, stableId: 1 }, { unique: true });
BookmarkSchema.index({ userId: 1, createdAt: -1 });
const model = (name: string, schema: Schema) => mongoose.models[name] ?? mongoose.model(name, schema);
export const User = model("User", UserSchema);
export const UserProfile = model("UserProfile", UserProfileSchema);
export const UserPreferences = model("UserPreferences", UserPreferencesSchema);
export const Session = model("Session", SessionSchema);
export const InterviewSession = model("InterviewSession", InterviewSessionSchema);
export const InterviewAnswer = model("InterviewAnswer", InterviewAnswerSchema);
export const UserProgress = model("UserProgress", UserProgressSchema);
export const Question = model("Question", QuestionSchema);
export const Attempt = model("Attempt", AttemptSchema);
export const DailyQuizResult = model("DailyQuizResult", DailyQuizResultSchema);
export const AuthToken = model("AuthToken", AuthTokenSchema);
export const EmailOtp = model("EmailOtp", EmailOtpSchema);
export const QuestionProgress = model("QuestionProgress", QuestionProgressSchema);
export const Bookmark = model("Bookmark", BookmarkSchema);
