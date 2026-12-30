"use server";

import { connectToDatabase } from "@/database/mongoose";
import PriceAlertModel, {
  type AlertCondition,
  type PriceAlert,
} from "@/database/models/priceAlert.model";
import { getSessionCached } from "@/lib/auth-cache";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { logger } from "@/lib/logger";

async function getCurrentUser() {
  const session = await getSessionCached();
  return session?.user ?? null;
}

export const createAlert = async (
  symbol: string,
  company: string,
  targetPrice: number,
  condition: AlertCondition,
  thresholdValue?: number,
  lookbackPeriod?: string,
) => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return { success: false, error: "Please sign in to create alerts." };
  }

  const normalizedSymbol = symbol?.trim().toUpperCase();
  const normalizedCompany =
    company?.trim() || normalizedSymbol || "Unknown company";

  if (!normalizedSymbol) {
    return { success: false, error: "A stock symbol is required." };
  }

  const needsTargetPrice = condition === "above" || condition === "below";
  if (needsTargetPrice && (!targetPrice || targetPrice <= 0)) {
    return { success: false, error: "Please enter a valid target price." };
  }

  try {
    await connectToDatabase();

    const alert = await PriceAlertModel.create({
      userId: user.id,
      symbol: normalizedSymbol,
      company: normalizedCompany,
      targetPrice: needsTargetPrice ? targetPrice : targetPrice || 0,
      condition,
      thresholdValue,
      lookbackPeriod,
      isTriggered: false,
    });

    return { success: true, alert };
  } catch (err) {
    logger.error("createAlert error", { route: "createAlert", error: err });
    return { success: false, error: "Could not create price alert." };
  }
};

export const deleteAlert = async (alertId: string) => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return { success: false, error: "Please sign in to delete alerts." };
  }

  try {
    await connectToDatabase();
    const result = await PriceAlertModel.deleteOne({
      _id: alertId,
      userId: user.id,
    });

    if (result.deletedCount === 0) {
      return {
        success: false,
        error: "Alert not found or you do not have permission to delete it.",
      };
    }

    return { success: true };
  } catch (err) {
    logger.error("deleteAlert error", { route: "deleteAlert", error: err });
    return { success: false, error: "Could not delete price alert." };
  }
};

export const getUserAlerts = async () => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return [];
  }

  try {
    await connectToDatabase();
    const alerts = await PriceAlertModel.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .lean();

    return alerts;
  } catch (err) {
    logger.error("getUserAlerts error", { route: "getUserAlerts", error: err });
    return [];
  }
};

export const markAlertTriggered = async (alertId: string) => {
  try {
    await connectToDatabase();
    const result = await PriceAlertModel.updateOne(
      { _id: alertId },
      { $set: { isTriggered: true } },
    );

    return result.modifiedCount > 0;
  } catch (err) {
    logger.error("markAlertTriggered error", { route: "markAlertTriggered", error: err });
    return false;
  }
};


export const getUntriggeredAlerts = async (): Promise<PriceAlert[]> => {
  try {
    await connectToDatabase();

    const alerts = await PriceAlertModel.find({
      isTriggered: false,
    })
      .lean<{
        _id: Types.ObjectId;
        userId: string;
        symbol: string;
        company: string;
        targetPrice: number;
        condition: "above" | "below";
        isTriggered: boolean;
        createdAt: Date;
      }[]>();

    return alerts.map((alert) => ({
      _id: alert._id.toString(),
      userId: alert.userId,
      symbol: alert.symbol,
      company: alert.company,
      targetPrice: alert.targetPrice,
      condition: alert.condition,
      isTriggered: alert.isTriggered,
      createdAt: alert.createdAt,
    }));
  } catch (err) {
    logger.error("getUntriggeredAlerts error", { route: "getUntriggeredAlerts", error: err });
    return [];
  }
};

export const updateAlert = async (
  alertId: string,
  targetPrice: number,
  condition: "above" | "below",
  status: "active" | "triggered"
) => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return { success: false, error: "Please sign in to update alerts." };
  }

  try {
    if (!alertId) {
      return { success: false, error: "Invalid alert ID." };
    }

    if (!targetPrice || targetPrice <= 0) {
      return { success: false, error: "Invalid target price." };
    }

    if (!["above", "below"].includes(condition)) {
      return { success: false, error: "Invalid condition." };
    }

    if (!["active", "triggered"].includes(status)) {
      return { success: false, error: "Invalid status." };
    }

    const isTriggered = status === "triggered" ? true : false;

    await connectToDatabase();

    const updatedAlert = await PriceAlertModel.findOneAndUpdate(
      { _id: alertId, userId: user.id },
      {
        targetPrice,
        condition,

        // Optional: when edited, make alert active again
        isTriggered,
        triggeredAt: null,
      },
      { new: true },
    );

    if (!updatedAlert) {
      return { success: false, error: "Alert not found." };
    }

    revalidatePath("/alerts");

    return { success: true, alert: JSON.parse(JSON.stringify(updatedAlert)) };
  } catch (error) {
    logger.error("updateAlert error", { route: "updateAlert", error });
    return { success: false, error: "Failed to update alert." };
  }
};
