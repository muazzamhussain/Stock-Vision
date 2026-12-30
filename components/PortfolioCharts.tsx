"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PnLSummary } from "@/lib/portfolio/pnl";
import type { SerializedHolding } from "@/lib/actions/portfolio.actions";

const CHART_COLORS = [
  "#FDD458",
  "#0FEDBE",
  "#5862FF",
  "#FF8243",
  "#D13BFF",
  "#FF495B",
  "#22C55E",
  "#38BDF8",
];

type ChartView = "value-vs-cost" | "by-symbol" | "by-sector";

function formatCurrency(val: number) {
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function PortfolioCharts({
  holdings,
  summary,
}: {
  holdings: SerializedHolding[];
  summary: PnLSummary;
}) {
  const [view, setView] = useState<ChartView>("value-vs-cost");

  if (holdings.length === 0) return null;

  const barData = holdings.map((h) => ({
    symbol: h.symbol,
    Value: Number(h.positionValue.toFixed(2)),
    Cost: Number(h.positionCost.toFixed(2)),
  }));

  const pieData =
    view === "by-symbol"
      ? summary.allocationBySymbol
      : summary.allocationBySector;

  const tabs: Array<{ id: ChartView; label: string }> = [
    { id: "value-vs-cost", label: "Value vs Cost" },
    { id: "by-symbol", label: "By Symbol" },
    { id: "by-sector", label: "By Sector" },
  ];

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Interactive Portfolio Charts
          </h2>
          <p className="text-xs text-muted-foreground">
            Hover over bars or slices to inspect position values and weights
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Portfolio chart view"
          className="inline-flex rounded-lg border border-border bg-muted/50 p-1 gap-1"
        >
          {tabs.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-yellow-500 text-gray-950 font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === "value-vs-cost" ? (
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="symbol"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`
                }
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--foreground)",
                  fontSize: "12px",
                }}
                formatter={(value) => formatCurrency(Number(value ?? 0))}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="Cost"
                fill="#9095A1"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
              <Bar
                dataKey="Value"
                fill="#FDD458"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="key"
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={110}
                  paddingAngle={2}
                >
                  {pieData.map((entry, idx) => (
                    <Cell
                      key={entry.key}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      stroke="var(--card)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    color: "var(--foreground)",
                    fontSize: "12px",
                  }}
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {pieData.map((item, idx) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    }}
                  />
                  <span className="font-medium truncate">{item.key}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-semibold text-foreground">
                    {formatCurrency(item.value)}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {item.percent.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default PortfolioCharts;
