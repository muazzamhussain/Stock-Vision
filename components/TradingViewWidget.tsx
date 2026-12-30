"use client";

import React, { memo, useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import useTradingViewWidget from "@/hooks/useTradingViewWidget";
import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";
import { cn } from "@/lib/utils";

interface TradingViewWidgetProps {
  title?: string;
  scriptUrl: string;
  config: Record<string, unknown>;
  height?: number | string;
  className?: string;
}

function applyThemeToConfig(
  config: Record<string, unknown>,
  activeTheme: "dark" | "light",
): Record<string, unknown> {
  const isDark = activeTheme === "dark";
  const next: Record<string, unknown> = {
    ...config,
    colorTheme: activeTheme,
    isTransparent: false,
    backgroundColor: isDark ? "#141414" : "#ffffff",
  };

  if ("theme" in config) {
    next.theme = activeTheme;
  }
  if ("scaleFontColor" in config) {
    next.scaleFontColor = isDark ? "#DBDBDB" : "#131722";
  }
  if ("gridLineColor" in config) {
    next.gridLineColor = isDark
      ? "rgba(240, 243, 250, 0.06)"
      : "rgba(42, 46, 57, 0.06)";
  }
  if ("gridColor" in config) {
    next.gridColor = isDark
      ? "rgba(240, 243, 250, 0.06)"
      : "rgba(42, 46, 57, 0.06)";
  }
  if ("plotLineColorGrowing" in config) {
    next.plotLineColorGrowing = isDark ? "#0FEDBE" : "#089981";
  }
  if ("plotLineColorFalling" in config) {
    next.plotLineColorFalling = isDark ? "#FF495B" : "#F23645";
  }
  if ("belowLineFillColorGrowing" in config) {
    next.belowLineFillColorGrowing = isDark
      ? "rgba(15, 237, 190, 0.12)"
      : "rgba(8, 153, 129, 0.12)";
  }
  if ("belowLineFillColorFalling" in config) {
    next.belowLineFillColorFalling = isDark
      ? "rgba(255, 73, 91, 0.12)"
      : "rgba(242, 54, 69, 0.12)";
  }
  if ("symbolActiveColor" in config) {
    next.symbolActiveColor = isDark
      ? "rgba(15, 237, 190, 0.08)"
      : "rgba(8, 153, 129, 0.08)";
  }

  return next;
}

function TradingViewWidgetInner({
  scriptUrl,
  config,
  height,
  className,
}: {
  scriptUrl: string;
  config: Record<string, unknown>;
  height: number | string;
  className?: string;
}) {
  const containerRef = useTradingViewWidget(scriptUrl, config, height);
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      className={cn("tradingview-widget-container w-full", className)}
      ref={containerRef}
      style={{
        width: "100%",
        height: resolvedHeight,
      }}
    />
  );
}

const TradingViewWidget = ({
  title,
  scriptUrl,
  config,
  height = 600,
  className,
}: TradingViewWidgetProps) => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme: "dark" | "light" =
    resolvedTheme === "light" ? "light" : "dark";

  const themedConfig = useMemo(
    () => applyThemeToConfig(config, activeTheme),
    [config, activeTheme],
  );

  return (
    <div className="w-full">
      {title && (
        <h3 className="font-semibold text-2xl tracking-tight text-foreground mb-5">
          {title}
        </h3>
      )}

      {!mounted ? (
        <ChartSkeleton height={height} className={className} />
      ) : (
        <TradingViewWidgetInner
          key={`${scriptUrl}-${activeTheme}`}
          scriptUrl={scriptUrl}
          config={themedConfig}
          height={height}
          className={className}
        />
      )}
    </div>
  );
};

export default memo(TradingViewWidget);
