'use server';

import { connectToDatabase } from '@/database/mongoose';
import { SentimentResult } from '@/database/models/sentimentResult.model';
import { inngest } from '@/lib/inngest/client';
import { SENTIMENT_CACHE_TTL_MS } from "@/lib/constants";
import { logger } from "@/lib/logger";

export const getSentimentForSymbol = async (symbol: string) => {
  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return null;
  }

  try {
    await connectToDatabase();
    const result = await SentimentResult.findOne({ symbol: normalizedSymbol })
      .sort({ analyzedAt: -1 })
      .lean();

    return result;
  } catch (err) {
    logger.error('getSentimentForSymbol error', { symbol: normalizedSymbol, error: err });
    return null;
  }
};


export const triggerSentimentAnalysis = async (symbol: string, force = false) => {
  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return { success: false, error: 'Invalid symbol.' };
  }

  try {
    if (!force) {
      const existing = await getSentimentForSymbol(normalizedSymbol);
      if (
        existing?.analyzedAt &&
        Date.now() - new Date(existing.analyzedAt).getTime() < SENTIMENT_CACHE_TTL_MS
      ) {
        return { success: true, cached: true };
      }
    }

    const bucket = Math.floor(Date.now() / (5 * 60_000));
    await inngest.send({
      id: `sentiment-${normalizedSymbol}-${force ? "force" : "auto"}-${bucket}`,
      name: "app/sentiment.analyze",
      data: { symbol: normalizedSymbol, force },
    });

    return { success: true };
  } catch (err) {
    logger.error('triggerSentimentAnalysis error', { symbol: normalizedSymbol, error: err });
    return { success: false, error: 'Failed to trigger sentiment analysis.' };
  }
};

export const saveSentimentResult = async (
  symbol: string,
  score: number,
  label: "Bullish" | "Bearish" | "Neutral",
  summary: string,
  keyFactors: string[]
) => {
  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return { success: false, error: 'Invalid symbol.' };
  }

  try {
    await connectToDatabase();

    const result = await SentimentResult.findOneAndUpdate(
      { symbol: normalizedSymbol },
      {
        symbol: normalizedSymbol,
        score,
        label,
        summary,
        keyFactors,
        analyzedAt: new Date(),
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return { success: true, result };
  } catch (err) {
    logger.error('saveSentimentResult error', { symbol: normalizedSymbol, error: err });
    return { success: false, error: 'Failed to save sentiment result.' };
  }
};