"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import mongoose from "mongoose";
import { getSessionCached } from "@/lib/auth-cache";
import { getAuth } from "@/lib/better-auth/auth";
import { connectToDatabase } from "@/database/mongoose";
import { Watchlist } from "@/database/models/watchlist.model";
import PriceAlertModel from "@/database/models/priceAlert.model";
import { NotificationModel } from "@/database/models/notification.model";
import {
  getOrCreateEmailPreferences,
  toggleEmailSubscription,
} from "@/lib/actions/emailPreferences.actions";
import { logger } from "@/lib/logger";

export async function getProfileSummary() {
  const session = await getSessionCached();
  if (!session?.user) return null;

  const conn = await connectToDatabase();
  const db = conn.connection.db;
  const userId = session.user.id;

  const userFilter = mongoose.Types.ObjectId.isValid(userId)
    ? { _id: new mongoose.Types.ObjectId(userId) }
    : { id: userId };

  const [dbUser, prefs, watchlistCount, activeAlerts, triggeredAlerts, notifications] =
    await Promise.all([
      db ? db.collection("user").findOne(userFilter) : Promise.resolve(null),
      getOrCreateEmailPreferences(userId, session.user.email),
      Watchlist.countDocuments({ userId }),
      PriceAlertModel.countDocuments({ userId, isTriggered: false }),
      PriceAlertModel.countDocuments({ userId, isTriggered: true }),
      NotificationModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

  return {
    user: {
      id: userId,
      name: String(dbUser?.name ?? session.user.name ?? ""),
      email: String(dbUser?.email ?? session.user.email ?? ""),
      createdAt: dbUser?.createdAt
        ? new Date(dbUser.createdAt).toISOString()
        : null,
      blocked: Boolean(dbUser?.blocked),
      blockedReason: dbUser?.blockedReason ? String(dbUser.blockedReason) : null,
    },
    isSubscribed: prefs ? Boolean(prefs.isSubscribed) : true,
    stats: {
      watchlistCount,
      activeAlerts,
      triggeredAlerts,
      unreadNotifications: notifications.filter((n) => !n.read).length,
    },
    notifications: notifications.map((n) => ({
      _id: String(n._id),
      title: n.title,
      message: n.message,
      type: n.type,
      read: n.read,
      createdAt: n.createdAt ? new Date(n.createdAt).toISOString() : "",
    })),
  };
}

export async function updateProfileName(name: string) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in to update your profile." };
  }

  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    return {
      success: false,
      error: "Name must be between 2 and 80 characters.",
    };
  }

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { success: false, error: "Database unavailable." };

    const filter = mongoose.Types.ObjectId.isValid(session.user.id)
      ? { _id: new mongoose.Types.ObjectId(session.user.id) }
      : { id: session.user.id };

    await db
      .collection("user")
      .updateOne(filter, { $set: { name: trimmed, updatedAt: new Date() } });

    revalidatePath("/profile");
    revalidatePath("/");
    return { success: true, name: trimmed };
  } catch (error) {
    logger.error("updateProfileName failed", { error });
    return { success: false, error: "Could not update your name." };
  }
}

export async function changeUserPassword(
  currentPassword: string,
  newPassword: string,
) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in to change your password." };
  }

  if (!currentPassword || !newPassword) {
    return { success: false, error: "Both password fields are required." };
  }
  if (newPassword.length < 8) {
    return {
      success: false,
      error: "New password must be at least 8 characters.",
    };
  }

  try {
    const auth = await getAuth();
    await auth?.api.changePassword({
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });
    return { success: true };
  } catch (error: unknown) {
    logger.error("changeUserPassword failed", { error });
    const message =
      (error as { body?: { message?: string }; message?: string })?.body
        ?.message || "Current password is incorrect or could not be updated.";
    return { success: false, error: message };
  }
}

export async function updateMyEmailSubscription(isSubscribed: boolean) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in first." };
  }

  await getOrCreateEmailPreferences(session.user.id, session.user.email);
  const res = await toggleEmailSubscription(session.user.id, isSubscribed);
  revalidatePath("/profile");
  return res;
}

export async function markNotificationRead(notificationId: string) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in first." };
  }

  try {
    await connectToDatabase();
    await NotificationModel.updateOne(
      { _id: notificationId, userId: session.user.id },
      { $set: { read: true } },
    );
    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    logger.error("markNotificationRead failed", { error });
    return { success: false, error: "Failed to mark notification as read." };
  }
}

export async function deactivateMyAccount(reason?: string) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in first." };
  }

  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { success: false, error: "Database unavailable." };

    const userId = session.user.id;
    const filter = mongoose.Types.ObjectId.isValid(userId)
      ? { _id: new mongoose.Types.ObjectId(userId) }
      : { id: userId };

    // Soft-delete: deactivate the account while retaining all user data
    await db.collection("user").updateOne(filter, {
      $set: {
        deactivated: true,
        deactivatedAt: new Date(),
        deactivationReason: reason?.trim() || "Deactivated by user",
        updatedAt: new Date(),
      },
    });

    // Unsubscribe from future emails without removing preferences
    await toggleEmailSubscription(userId, false);

    // Revoke all active sessions
    await db.collection("session").deleteMany({
      $or: [{ userId }],
    });

    try {
      const auth = await getAuth();
      await auth?.api.signOut({ headers: await headers() });
    } catch {
      // Session already deleted from DB above
    }

    logger.info("User deactivated account (soft-delete)", { userId });
    return { success: true };
  } catch (error) {
    logger.error("deactivateMyAccount failed", { error });
    return { success: false, error: "Could not deactivate your account." };
  }
}
