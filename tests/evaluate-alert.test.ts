import { describe, expect, it } from "vitest";
import { evaluateAlert } from "../lib/alerts/evaluate";

describe("evaluateAlert", () => {
  it("evaluates above and below conditions", () => {
    expect(
      evaluateAlert({ condition: "above", targetPrice: 100 }, { currentPrice: 100 }),
    ).toBe(true);
    expect(
      evaluateAlert({ condition: "above", targetPrice: 100 }, { currentPrice: 99.5 }),
    ).toBe(false);
    expect(
      evaluateAlert({ condition: "below", targetPrice: 100 }, { currentPrice: 98 }),
    ).toBe(true);
  });

  it("evaluates percent_change for positive and negative thresholds", () => {
    expect(
      evaluateAlert(
        { condition: "percent_change", targetPrice: 0, thresholdValue: 5 },
        { currentPrice: 105, percentChange: 6.2 },
      ),
    ).toBe(true);
    expect(
      evaluateAlert(
        { condition: "percent_change", targetPrice: 0, thresholdValue: -5 },
        { currentPrice: 94, percentChange: -6.0 },
      ),
    ).toBe(true);
  });

  it("evaluates rsi_threshold for oversold and overbought", () => {
    expect(
      evaluateAlert(
        { condition: "rsi_threshold", targetPrice: 0, thresholdValue: 30 },
        { currentPrice: 100 },
        { rsi: 25 },
      ),
    ).toBe(true);
    expect(
      evaluateAlert(
        { condition: "rsi_threshold", targetPrice: 0, thresholdValue: 70 },
        { currentPrice: 100 },
        { rsi: 72 },
      ),
    ).toBe(true);
  });

  it("evaluates volume_spike and 52-week conditions", () => {
    expect(
      evaluateAlert(
        { condition: "volume_spike", targetPrice: 0, thresholdValue: 2 },
        { currentPrice: 100, volume: 2500 },
        { averageVolume: 1000 },
      ),
    ).toBe(true);
    expect(
      evaluateAlert(
        { condition: "week_52_high", targetPrice: 0 },
        { currentPrice: 205 },
        { high52w: 200 },
      ),
    ).toBe(true);
    expect(
      evaluateAlert(
        { condition: "week_52_low", targetPrice: 0 },
        { currentPrice: 48 },
        { low52w: 50 },
      ),
    ).toBe(true);
  });
});
