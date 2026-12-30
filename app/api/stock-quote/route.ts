import { NextRequest, NextResponse } from "next/server";
import { getFinnhubApiKey } from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  const ip = getClientIp(req.headers);

  const limitResult = await rateLimit(ip, {
    limit: 30,
    windowMs: 60_000,
    prefix: "stock-quote",
  });

  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limitResult.retryAfter),
          "X-RateLimit-Limit": String(limitResult.limit),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  const symbol = req.nextUrl.searchParams.get("symbol")?.trim().toUpperCase();

  if (!symbol || !/^[A-Z0-9.:-]{1,15}$/.test(symbol)) {
    return NextResponse.json(
      { error: "A valid stock symbol is required" },
      { status: 400 },
    );
  }

  try {
    const token = getFinnhubApiKey();
    if (!token) {
      logger.error("Finnhub API key is missing", {
        requestId,
        route: "/api/stock-quote",
      });
      return NextResponse.json(
        { error: "Market data service unavailable" },
        { status: 503 },
      );
    }

    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${token}`;
    const response = await fetch(url, { cache: "no-store" });
    const data = await response.json();

    if (data.c !== undefined && data.c !== 0) {
      return NextResponse.json(
        {
          currentPrice: data.c,
          change: data.d,
          percentChange: data.dp,
          high: data.h,
          low: data.l,
          open: data.o,
          previousClose: data.pc,
        },
        {
          headers: {
            "X-RateLimit-Limit": String(limitResult.limit),
            "X-RateLimit-Remaining": String(limitResult.remaining),
          },
        },
      );
    }

    return NextResponse.json({ error: "No price data found" }, { status: 404 });
  } catch (error) {
    logger.error("Failed to fetch stock quote", {
      requestId,
      route: "/api/stock-quote",
      symbol,
      error,
    });
    return NextResponse.json(
      { error: "Failed to fetch quote" },
      { status: 500 },
    );
  }
}
