'use server';

import { connectToDatabase } from '@/database/mongoose';
import { ChartConfig } from '@/database/models/chartConfig.model';
import { getSessionCached } from '@/lib/auth-cache';
import { logger } from '@/lib/logger';

async function getCurrentUser() {
  const session = await getSessionCached();
  return session?.user ?? null;
}

export const saveChartConfig = async (
  symbol: string,
  indicators: string[],
  notes: string,
  timeframe: string = '1D',
  activeIndicators?: string[]
) => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return { success: false, error: 'Please sign in to save chart configurations.' };
  }

  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return { success: false, error: 'A stock symbol is required.' };
  }

  try {
    await connectToDatabase();

    const result = await ChartConfig.findOneAndUpdate(
      { userId: user.id, symbol: normalizedSymbol },
      {
        indicators,
        activeIndicators: activeIndicators ?? indicators,
        timeframe,
        notes,
        updatedAt: new Date(),
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return { success: true, config: result };
  } catch (err) {
    logger.error('saveChartConfig error', { route: 'saveChartConfig', error: err });
    return { success: false, error: 'Could not save chart configuration.' };
  }
};

export const getChartConfig = async (symbol: string) => {
  const user = await getCurrentUser();
  if (!user?.email) {
    return null;
  }

  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return null;
  }

  try {
    await connectToDatabase();
    const config = await ChartConfig.findOne({
      userId: user.id,
      symbol: normalizedSymbol,
    }).lean();

    return config;
  } catch (err) {
    logger.error('getChartConfig error', { route: 'getChartConfig', error: err });
    return null;
  }
};
