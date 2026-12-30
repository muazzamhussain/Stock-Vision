"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Landmark, Rocket } from "lucide-react";

export interface EarningsEntry {
  symbol: string;
  date?: string;
  epsEstimate?: number | null;
  epsActual?: number | null;
  revenueEstimate?: number | null;
  quarter?: number;
  year?: number;
}

export interface IPOEntry {
  symbol?: string;
  name?: string;
  date?: string;
  exchange?: string;
  price?: string;
  numberOfShares?: number;
  status?: string;
}

export interface EconomicEntry {
  event?: string;
  country?: string;
  time?: string;
  impact?: string;
  estimate?: string | number;
  actual?: string | number;
  prev?: string | number;
}

type TabId = "earnings" | "ipo" | "economic";

export function CalendarClient({
  earnings,
  ipos,
  economic,
}: {
  earnings: EarningsEntry[];
  ipos: IPOEntry[];
  economic: EconomicEntry[];
}) {
  const [tab, setTab] = useState<TabId>("earnings");

  const tabs: Array<{ id: TabId; label: string; count: number; icon: typeof CalendarDays }> = [
    { id: "earnings", label: "Earnings", count: earnings.length, icon: CalendarDays },
    { id: "ipo", label: "IPOs", count: ipos.length, icon: Rocket },
    // { id: "economic", label: "Economic", count: economic.length, icon: Landmark },
  ];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Market calendar sections"
        className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1 gap-1"
      >
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${active
                  ? "bg-yellow-500 text-gray-950 font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${active ? "bg-black/15 text-gray-950" : "bg-muted text-muted-foreground"
                  }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "earnings" && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Symbol</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Period</th>
                <th className="px-5 py-3.5 font-medium text-right">EPS Est.</th>
                <th className="px-5 py-3.5 font-medium text-right">EPS Actual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {earnings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                    No upcoming earnings found for your tracked symbols in the next 30 days.
                  </td>
                </tr>
              ) : (
                earnings.map((item, idx) => (
                  <tr key={`${item.symbol}-${item.date ?? idx}`} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5 font-semibold">
                      <Link
                        href={`/stocks/${item.symbol}`}
                        className="hover:text-yellow-600 dark:hover:text-yellow-400"
                      >
                        {item.symbol}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {item.date || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {item.quarter && item.year ? `Q${item.quarter} ${item.year}` : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {item.epsEstimate != null ? `$${Number(item.epsEstimate).toFixed(2)}` : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium">
                      {item.epsActual != null ? `$${Number(item.epsActual).toFixed(2)}` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "ipo" && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Company</th>
                <th className="px-5 py-3.5 font-medium">Symbol</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Exchange</th>
                <th className="px-5 py-3.5 font-medium text-right">Price</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ipos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">
                    No upcoming IPOs found in the next 30 days.
                  </td>
                </tr>
              ) : (
                ipos.map((item, idx) => (
                  <tr key={`${item.symbol ?? item.name ?? idx}-${item.date ?? ""}`} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5 font-medium">{item.name || "—"}</td>
                    <td className="px-5 py-3.5 font-semibold">{item.symbol || "—"}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{item.date || "—"}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{item.exchange || "—"}</td>
                    <td className="px-5 py-3.5 text-right">{item.price || "—"}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize">
                        {item.status || "expected"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "economic" && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Event</th>
                <th className="px-5 py-3.5 font-medium">Country</th>
                <th className="px-5 py-3.5 font-medium">Time</th>
                <th className="px-5 py-3.5 font-medium">Impact</th>
                <th className="px-5 py-3.5 font-medium text-right">Estimate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {economic.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                    Economic calendar data is not available on the current Finnhub plan.
                  </td>
                </tr>
              ) : (
                economic.map((item, idx) => (
                  <tr key={`${item.event ?? "ev"}-${idx}`} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5 font-medium">{item.event || "—"}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{item.country || "—"}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{item.time || "—"}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize">
                        {item.impact || "low"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">{item.estimate ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CalendarClient;
