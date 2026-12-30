export interface HoldingInput {
  symbol: string;
  quantity: number;
  averageCost: number;
  sector?: string;
  realizedPnL?: number;
}

export interface QuoteInput {
  currentPrice: number;
  previousClose?: number;
  weekAgoPrice?: number;
  monthAgoPrice?: number;
  yearAgoPrice?: number;
}

export interface AllocationEntry {
  key: string;
  value: number;
  percent: number;
}

export interface PnLSummary {
  totalValue: number;
  totalCost: number;
  realizedPnL: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  todayPnL: number;
  weekPnL: number;
  monthPnL: number;
  yearPnL: number;
  allTimePnL: number;
  allocationBySymbol: AllocationEntry[];
  allocationBySector: AllocationEntry[];
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computePnL(
  holdings: HoldingInput[],
  quotes: Record<string, QuoteInput>,
): PnLSummary {
  let totalValue = 0;
  let totalCost = 0;
  let realizedPnL = 0;
  let todayPnL = 0;
  let weekPnL = 0;
  let monthPnL = 0;
  let yearPnL = 0;

  const symbolTotals = new Map<string, number>();
  const sectorTotals = new Map<string, number>();

  for (const holding of holdings) {
    const symbol = holding.symbol.toUpperCase();
    const quantity = Math.max(0, holding.quantity);
    const averageCost = Math.max(0, holding.averageCost);
    const sector = holding.sector?.trim() || "Unclassified";

    const quote = quotes[symbol];
    const currentPrice = quote?.currentPrice ?? averageCost;

    const positionValue = quantity * currentPrice;
    const positionCost = quantity * averageCost;

    totalValue += positionValue;
    totalCost += positionCost;
    realizedPnL += holding.realizedPnL ?? 0;

    if (quote?.previousClose !== undefined) {
      todayPnL += (currentPrice - quote.previousClose) * quantity;
    }
    if (quote?.weekAgoPrice !== undefined) {
      weekPnL += (currentPrice - quote.weekAgoPrice) * quantity;
    }
    if (quote?.monthAgoPrice !== undefined) {
      monthPnL += (currentPrice - quote.monthAgoPrice) * quantity;
    }
    if (quote?.yearAgoPrice !== undefined) {
      yearPnL += (currentPrice - quote.yearAgoPrice) * quantity;
    }

    symbolTotals.set(symbol, (symbolTotals.get(symbol) ?? 0) + positionValue);
    sectorTotals.set(sector, (sectorTotals.get(sector) ?? 0) + positionValue);
  }

  const unrealizedPnL = totalValue - totalCost;
  const unrealizedPnLPercent =
    totalCost > 0 ? (unrealizedPnL / totalCost) * 100 : 0;
  const allTimePnL = unrealizedPnL + realizedPnL;

  const toAllocation = (map: Map<string, number>): AllocationEntry[] =>
    Array.from(map.entries())
      .map(([key, value]) => ({
        key,
        value: round2(value),
        percent: totalValue > 0 ? round2((value / totalValue) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);

  return {
    totalValue: round2(totalValue),
    totalCost: round2(totalCost),
    realizedPnL: round2(realizedPnL),
    unrealizedPnL: round2(unrealizedPnL),
    unrealizedPnLPercent: round2(unrealizedPnLPercent),
    todayPnL: round2(todayPnL),
    weekPnL: round2(weekPnL),
    monthPnL: round2(monthPnL),
    yearPnL: round2(yearPnL),
    allTimePnL: round2(allTimePnL),
    allocationBySymbol: toAllocation(symbolTotals),
    allocationBySector: toAllocation(sectorTotals),
  };
}
