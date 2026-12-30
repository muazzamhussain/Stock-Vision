"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";

interface TradingViewScreenerProps {
  defaultColumn?: string;
  defaultScreen?: string;
  market?: string;
}

function ScreenerInner({
  defaultColumn,
  defaultScreen,
  market,
  colorTheme,
}: Required<TradingViewScreenerProps> & { colorTheme: "dark" | "light" }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.width = "100%";
    widgetDiv.style.height = "100%";

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-screener.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      width: "100%",
      height: "100%",
      defaultColumn,
      defaultScreen,
      showToolbar: true,
      locale: "en",
      market,
      colorTheme,
      isTransparent: false,
    });

    container.appendChild(widgetDiv);
    container.appendChild(script);

    return () => {
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [defaultColumn, defaultScreen, market, colorTheme]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full h-full"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

export default function TradingViewScreener({
  defaultColumn = "overview",
  defaultScreen = "most_capitalized",
  market = "us",
}: TradingViewScreenerProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const colorTheme: "dark" | "light" =
    resolvedTheme === "light" ? "light" : "dark";

  return (
    <div className="w-full h-[75vh] min-h-[560px]">
      {!mounted ? (
        <ChartSkeleton height="100%" className="border-0 rounded-none" />
      ) : (
        <ScreenerInner
          key={colorTheme}
          defaultColumn={defaultColumn}
          defaultScreen={defaultScreen}
          market={market}
          colorTheme={colorTheme}
        />
      )}
    </div>
  );
}
