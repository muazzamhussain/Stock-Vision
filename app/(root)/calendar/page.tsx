import { getSessionCached } from "@/lib/auth-cache";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";
import {
  getEarningsCalendar,
  getEconomicCalendar,
  getIPOCalendar,
} from "@/lib/actions/finnhub.actions";
import { POPULAR_STOCK_SYMBOLS } from "@/lib/constants";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  CalendarClient,
  type EarningsEntry,
  type EconomicEntry,
  type IPOEntry,
} from "@/components/CalendarClient";

export const revalidate = 300;

function formatISODate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export default async function CalendarPage() {
  const session = await getSessionCached();
  const userSymbols = session?.user?.email
    ? await getWatchlistSymbolsByEmail(session.user.email)
    : [];

  const targetSymbols =
    userSymbols.length > 0 ? userSymbols : POPULAR_STOCK_SYMBOLS.slice(0, 20);

  const today = new Date();
  const nextMonth = new Date();
  nextMonth.setDate(today.getDate() + 30);

  const from = formatISODate(today);
  const to = formatISODate(nextMonth);

  const [earningsRaw, ipoRaw, economicRaw] = await Promise.all([
    getEarningsCalendar(targetSymbols, from, to),
    getIPOCalendar(from, to),
    getEconomicCalendar(),
  ]);

  const earnings = Array.isArray(earningsRaw)
    ? (earningsRaw as EarningsEntry[]).slice(0, 50)
    : [];

  const ipos = Array.isArray((ipoRaw as { ipoCalendar?: unknown })?.ipoCalendar)
    ? ((ipoRaw as { ipoCalendar: IPOEntry[] }).ipoCalendar).slice(0, 50)
    : [];

  const economic = Array.isArray(
    (economicRaw as { economicCalendar?: unknown })?.economicCalendar,
  )
    ? ((economicRaw as { economicCalendar: EconomicEntry[] }).economicCalendar).slice(
        0,
        50,
      )
    : [];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Calendar" }]} />
      <div className="border-b border-border pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Market Calendar
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Upcoming earnings, IPOs, and economic events over the next 30 days
        </p>
      </div>
      <CalendarClient earnings={earnings} ipos={ipos} economic={economic} />
    </div>
  );
}
