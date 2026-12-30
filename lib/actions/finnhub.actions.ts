'use server';

import { getDateRange, validateArticle, formatArticle } from '@/lib/utils';
import { POPULAR_STOCK_SYMBOLS } from '@/lib/constants';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { logger } from '@/lib/logger';

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const NEXT_PUBLIC_FINNHUB_API_KEY = process.env.NEXT_PUBLIC_FINNHUB_API_KEY ?? '';

async function fetchJSON<T>(url: string, revalidateSeconds?: number): Promise<T> {
  const options: RequestInit & { next?: { revalidate?: number } } = revalidateSeconds
    ? { cache: 'force-cache', next: { revalidate: revalidateSeconds } }
    : { cache: 'no-store' };

  const res = await fetch(url, options);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fetch failed ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export { fetchJSON };

export async function getNews(symbols?: string[]): Promise<MarketNewsArticle[]> {
  try {
    const range = getDateRange(5);
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }
    const cleanSymbols = (symbols || [])
      .map((s) => s?.trim().toUpperCase())
      .filter((s): s is string => Boolean(s));

    const maxArticles = 6;

    // If we have symbols, try to fetch company news per symbol and round-robin select
    if (cleanSymbols.length > 0) {
      const perSymbolArticles: Record<string, RawNewsArticle[]> = {};

      await Promise.all(
        cleanSymbols.map(async (sym) => {
          try {
            const url = `${FINNHUB_BASE_URL}/company-news?symbol=${encodeURIComponent(sym)}&from=${range.from}&to=${range.to}&token=${token}`;
            const articles = await fetchJSON<RawNewsArticle[]>(url, 300);
            perSymbolArticles[sym] = (articles || []).filter(validateArticle);
          } catch (e) {
            logger.error('Error fetching company news', { symbol: sym, error: e });
            perSymbolArticles[sym] = [];
          }
        })
      );

      const collected: MarketNewsArticle[] = [];
      // Round-robin up to 6 picks
      for (let round = 0; round < maxArticles; round++) {
        for (let i = 0; i < cleanSymbols.length; i++) {
          const sym = cleanSymbols[i];
          const list = perSymbolArticles[sym] || [];
          if (list.length === 0) continue;
          const article = list.shift();
          if (!article || !validateArticle(article)) continue;
          collected.push(formatArticle(article, true, sym, round));
          if (collected.length >= maxArticles) break;
        }
        if (collected.length >= maxArticles) break;
      }

      if (collected.length > 0) {
        // Sort by datetime desc
        collected.sort((a, b) => (b.datetime || 0) - (a.datetime || 0));
        return collected.slice(0, maxArticles);
      }
      // If none collected, fall through to general news
    }

    // General market news fallback or when no symbols provided
    const generalUrl = `${FINNHUB_BASE_URL}/news?category=general&token=${token}`;
    const general = await fetchJSON<RawNewsArticle[]>(generalUrl, 300);

    const seen = new Set<string>();
    const unique: RawNewsArticle[] = [];
    for (const art of general || []) {
      if (!validateArticle(art)) continue;
      const key = `${art.id}-${art.url}-${art.headline}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(art);
      if (unique.length >= 20) break; // cap early before final slicing
    }

    const formatted = unique.slice(0, maxArticles).map((a, idx) => formatArticle(a, false, undefined, idx));
    return formatted;
  } catch (err) {
    logger.error('getNews error', { error: err });
    throw new Error('Failed to fetch news');
  }
}

interface FinnhubProfile {
  name?: string;
  ticker?: string;
  exchange?: string;
  finnhubIndustry?: string;
  marketCapitalization?: number;
}

interface FinnhubQuote {
  c?: number;
  dp?: number;
  v?: number;
}

interface FinnhubMetricsResponse {
  metric?: {
    peNormalizedAnnual?: number;
    peBasicExclExtraTTM?: number;
    '52WeekHigh'?: number;
    '52WeekLow'?: number;
    epsBasicExclExtraTTM?: number;
  };
}

interface FinnhubCandleResponse {
  s?: string;
  c?: number[];
  t?: number[];
}

interface FinnhubEarningsItem {
  symbol: string;
  [key: string]: unknown;
}

interface FinnhubEarningsResponse {
  earningsCalendar?: FinnhubEarningsItem[];
}

interface SearchResultWithExchange extends FinnhubSearchResult {
  __exchange?: string;
}

const searchStocksCached = unstable_cache(
  async (query: string): Promise<StockWithWatchlistStatus[]> => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      logger.error('FINNHUB API key is not configured', { route: 'searchStocks' });
      return [];
    }

    const trimmed = query.trim();

    let results: SearchResultWithExchange[] = [];

    if (!trimmed) {
      // Fetch top 10 popular symbols' profiles
      const top = POPULAR_STOCK_SYMBOLS.slice(0, 10);
      const profiles = await Promise.all(
        top.map(async (sym) => {
          try {
            const url = `${FINNHUB_BASE_URL}/stock/profile2?symbol=${encodeURIComponent(sym)}&token=${token}`;
            // Revalidate every hour
            const profile = await fetchJSON<FinnhubProfile>(url, 3600);
            return { sym, profile } as { sym: string; profile: FinnhubProfile | null };
          } catch (e) {
            logger.error('Error fetching profile2', { symbol: sym, error: e });
            return { sym, profile: null } as { sym: string; profile: FinnhubProfile | null };
          }
        })
      );

      results = profiles
        .map(({ sym, profile }) => {
          const symbol = sym.toUpperCase();
          const name: string | undefined = profile?.name || profile?.ticker || undefined;
          const exchange: string | undefined = profile?.exchange || undefined;
          if (!name) return undefined;
          const r: SearchResultWithExchange = {
            symbol,
            description: name,
            displaySymbol: symbol,
            type: 'Common Stock',
            __exchange: exchange,
          };
          return r;
        })
        .filter((x): x is SearchResultWithExchange => Boolean(x));
    } else {
      const url = `${FINNHUB_BASE_URL}/search?q=${encodeURIComponent(trimmed)}&token=${token}`;
      const data = await fetchJSON<FinnhubSearchResponse>(url, 1800);
      results = Array.isArray(data?.result) ? data.result : [];
    }

    const mapped: StockWithWatchlistStatus[] = results
      .map((r) => {
        const upper = (r.symbol || '').toUpperCase();
        const name = r.description || upper;
        const exchangeFromDisplay = (r.displaySymbol as string | undefined) || undefined;
        const exchangeFromProfile = r.__exchange;
        const exchange = exchangeFromDisplay || exchangeFromProfile || 'US';
        const type = r.type || 'Stock';
        const item: StockWithWatchlistStatus = {
          symbol: upper,
          name,
          exchange,
          type,
          isInWatchlist: false,
        };
        return item;
      })
      .slice(0, 15);

    return mapped;
  } catch (err) {
    logger.error('Error in stock search', { error: err });
    return [];
  }
},
  ['search-stocks'],
  { revalidate: 300 }
);

export const searchStocks = cache(async (query?: string): Promise<StockWithWatchlistStatus[]> => {
  return searchStocksCached(typeof query === 'string' ? query.trim().toLowerCase() : '');
});

export const getStockMetrics = async (symbol: string) => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }

    const normalizedSymbol = symbol.toUpperCase();
    
    // Fetch all data in parallel
    const [quote, profile, metrics] = await Promise.all([
      fetchJSON<FinnhubQuote>(`${FINNHUB_BASE_URL}/quote?symbol=${encodeURIComponent(normalizedSymbol)}&token=${token}`, 300),
      fetchJSON<FinnhubProfile>(`${FINNHUB_BASE_URL}/stock/profile2?symbol=${encodeURIComponent(normalizedSymbol)}&token=${token}`, 3600),
      fetchJSON<FinnhubMetricsResponse>(`${FINNHUB_BASE_URL}/stock/metric?symbol=${encodeURIComponent(normalizedSymbol)}&metric=all&token=${token}`, 3600),
    ]);

    const metricData = metrics?.metric || {};
    
    return {
      symbol: normalizedSymbol,
      company: profile?.name || normalizedSymbol,
      sector: profile?.finnhubIndustry || 'N/A',
      price: quote?.c || 0,
      change: quote?.dp || 0,
      marketCap: profile?.marketCapitalization || 0,
      peRatio: metricData?.peNormalizedAnnual || metricData?.peBasicExclExtraTTM || null,
      high52w: metricData?.['52WeekHigh'] || null,
      low52w: metricData?.['52WeekLow'] || null,
      eps: metricData?.epsBasicExclExtraTTM || null,
      volume: quote?.v || 0,
    };
  } catch (err) {
    logger.error('Error fetching stock metrics', { symbol, error: err });
    return null;
  }
};

export const getStockMetricsBatch = async (symbols: string[]) => {
  const results = await Promise.all(
    symbols.map(symbol => getStockMetrics(symbol))
  );
  return results.filter(result => result !== null);
};

export const getHistoricalPrices = async (symbol: string, days: number = 30) => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const from = Math.floor(startDate.getTime() / 1000);
    const to = Math.floor(endDate.getTime() / 1000);

    const url = `${FINNHUB_BASE_URL}/stock/candle?symbol=${encodeURIComponent(symbol)}&resolution=D&from=${from}&to=${to}&token=${token}`;
    const data = await fetchJSON<FinnhubCandleResponse>(url, 3600);

    if (data.s === 'ok' && data.c && data.t) {
      const prices = data.c;
      return data.t.map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000).toLocaleDateString(),
        [symbol]: prices[index],
      }));
    }
    
    return [];
  } catch (err) {
    logger.error('Error fetching historical prices', { symbol, error: err });
    return [];
  }
};

export const getHistoricalPricesBatch = async (symbols: string[], days: number = 30) => {
  const results = await Promise.all(
    symbols.map(async (symbol) => {
      const data = await getHistoricalPrices(symbol, days);
      return { symbol, data };
    })
  );
  
  // Merge price data by date
  const dateMap: Record<string, Record<string, string | number>> = {};
  
  for (const result of results) {
    for (const entry of result.data) {
      if (!dateMap[entry.date]) {
        dateMap[entry.date] = { date: entry.date };
      }
      dateMap[entry.date][result.symbol] = entry[result.symbol];
    }
  }
  
  return Object.values(dateMap);
};


export const getEarningsCalendar = async (symbols: string[], from: string, to: string) => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }

    const url = `${FINNHUB_BASE_URL}/calendar/earnings?from=${from}&to=${to}&token=${token}`;
    const data = await fetchJSON<FinnhubEarningsResponse>(url, 3600);

    if (data && data.earningsCalendar) {
      // Filter to only include requested symbols
      const symbolSet = new Set(symbols.map(s => s.toUpperCase()));
      return data.earningsCalendar.filter((item) =>
        symbolSet.has(item.symbol.toUpperCase())
      );
    }
    
    return [];
  } catch (err) {
    logger.error('Error fetching earnings calendar', { error: err });
    return [];
  }
};

export const getIPOCalendar = async (from: string, to: string) => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }

    const url = `${FINNHUB_BASE_URL}/calendar/ipo?from=${from}&to=${to}&token=${token}`;
    const data = await fetchJSON<Record<string, unknown>>(url, 3600);

    return data || [];
  } catch (err) {
    logger.error('Error fetching IPO calendar', { error: err });
    return [];
  }
};

export const getEconomicCalendar = async () => {
  try {
    const token = process.env.FINNHUB_API_KEY ?? NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) {
      throw new Error('FINNHUB API key is not configured');
    }

    const url = `${FINNHUB_BASE_URL}/calendar/economic?token=${token}`;
    const data = await fetchJSON<Record<string, unknown>>(url, 3600);

    return data || [];
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("403")) {
      logger.warn("Economic calendar isn't available on your Finnhub plan.");
      return [];
    }

    logger.error('Error fetching economic calendar', { error: err });
    return [];
  } 
};