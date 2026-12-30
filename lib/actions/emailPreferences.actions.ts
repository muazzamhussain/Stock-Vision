"use server";

import { connectToDatabase } from "@/database/mongoose";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { logger } from "@/lib/logger";
import crypto from "crypto";

export const getOrCreateEmailPreferences = async (
  userId: string,
  email: string,
) => {
  try {
    await connectToDatabase();

    let prefs = await EmailPreferences.findOne({ userId });

    if (!prefs) {
      const token = crypto.randomUUID();
      prefs = await EmailPreferences.create({
        userId,
        email,
        isSubscribed: true,
        unsubscribeToken: token,
      });
    }

    return prefs;
  } catch (err) {
    logger.error("getOrCreateEmailPreferences error", { error: err });
    return null;
  }
};

export const getEmailPreferencesByUserId = async (userId: string) => {
  try {
    await connectToDatabase();
    const prefs = await EmailPreferences.findOne({ userId });
    return prefs;
  } catch (err) {
    logger.error("getEmailPreferencesByUserId error", { error: err });
    return null;
  }
};

export const unsubscribeByToken = async (token: string) => {
  try {
    await connectToDatabase();
    const result = await EmailPreferences.findOneAndUpdate(
      { unsubscribeToken: token },
      { $set: { isSubscribed: false } },
      { new: true },
    );

    return result ? { success: true, email: result.email } : { success: false };
  } catch (err) {
    logger.error("unsubscribeByToken error", { error: err });
    return { success: false };
  }
};

export const resubscribeByToken = async (token: string) => {
  try {
    await connectToDatabase();
    const result = await EmailPreferences.findOneAndUpdate(
      { unsubscribeToken: token },
      { $set: { isSubscribed: true } },
      { new: true },
    );

    return result ? { success: true, email: result.email } : { success: false };
  } catch (err) {
    logger.error("resubscribeByToken error", { error: err });
    return { success: false };
  }
};

export const getSubscribedUsers = async () => {
  try {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("Database connection failed");
    }

    // 1. Check subscription preferences
    const prefs = await EmailPreferences.find({}).lean();

    // 2. Get subscribed user IDs
    const subscribedPrefs = prefs.filter((p) => p.isSubscribed === true);

    const userIds = subscribedPrefs.map((p) => p.userId);

    if (!userIds.length) {
      logger.info("No subscribed users found in EmailPreferences");
      return [];
    }

    // 3. Check matching users
    const objectIds = userIds.map((id) => new mongoose.Types.ObjectId(id));

    const users = await db
      .collection("user")
      .find(
        {
          _id: { $in: objectIds },
        },
        {
          projection: {
            _id: 1,
            id: 1,
            email: 1,
            name: 1,
          },
        },
      )
      .toArray();

    // 4. Return matching users
    const userMap = new Map(users.map((user) => [user._id.toString(), user]));

    return subscribedPrefs
      .map((pref) => {
        const user = userMap.get(pref.userId);

        if (!user || !user.email || !user.name) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          unsubscribeToken: pref.unsubscribeToken,
        };
      })
      .filter((user) => user !== null);
  } catch (error) {
    logger.error("getSubscribedUsers error", { error });
    return [];
  }
};

export const toggleEmailSubscription = async (
  userId: string,
  isSubscribed: boolean,
) => {
  try {
    await connectToDatabase();
    const result = await EmailPreferences.findOneAndUpdate(
      { userId },
      { $set: { isSubscribed } },
      { new: true },
    );

    return result
      ? { success: true }
      : { success: false, error: "User not found" };
  } catch (err) {
    logger.error("toggleEmailSubscription error", { error: err });
    return { success: false, error: "Failed to update subscription" };
  }
};
