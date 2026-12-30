import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    BETTER_AUTH_SECRET: z
      .string()
      .min(16, "BETTER_AUTH_SECRET must be at least 16 characters"),
    BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL"),
    FINNHUB_API_KEY: z.string().optional(),
    NEXT_PUBLIC_FINNHUB_API_KEY: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    NODEMAILER_EMAIL: z.string().optional(),
    NODEMAILER_PASSWORD: z.string().optional(),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().optional(),
    INNGEST_EVENT_KEY: z.string().optional(),
    INNGEST_SIGNING_KEY: z.string().optional(),
    INNGEST_DEV: z.string().optional(),
    NEXT_PUBLIC_APP_URL: z.string().url().optional(),
    ADMIN_EMAILS: z.string().optional(),
    UPSTASH_REDIS_REST_URL: z.string().url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    EMAIL_WEBHOOK_SECRET: z.string().optional(),
    NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.FINNHUB_API_KEY && !data.NEXT_PUBLIC_FINNHUB_API_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["FINNHUB_API_KEY"],
        message: "Either FINNHUB_API_KEY or NEXT_PUBLIC_FINNHUB_API_KEY must be set",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(raw: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }
  return result.data;
}

const isBuildPhase =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.SKIP_ENV_VALIDATION === "true";

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  cachedEnv = parseEnv(process.env);
  return cachedEnv;
}

export const env: Env = (() => {
  if (isBuildPhase || process.env.NODE_ENV === "test") {
    const parsed = envSchema.safeParse(process.env);
    if (parsed.success) return parsed.data;
    return {
      NODE_ENV:
        (process.env.NODE_ENV as Env["NODE_ENV"]) ?? "development",
      MONGODB_URI: process.env.MONGODB_URI ?? "",
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "",
      BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
      FINNHUB_API_KEY: process.env.FINNHUB_API_KEY,
      NEXT_PUBLIC_FINNHUB_API_KEY: process.env.NEXT_PUBLIC_FINNHUB_API_KEY,
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      NODEMAILER_EMAIL: process.env.NODEMAILER_EMAIL,
      NODEMAILER_PASSWORD: process.env.NODEMAILER_PASSWORD,
      SMTP_HOST: process.env.SMTP_HOST,
      SMTP_PORT: process.env.SMTP_PORT,
      INNGEST_EVENT_KEY: process.env.INNGEST_EVENT_KEY,
      INNGEST_SIGNING_KEY: process.env.INNGEST_SIGNING_KEY,
      INNGEST_DEV: process.env.INNGEST_DEV,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      ADMIN_EMAILS: process.env.ADMIN_EMAILS,
      UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
      UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
      EMAIL_WEBHOOK_SECRET: process.env.EMAIL_WEBHOOK_SECRET,
      NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    };
  }
  return getEnv();
})();

export function getFinnhubApiKey(): string {
  return (
    process.env.FINNHUB_API_KEY ??
    process.env.NEXT_PUBLIC_FINNHUB_API_KEY ??
    ""
  );
}

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
