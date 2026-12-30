"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/database/mongoose";
import { PortfolioModel } from "@/database/models/portfolio.model";
import { getSessionCached } from "@/lib/auth-cache";
import { getFinnhubApiKey } from "@/lib/env";
import { computePnL, type QuoteInput } from "@/lib/portfolio/pnl";
import { logger } from "@/lib/logger";

export interface SerializedHolding {
  _id: string;
  symbol: string;
  quantity: number;
  averageCost: number;
  sector: string;
  purchasedAt: string;
  currentPrice: number;
  previousClose?: number;
  positionValue: number;
  positionCost: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
}

async function fetchQuote(symbol: string): Promise<QuoteInput | null> {
  const token = getFinnhubApiKey();
  if (!token) return null;

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${token}`,
      { next: { revalidate: 30 } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { c?: number; pc?: number };
    if (typeof data.c !== "number" || data.c === 0) return null;
    return {
      currentPrice: data.c,
      previousClose: typeof data.pc === "number" ? data.pc : undefined,
    };
  } catch (error) {
    logger.warn("Portfolio quote fetch failed", { symbol, error });
    return null;
  }
}

export async function getPortfolioWithPnL() {
  const session = await getSessionCached();
  if (!session?.user) return null;

  await connectToDatabase();
  const docs = await PortfolioModel.find({ userId: session.user.id })
    .sort({ symbol: 1 })
    .lean();

  const quotes: Record<string, QuoteInput> = {};
  await Promise.all(
    docs.map(async (doc) => {
      const q = await fetchQuote(doc.symbol);
      if (q) quotes[doc.symbol.toUpperCase()] = q;
    }),
  );

  const summary = computePnL(
    docs.map((d) => ({
      symbol: d.symbol,
      quantity: d.quantity,
      averageCost: d.averageCost,
      sector: d.sector,
    })),
    quotes,
  );

  const holdings: SerializedHolding[] = docs.map((doc) => {
    const symbol = doc.symbol.toUpperCase();
    const quote = quotes[symbol];
    const currentPrice = quote?.currentPrice ?? doc.averageCost;
    const positionValue = doc.quantity * currentPrice;
    const positionCost = doc.quantity * doc.averageCost;
    const unrealizedPnL = positionValue - positionCost;
    const unrealizedPnLPercent =
      positionCost > 0 ? (unrealizedPnL / positionCost) * 100 : 0;

    return {
      _id: String(doc._id),
      symbol,
      quantity: doc.quantity,
      averageCost: doc.averageCost,
      sector: doc.sector || "Unclassified",
      purchasedAt: doc.purchasedAt
        ? new Date(doc.purchasedAt).toISOString()
        : new Date().toISOString(),
      currentPrice,
      previousClose: quote?.previousClose,
      positionValue,
      positionCost,
      unrealizedPnL,
      unrealizedPnLPercent,
    };
  });

  return { holdings, summary };
}

export async function upsertHolding(input: {
  symbol: string;
  quantity: number;
  averageCost: number;
  sector?: string;
}) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in to manage your portfolio." };
  }

  const symbol = input.symbol?.trim().toUpperCase();
  if (!symbol || !/^[A-Z0-9.:-]{1,15}$/.test(symbol)) {
    return { success: false, error: "Please enter a valid stock symbol." };
  }
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { success: false, error: "Quantity must be greater than 0." };
  }
  if (!Number.isFinite(input.averageCost) || input.averageCost <= 0) {
    return { success: false, error: "Average cost must be greater than 0." };
  }

  try {
    await connectToDatabase();
    await PortfolioModel.findOneAndUpdate(
      { userId: session.user.id, symbol },
      {
        $set: {
          quantity: input.quantity,
          averageCost: input.averageCost,
          sector: input.sector?.trim() || "Unclassified",
        },
        $setOnInsert: {
          purchasedAt: new Date(),
        },
      },
      { upsert: true, new: true },
    );

    revalidatePath("/portfolio");
    return { success: true };
  } catch (error) {
    logger.error("upsertHolding failed", { symbol, error });
    return { success: false, error: "Could not save holding." };
  }
}

export async function deleteHolding(holdingId: string) {
  const session = await getSessionCached();
  if (!session?.user) {
    return { success: false, error: "Please sign in first." };
  }

  try {
    await connectToDatabase();
    const res = await PortfolioModel.deleteOne({
      _id: holdingId,
      userId: session.user.id,
    });
    if (res.deletedCount === 0) {
      return { success: false, error: "Holding not found." };
    }
    revalidatePath("/portfolio");
    return { success: true };
  } catch (error) {
    logger.error("deleteHolding failed", { holdingId, error });
    return { success: false, error: "Could not remove holding." };
  }
}
