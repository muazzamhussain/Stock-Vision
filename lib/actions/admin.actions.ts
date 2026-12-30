"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin, logAdminAction } from "@/lib/admin";
import { inngest } from "@/lib/inngest/client";
import { connectToDatabase } from "@/database/mongoose";
import { getClientIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { sendWelcomeEmail, transporter } from "@/lib/nodemailer";
import { getOrCreateEmailPreferences } from "@/lib/actions/emailPreferences.actions";
import { NotificationModel, type NotificationType } from "@/database/models/notification.model";
import mongoose from "mongoose";

export async function triggerSentiment(symbol: string) {
  const admin = await requireAdmin();
  const normalized = symbol?.trim().toUpperCase();

  if (!normalized || !/^[A-Z0-9.:-]{1,15}$/.test(normalized)) {
    return { success: false, error: "Please enter a valid stock symbol." };
  }

  try {
    await inngest.send({
      id: `admin-sentiment-${normalized}-${Date.now()}`,
      name: "app/sentiment.analyze",
      data: { symbol: normalized, force: true },
    });

    await logAdminAction({
      actorEmail: admin.email,
      action: "triggerSentiment",
      targetId: normalized,
      ip: getClientIp(await headers()),
    });

    revalidatePath("/admin/sentiment");
    return { success: true, message: `Queued sentiment analysis for ${normalized}.` };
  } catch (error) {
    logger.error("Admin triggerSentiment failed", { symbol: normalized, error });
    return { success: false, error: "Failed to queue sentiment analysis." };
  }
}

export async function forceRunPriceAlerts() {
  const admin = await requireAdmin();

  try {
    await inngest.send({
      id: `admin-check-alerts-${Date.now()}`,
      name: "app/alerts.check",
      data: { triggeredBy: admin.email },
    });

    await logAdminAction({
      actorEmail: admin.email,
      action: "forceRunPriceAlerts",
      ip: getClientIp(await headers()),
    });

    revalidatePath("/admin/alerts");
    return { success: true, message: "Price alert check event sent." };
  } catch (error) {
    logger.error("Admin forceRunPriceAlerts failed", { error });
    return { success: false, error: "Failed to trigger price alert check." };
  }
}

export async function resendEmail(userId: string, type: "welcome" | "news") {
  const admin = await requireAdmin();

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) {
      return { success: false, error: "Database unavailable." };
    }

    const filter = mongoose.Types.ObjectId.isValid(userId)
      ? { _id: new mongoose.Types.ObjectId(userId) }
      : { id: userId };
    const user = await db.collection("user").findOne(filter);

    if (!user?.email) {
      return { success: false, error: "User not found." };
    }

    if (type === "welcome") {
      const prefs = await getOrCreateEmailPreferences(
        String(user._id),
        String(user.email),
      );
      await sendWelcomeEmail({
        email: String(user.email),
        name: String(user.name || "Investor"),
        intro:
          "Thanks for being part of Stock Vision. Your dashboard, watchlists, and alerts are ready.",
        unsubscribeToken: prefs?.unsubscribeToken ?? "",
      });
    } else {
      await inngest.send({
        id: `admin-news-${userId}-${Date.now()}`,
        name: "app/send.daily.news",
        data: { triggeredBy: admin.email, targetUserId: userId },
      });
    }

    await logAdminAction({
      actorEmail: admin.email,
      action: `resendEmail:${type}`,
      targetId: userId,
      metadata: { email: user.email },
      ip: getClientIp(await headers()),
    });

    revalidatePath("/admin/emails");
    revalidatePath("/admin/users");
    return {
      success: true,
      message:
        type === "welcome"
          ? `Welcome email resent to ${user.email}.`
          : `Daily news job queued for ${user.email}.`,
    };
  } catch (error) {
    logger.error("Admin resendEmail failed", { userId, type, error });
    return { success: false, error: "Failed to resend email." };
  }
}

