import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/database/mongoose";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { logger } from "@/lib/logger";

interface BouncePayload {
  type?: string;
  event?: string;
  email?: string;
  recipient?: string;
}

function verifySignature(
  rawBody: string,
  signature: string | null,
  secret: string,
): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function POST(request: NextRequest) {
  const secret = process.env.EMAIL_WEBHOOK_SECRET;
  const rawBody = await request.text();

  if (secret) {
    const signature = request.headers.get("x-webhook-signature");
    if (!verifySignature(rawBody, signature, secret)) {
      logger.warn("Email webhook signature verification failed", {
        route: "/api/email-webhook",
      });
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  } else {
    logger.warn("EMAIL_WEBHOOK_SECRET is not configured", {
      route: "/api/email-webhook",
    });
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 },
    );
  }

  let payload: BouncePayload;
  try {
    payload = JSON.parse(rawBody) as BouncePayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = (payload.type ?? payload.event ?? "").toLowerCase();
  const email = (payload.email ?? payload.recipient ?? "").trim().toLowerCase();

  if (!email) {
    return NextResponse.json({ error: "Missing email" }, { status: 400 });
  }

  const isHardBounceOrComplaint =
    eventType.includes("hard_bounce") ||
    eventType.includes("bounce") ||
    eventType.includes("complaint") ||
    eventType.includes("spam");

  if (!isHardBounceOrComplaint) {
    return NextResponse.json({ ok: true, action: "ignored" });
  }

  try {
    await connectToDatabase();
    const updated = await EmailPreferences.findOneAndUpdate(
      { email },
      { $set: { isSubscribed: false } },
      { new: true },
    );

    logger.warn("Unsubscribed email due to bounce/complaint webhook", {
      route: "/api/email-webhook",
      eventType,
      matched: Boolean(updated),
    });

    return NextResponse.json({ ok: true, action: "unsubscribed" });
  } catch (error) {
    logger.error("Failed to process email webhook", {
      route: "/api/email-webhook",
      error,
    });
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 },
    );
  }
}
