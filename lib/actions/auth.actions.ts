"use server";

import { getAuth } from "@/lib/better-auth/auth";
import { inngest } from "@/lib/inngest/client";
import { headers } from "next/headers";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { connectToDatabase } from "@/database/mongoose";
import { EmailOtpModel } from "@/database/models/emailOtp.model";

export const signUpWithEmail = async ({
  email,
  password,
  fullName,
  country,
  investmentGoals,
  riskTolerance,
  preferredIndustry,
}: SignUpFormData) => {
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const requestId = hdrs.get("x-request-id") ?? undefined;

  const limitResult = await rateLimit(`${ip}:${email.toLowerCase()}`, {
    limit: 5,
    windowMs: 15 * 60_000,
    prefix: "auth-signup",
  });
  if (!limitResult.allowed) {
    return {
      success: false,
      error: `Too many sign-up attempts. Please try again in ${limitResult.retryAfter} seconds.`,
    };
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    await connectToDatabase();
    const verifiedOtp = await EmailOtpModel.findOne({
      email: normalizedEmail,
      purpose: "signup",
      verified: true,
      expiresAt: { $gt: new Date() },
    });

    if (!verifiedOtp) {
      return {
        success: false,
        error: "Please verify your email address with the OTP code first.",
      };
    }

    const auth = await getAuth();
    const response = await auth?.api.signUpEmail({
      body: { email: normalizedEmail, password, name: fullName },
    });

    if (response) {
      await EmailOtpModel.deleteMany({ email: normalizedEmail, purpose: "signup" });
      await inngest.send({
        id: `user-created-${response.user.id}`,
        name: "app/user.created",
        data: {
          userId: response.user.id,
          email: normalizedEmail,
          name: fullName,
          country,
          investmentGoals,
          riskTolerance,
          preferredIndustry,
        },
      });
    }

    return { success: true, data: response };
  } catch (e: unknown) {
    logger.error("Sign up failed", { requestId, route: "signUpWithEmail", error: e });

    const err = e as { status?: number; statusCode?: number; body?: { message?: string }; message?: string };
    const status = err?.status || err?.statusCode;
    const message = err?.body?.message || err?.message || "";

    if (
      status === 422 ||
      message.toLowerCase().includes("already exists") ||
      message.toLowerCase().includes("email")
    ) {
      return {
        success: false,
        error:
          "An account with this email already exists. Please sign in instead.",
      };
    }

    return {
      success: false,
      error: message || "Sign up failed. Please try again.",
    };
  }
};

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const requestId = hdrs.get("x-request-id") ?? undefined;

  const limitResult = await rateLimit(`${ip}:${email.toLowerCase()}`, {
    limit: 10,
    windowMs: 15 * 60_000,
    prefix: "auth-signin",
  });
  if (!limitResult.allowed) {
    return {
      success: false,
      error: `Too many sign-in attempts. Please try again in ${limitResult.retryAfter} seconds.`,
    };
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    await connectToDatabase();
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (db) {
      const existing = await db.collection("user").findOne(
        { email: normalizedEmail },
        { projection: { deactivated: 1, blocked: 1 } },
      );
      if (existing?.deactivated) {
        return {
          success: false,
          error:
            "This account has been deactivated. Contact support if you want to reactivate it.",
        };
      }
      if (existing?.blocked) {
        return {
          success: false,
          error: "This account has been suspended by an administrator.",
        };
      }
    }

    const auth = await getAuth();
    const response = await auth?.api.signInEmail({
      body: { email: normalizedEmail, password },
    });

    if (!response || !response.user) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }

    return { success: true, data: response };
  } catch (e: unknown) {
    logger.error("Sign in failed", { requestId, route: "signInWithEmail", error: e });

    const err = e as { status?: number; statusCode?: number; body?: { message?: string }; message?: string };
    const message = err?.body?.message || err?.message || "";
    const status = err?.status || err?.statusCode;

    if (
      status === 401 ||
      message.toLowerCase().includes("invalid") ||
      message.toLowerCase().includes("credentials")
    ) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }

    return {
      success: false,
      error: message || "Sign in failed. Please try again.",
    };
  }
};

export const signOut = async () => {
  try {
    const auth = await getAuth();
    await auth?.api.signOut({ headers: await headers() });
  } catch (e) {
    logger.error("Sign out failed", { route: "signOut", error: e });
    return { success: false, error: "Sign out failed" };
  }
};

export const sendForgotPassword = async (email: string) => {
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const requestId = hdrs.get("x-request-id") ?? undefined;

  const limitResult = await rateLimit(`${ip}:${email.toLowerCase()}`, {
    limit: 5,
    windowMs: 15 * 60_000,
    prefix: "auth-forgot",
  });
  if (!limitResult.allowed) {
    return {
      success: false,
      error: `Too many requests. Please try again in ${limitResult.retryAfter} seconds.`,
    };
  }

  try {
    const auth = await getAuth();
    await auth?.api.requestPasswordReset({
      body: {
        email,
        redirectTo: `${process.env.BETTER_AUTH_URL}/reset-password`,
      },
    });
    return { success: true };
  } catch (error) {
    logger.error("Send forgot password failed", {
      requestId,
      route: "sendForgotPassword",
      error,
    });
    return { success: false, error: "Forgot password failed" };
  }
};

export const resetPassword = async (token: string, newPassword: string) => {
  try {
    const auth = await getAuth();
    await auth?.api.resetPassword({ body: { token, newPassword } });
    return { success: true };
  } catch (error) {
    logger.error("Reset password failed", { route: "resetPassword", error });
    return { success: false, error: "Reset password failed" };
  }
};