export async function toggleBlockUser(
  userId: string,
  blocked: boolean,
  reason?: string,
) {
  const admin = await requireAdmin();

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { success: false, error: "Database unavailable." };

    const filter = mongoose.Types.ObjectId.isValid(userId)
      ? { _id: new mongoose.Types.ObjectId(userId) }
      : { id: userId };

    const targetUser = await db.collection("user").findOne(filter);
    if (!targetUser) {
      return { success: false, error: "User not found." };
    }
    if (String(targetUser.email).toLowerCase() === admin.email.toLowerCase()) {
      return { success: false, error: "You cannot block your own admin account." };
    }

    await db.collection("user").updateOne(filter, {
      $set: {
        blocked,
        blockedReason: blocked ? reason?.trim() || "Blocked by administrator." : null,
        blockedAt: blocked ? new Date() : null,
      },
    });

    if (blocked) {
      await db.collection("session").deleteMany({
        $or: [{ userId }, { userId: String(targetUser._id) }],
      });
    }

    await logAdminAction({
      actorEmail: admin.email,
      action: blocked ? "blockUser" : "unblockUser",
      targetId: userId,
      metadata: { email: targetUser.email, reason },
      ip: getClientIp(await headers()),
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/usage");
    return {
      success: true,
      message: blocked
        ? `Blocked ${targetUser.email} and revoked active sessions.`
        : `Unblocked ${targetUser.email}.`,
    };
  } catch (error) {
    logger.error("Admin toggleBlockUser failed", { userId, blocked, error });
    return { success: false, error: "Failed to update user status." };
  }
}

export async function sendUserNotification(
  targetUserId: string,
  title: string,
  message: string,
  type: NotificationType = "info",
) {
  const admin = await requireAdmin();
  const cleanTitle = title.trim();
  const cleanMessage = message.trim();

  if (!cleanTitle || !cleanMessage) {
    return { success: false, error: "Title and message are required." };
  }

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;

    if (targetUserId === "ALL") {
      if (!db) return { success: false, error: "Database unavailable." };
      const users = await db
        .collection("user")
        .find({}, { projection: { _id: 1, id: 1 } })
        .toArray();

      if (users.length === 0) {
        return { success: false, error: "No users to notify." };
      }

      await NotificationModel.insertMany(
        users.map((u) => ({
          userId: String(u.id ?? u._id),
          title: cleanTitle,
          message: cleanMessage,
          type,
          read: false,
          sentBy: admin.email,
          createdAt: new Date(),
        })),
      );

      await logAdminAction({
        actorEmail: admin.email,
        action: "broadcastNotification",
        targetId: `ALL (${users.length})`,
        metadata: { title: cleanTitle, type },
        ip: getClientIp(await headers()),
      });

      revalidatePath("/admin/usage");
      return {
        success: true,
        message: `Broadcast notification sent to ${users.length} users.`,
      };
    }

    await NotificationModel.create({
      userId: targetUserId,
      title: cleanTitle,
      message: cleanMessage,
      type,
      read: false,
      sentBy: admin.email,
      createdAt: new Date(),
    });

    await logAdminAction({
      actorEmail: admin.email,
      action: "sendNotification",
      targetId: targetUserId,
      metadata: { title: cleanTitle, type },
      ip: getClientIp(await headers()),
    });

    revalidatePath("/admin/usage");
    return { success: true, message: "Notification sent." };
  } catch (error) {
    logger.error("Admin sendUserNotification failed", { targetUserId, error });
    return { success: false, error: "Failed to send notification." };
  }
}

export async function sendCustomEmail(
  recipientEmail: string,
  subject: string,
  bodyText: string,
) {
  const admin = await requireAdmin();
  const to = recipientEmail.trim();
  const cleanSubject = subject.trim();
  const cleanBody = bodyText.trim();

  if (!to || !cleanSubject || !cleanBody) {
    return { success: false, error: "Recipient, subject, and message are required." };
  }

  const escapedBody = cleanBody
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\n", "<br/>");

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#050505;color:#CCDADC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#141414;border:1px solid #30333A;border-top:3px solid #FDD458;border-radius:10px;padding:28px;">
    <h2 style="margin:0 0 16px;color:#FDD458;font-size:20px;">${cleanSubject.replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</h2>
    <p style="margin:0;font-size:15px;line-height:1.65;color:#CCDADC;">${escapedBody}</p>
    <hr style="border:0;border-top:1px solid #30333A;margin:24px 0 12px;" />
    <p style="margin:0;font-size:12px;color:#9095A1;">Sent by Stock Vision &copy; ${new Date().getFullYear()}</p>
  </div>
</body>
</html>`;

  try {
    await transporter.sendMail({
      from: `"Stock Vision" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
      to,
      subject: cleanSubject,
      text: cleanBody,
      html,
    });

    await logAdminAction({
      actorEmail: admin.email,
      action: "sendCustomEmail",
      targetId: to,
      metadata: { subject: cleanSubject },
      ip: getClientIp(await headers()),
    });

    return { success: true, message: `Email sent to ${to}.` };
  } catch (error) {
    logger.error("Admin sendCustomEmail failed", { to, error });
    return { success: false, error: "Failed to send email. Check SMTP config." };
  }
}
