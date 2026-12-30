"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectToDatabase } from "@/database/mongoose";
import { EmailOtpModel, type OtpPurpose } from "@/database/models/emailOtp.model";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { getSessionCached } from "@/lib/auth-cache";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { sendOtpEmail } from "@/lib/nodemailer";
import { logger } from "@/lib/logger";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashOtp(email: string, purpose: OtpPurpose, code: string): string {
  const secret = process.env.BETTER_AUTH_SECRET || "stockvision-otp";
  return crypto
    .createHmac("sha256", secret)
    .update(`${purpose}:${email}:${code}`)
    .digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function sendEmailOtp(rawEmail: string, purpose: OtpPurpose) {
  const email = rawEmail?.trim().toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await rateLimit(`${ip}:${email}:${purpose}`, {
    limit: 5,
    windowMs: 10 * 60_000,
    prefix: "otp-send",
  });
  if (!limit.allowed) {
    return {
      success: false,
      error: `Too many OTP requests. Please wait ${limit.retryAfter} seconds.`,
    };
  }

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { success: false, error: "Database unavailable." };

    let userId: string | undefined;

    if (purpose === "change_email") {
      const session = await getSessionCached();
      if (!session?.user) {
        return { success: false, error: "Please sign in to change your email." };
      }
      if (session.user.email.toLowerCase() === email) {
        return {
          success: false,
          error: "New email must be different from your current email.",
        };
      }
      userId = session.user.id;
    }

    const existingUser = await db.collection("user").findOne({ email });
    if (existingUser) {
      return {
        success: false,
        error: "An account with this email already exists.",
      };
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtp(email, purpose, code);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await EmailOtpModel.deleteMany({ email, purpose });
    await EmailOtpModel.create({
      email,
      purpose,
      codeHash,
      userId,
      attempts: 0,
      verified: false,
      expiresAt,
      createdAt: new Date(),
    });

    await sendOtpEmail({ email, code, purpose });

    return {
      success: true,
      message: `A 6-digit verification code was sent to ${email}.`,
    };
  } catch (error) {
    logger.error("sendEmailOtp failed", { purpose, error });
    return {
      success: false,
      error: "Could not send verification code. Please check the email and try again.",
    };
  }
}

export async function verifyEmailOtp(
  rawEmail: string,
  rawCode: string,
  purpose: OtpPurpose,
) {
  const email = rawEmail?.trim().toLowerCase();
  const code = rawCode?.trim();

  if (!email || !EMAIL_REGEX.test(email)) {
    return { success: false, error: "Invalid email address." };
  }
  if (!code || !/^\d{6}$/.test(code)) {
    return { success: false, error: "Enter the 6-digit verification code." };
  }

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await rateLimit(`${ip}:${email}:${purpose}`, {
    limit: 10,
    windowMs: 10 * 60_000,
    prefix: "otp-verify",
  });
  if (!limit.allowed) {
    return {
      success: false,
      error: `Too many attempts. Please wait ${limit.retryAfter} seconds.`,
    };
  }

  try {
    await connectToDatabase();
    const record = await EmailOtpModel.findOne({ email, purpose }).sort({
      createdAt: -1,
    });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return {
        success: false,
        error: "Verification code expired or not found. Please request a new code.",
      };
    }

    if (record.attempts >= MAX_ATTEMPTS) {
      await EmailOtpModel.deleteOne({ _id: record._id });
      return {
        success: false,
        error: "Too many invalid attempts. Please request a new code.",
      };
    }

    const candidateHash = hashOtp(email, purpose, code);
    if (!safeEqualHex(record.codeHash, candidateHash)) {
      record.attempts += 1;
      await record.save();
      return {
        success: false,
        error: `Invalid code. ${MAX_ATTEMPTS - record.attempts} attempts remaining.`,
      };
    }

    record.verified = true;
    await record.save();

    return { success: true, message: "Email verified successfully." };
  } catch (error) {
    logger.error("verifyEmailOtp failed", { purpose, error });
    return { success: false, error: "Failed to verify code." };
  }
}

export async function changeEmailWithOtp(rawNewEmail: string, rawCode: string) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in to change your email." };
  }

  const newEmail = rawNewEmail?.trim().toLowerCase();
  const verification = await verifyEmailOtp(newEmail, rawCode, "change_email");
  if (!verification.success) {
    return verification;
  }

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { success: false, error: "Database unavailable." };

    const existing = await db.collection("user").findOne({ email: newEmail });
    if (existing) {
      return {
        success: false,
        error: "That email address is already registered.",
      };
    }

    const filter = mongoose.Types.ObjectId.isValid(session.user.id)
      ? { _id: new mongoose.Types.ObjectId(session.user.id) }
      : { id: session.user.id };

    await db.collection("user").updateOne(filter, {
      $set: { email: newEmail, emailVerified: true, updatedAt: new Date() },
    });

    await EmailPreferences.findOneAndUpdate(
      { userId: session.user.id },
      { $set: { email: newEmail } },
    );

    await EmailOtpModel.deleteMany({ email: newEmail, purpose: "change_email" });

    revalidatePath("/profile");
    revalidatePath("/");
    return {
      success: true,
      email: newEmail,
      message: "Email address updated successfully.",
    };
  } catch (error) {
    logger.error("changeEmailWithOtp failed", { error });
    return { success: false, error: "Could not update email address." };
  }
}
