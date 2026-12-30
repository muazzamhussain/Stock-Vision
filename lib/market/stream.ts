"use client";

import { useEffect, useRef, useState } from "react";

export type StreamStatus = "connected" | "reconnecting" | "fallback";

export interface StreamQuote {
  price: number;
  volume?: number;
  timestamp: number;
}

const MAX_BACKOFF_MS = 30_000;
const BASE_BACKOFF_MS = 1_000;
const THROTTLE_MS = 1_000;
const POLL_INTERVAL_MS = 15_000;

export function usePriceStream(symbols: string[]) {
  const [quotes, setQuotes] = useState<Record<string, StreamQuote>>({});
  const [status, setStatus] = useState<StreamStatus>("reconnecting");
  const lastUpdateRef = useRef<Record<string, number>>({});
  const symbolsKey = [...new Set(symbols.map((s) => s.toUpperCase()))]
    .sort()
    .join(",");

  useEffect(() => {
    const normalizedSymbols = symbolsKey ? symbolsKey.split(",") : [];
    if (normalizedSymbols.length === 0) return;

    let cancelled = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let attempt = 0;

    const token = process.env.NEXT_PUBLIC_FINNHUB_API_KEY;

    const applyQuote = (symbol: string, price: number, volume?: number) => {
      const now = Date.now();
      const prev = lastUpdateRef.current[symbol] ?? 0;
      if (now - prev < THROTTLE_MS) return;
      lastUpdateRef.current[symbol] = now;

      setQuotes((current) => ({
        ...current,
        [symbol]: { price, volume, timestamp: now },
      }));
    };

    const pollRestFallback = async () => {
      if (cancelled) return;
      await Promise.all(
        normalizedSymbols.map(async (symbol) => {
          try {
            const res = await fetch(
              `/api/stock-quote?symbol=${encodeURIComponent(symbol)}`,
              { cache: "no-store" },
            );
            if (!res.ok) return;
            const data = (await res.json()) as { currentPrice?: number };
            if (typeof data.currentPrice === "number") {
              applyQuote(symbol, data.currentPrice);
            }
          } catch {
            // Keep last known quote during transient errors
          }
        }),
      );
    };

    const startFallbackPolling = () => {
      setStatus("fallback");
      if (!pollTimer) {
        void pollRestFallback();
        pollTimer = setInterval(() => void pollRestFallback(), POLL_INTERVAL_MS);
      }
    };

    const stopFallbackPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    if (!token || typeof WebSocket === "undefined") {
      startFallbackPolling();
      return () => {
        cancelled = true;
        stopFallbackPolling();
      };
    }

    const connect = () => {
      if (cancelled) return;
      setStatus("reconnecting");

      try {
        socket = new WebSocket(`wss://ws.finnhub.io?token=${token}`);
      } catch {
        startFallbackPolling();
        return;
      }

      socket.addEventListener("open", () => {
        if (cancelled) return;
        attempt = 0;
        stopFallbackPolling();
        setStatus("connected");
        for (const symbol of normalizedSymbols) {
          socket?.send(JSON.stringify({ type: "subscribe", symbol }));
        }
      });

      socket.addEventListener("message", (event) => {
        try {
          const payload = JSON.parse(String(event.data)) as {
            type?: string;
            data?: Array<{ s: string; p: number; v?: number }>;
          };
          if (payload.type === "trade" && Array.isArray(payload.data)) {
            for (const trade of payload.data) {
              applyQuote(trade.s.toUpperCase(), trade.p, trade.v);
            }
          }
        } catch {
          // Ignore malformed WS messages
        }
      });

      const scheduleReconnect = () => {
        if (cancelled) return;
        startFallbackPolling();
        const delay = Math.min(
          MAX_BACKOFF_MS,
          BASE_BACKOFF_MS * Math.pow(2, attempt),
        );
        attempt += 1;
        reconnectTimer = setTimeout(connect, delay);
      };

      socket.addEventListener("error", () => {
        socket?.close();
      });

      socket.addEventListener("close", scheduleReconnect);
    };

    connect();

    return () => {
      cancelled = true;
      stopFallbackPolling();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket && socket.readyState === WebSocket.OPEN) {
        for (const symbol of normalizedSymbols) {
          socket.send(JSON.stringify({ type: "unsubscribe", symbol }));
        }
      }
      socket?.close();
    };
  }, [symbolsKey]);

  return { quotes, status };
}
