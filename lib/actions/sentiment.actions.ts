'use server';

import { connectToDatabase } from '@/database/mongoose';
import { SentimentResult } from '@/database/models/sentimentResult.model';
import { inngest } from '@/lib/inngest/client';
import { SENTIMENT_CACHE_TTL_MS } from "@/lib/constants";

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
    console.error('getSentimentForSymbol error:', err);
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

    await inngest.send({
      name: "app/sentiment.analyze",
      data: { symbol: normalizedSymbol, force },
    });

    return { success: true };
  } catch (err) {
    console.error('triggerSentimentAnalysis error:', err);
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
    console.error('saveSentimentResult error:', err);
    return { success: false, error: 'Failed to save sentiment result.' };
  }
};