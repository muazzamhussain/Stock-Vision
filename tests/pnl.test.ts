import { describe, expect, it } from "vitest";
import { computePnL } from "../lib/portfolio/pnl";

describe("computePnL", () => {
  it("computes cost basis, unrealized/realized P&L, time windows, and allocations", () => {
    const result = computePnL(
      [
        {
          symbol: "AAPL",
          quantity: 10,
          averageCost: 150,
          sector: "Technology",
          realizedPnL: 200,
        },
        {
          symbol: "MSFT",
          quantity: 5,
          averageCost: 300,
          sector: "Technology",
        },
        {
          symbol: "JNJ",
          quantity: 10,
          averageCost: 100,
          sector: "Healthcare",
        },
      ],
      {
        AAPL: {
          currentPrice: 180,
          previousClose: 175,
          weekAgoPrice: 170,
          monthAgoPrice: 160,
          yearAgoPrice: 140,
        },
        MSFT: {
          currentPrice: 320,
          previousClose: 318,
          weekAgoPrice: 310,
          monthAgoPrice: 305,
          yearAgoPrice: 280,
        },
        JNJ: {
          currentPrice: 110,
          previousClose: 112,
        },
      },
    );

    expect(result.totalCost).toBe(4000);
    expect(result.totalValue).toBe(4500);
    expect(result.unrealizedPnL).toBe(500);
    expect(result.unrealizedPnLPercent).toBe(12.5);
    expect(result.realizedPnL).toBe(200);
    expect(result.allTimePnL).toBe(700);
    expect(result.todayPnL).toBe(40); // 10*5 + 5*2 + 10*(-2)
    expect(result.weekPnL).toBe(150); // 10*10 + 5*10
    expect(result.monthPnL).toBe(275); // 10*20 + 5*15
    expect(result.yearPnL).toBe(600); // 10*40 + 5*40
    expect(result.allocationBySector[0]?.key).toBe("Technology");
    expect(result.allocationBySector[0]?.value).toBe(3400);
    expect(result.allocationBySymbol[0]?.key).toBe("AAPL");
  });

  it("handles empty holdings safely", () => {
    const result = computePnL([], {});
    expect(result.totalCost).toBe(0);
    expect(result.totalValue).toBe(0);
    expect(result.unrealizedPnLPercent).toBe(0);
    expect(result.allocationBySymbol).toEqual([]);
  });
});
