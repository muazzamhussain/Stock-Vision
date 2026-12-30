import type { AlertCondition } from "@/database/models/priceAlert.model";

export interface EvaluatableAlert {
  condition: AlertCondition;
  targetPrice: number;
  thresholdValue?: number;
}

export interface AlertQuote {
  currentPrice: number;
  percentChange?: number;
  volume?: number;
}

export interface AlertIndicators {
  rsi?: number;
  averageVolume?: number;
  high52w?: number;
  low52w?: number;
}

export function evaluateAlert(
  alert: EvaluatableAlert,
  quote: AlertQuote,
  indicators: AlertIndicators = {},
): boolean {
  const threshold = alert.thresholdValue ?? alert.targetPrice;

  switch (alert.condition) {
    case "above":
      return quote.currentPrice >= alert.targetPrice;

    case "below":
      return quote.currentPrice <= alert.targetPrice;

    case "percent_change": {
      if (quote.percentChange === undefined) return false;
      if (threshold >= 0) {
        return quote.percentChange >= threshold;
      }
      return quote.percentChange <= threshold;
    }

    case "rsi_threshold": {
      if (indicators.rsi === undefined) return false;
      // Convention: threshold <= 50 triggers on oversold (<=), > 50 triggers on overbought (>=)
      return threshold <= 50
        ? indicators.rsi <= threshold
        : indicators.rsi >= threshold;
    }

    case "volume_spike": {
      if (
        quote.volume === undefined ||
        indicators.averageVolume === undefined ||
        indicators.averageVolume <= 0
      ) {
        return false;
      }
      const multiplier = threshold > 0 ? threshold : 2;
      return quote.volume >= indicators.averageVolume * multiplier;
    }

    case "week_52_high": {
      if (indicators.high52w === undefined) return false;
      return quote.currentPrice >= indicators.high52w;
    }

    case "week_52_low": {
      if (indicators.low52w === undefined) return false;
      return quote.currentPrice <= indicators.low52w;
    }

    default:
      return false;
  }
}
