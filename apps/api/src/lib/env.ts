import { z } from "zod";
import { assertEnvironmentIsolation } from "./env-guard.js";
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development","staging","production","test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().optional().default(""),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  LLM_API_KEY: z.string().optional().default(""),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  COOKIE_SECURE: z.enum(["true","false"]).optional(),
  EMAIL_PROVIDER: z.enum(["", "resend"]).default(""),
  EMAIL_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default(""),
  WEB_APP_URL: z.string().url().default("http://localhost:5173"),
  COOKIE_DOMAIN: z.string().optional().default(""),
  COOKIE_SAMESITE: z.enum(["lax","strict","none"]).default("lax"),
  // Google login. All three required together; otherwise Google sign-in
  // honestly reports not_configured (503). Email OTP reuses the Resend
  // mailer above, so it needs no extra credentials.
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  GOOGLE_REDIRECT_URI: z.string().optional().default(""),
});
export const env = EnvSchema.parse(process.env);
assertEnvironmentIsolation(env.NODE_ENV, env.MONGODB_URI);
export const corsOrigins = env.CORS_ORIGINS.split(",").map(s=>s.trim()).filter(Boolean);
export const cookieSecure = env.COOKIE_SECURE ? env.COOKIE_SECURE==="true" : env.NODE_ENV==="production" || env.NODE_ENV==="staging";
