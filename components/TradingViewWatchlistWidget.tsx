"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

interface TradingViewWatchlistWidgetProps {
  symbols: string[];
  direction?: "horizontal" | "vertical";
}

const NASDAQ_STOCKS = new Set([
  "AAPL",
  "MSFT",
  "GOOGL",
  "GOOG",
  "AMZN",
  "META",
  "NVDA",
  "TSLA",
  "NFLX",
  "ADBE",
  "INTC",
  "AMD",
  "PYPL",
  "CSCO",
  "CMCSA",
  "PEP",
  "AVGO",
  "TXN",
  "COST",
  "QCOM",
  "TMUS",
  "AMGN",
  "SBUX",
  "INTU",
]);

function formatSymbol(symbol: string) {
  const upper = symbol.toUpperCase();
  return NASDAQ_STOCKS.has(upper) ? `NASDAQ:${upper}` : `NYSE:${upper}`;
}

function WatchlistWidgetInner({
  symbols,
  direction,
  activeTheme,
}: {
  symbols: string[];
  direction: "horizontal" | "vertical";
  activeTheme: "dark" | "light";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const symbolsKey = symbols.join(",");

  useEffect(() => {
    const container = containerRef.current;
    if (!container || symbols.length === 0) return;

    container.innerHTML = "";

    const symbolSectors = [
      {
        sectionName: "My Watchlist",
        symbols: symbols.map(formatSymbol),
      },
    ];

    const widget = document.createElement("tv-market-summary");
    widget.setAttribute("symbol-sectors", JSON.stringify(symbolSectors));
    widget.setAttribute("direction", direction);
    widget.setAttribute("mode", "custom");
    widget.setAttribute("theme", activeTheme);

    container.appendChild(widget);

    const existingScript = document.querySelector(
      'script[src="https://widgets.tradingview-widget.com/w/en/tv-market-summary.js"]',
    );

    if (!existingScript) {
      const script = document.createElement("script");
      script.type = "module";
      script.src =
        "https://widgets.tradingview-widget.com/w/en/tv-market-summary.js";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [symbolsKey, symbols, direction, activeTheme]);

  return <div ref={containerRef} className="w-full" />;
}

export default function TradingViewWatchlistWidget({
  symbols,
  direction = "horizontal",
}: TradingViewWatchlistWidgetProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (symbols.length === 0) return null;

  const activeTheme: "dark" | "light" =
    resolvedTheme === "light" ? "light" : "dark";

  if (!mounted) {
    return (
      <div className="h-64 w-full rounded-lg bg-muted/60 animate-pulse" />
    );
  }

  return (
    <WatchlistWidgetInner
      key={activeTheme}
      symbols={symbols}
      direction={direction}
      activeTheme={activeTheme}
    />
  );
}
