import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import { Watchlist } from "@/database/models/watchlist.model";
import PriceAlertModel from "@/database/models/priceAlert.model";
import { SentimentResult } from "@/database/models/sentimentResult.model";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { NotificationModel } from "@/database/models/notification.model";
import { AdminAuditModel } from "@/database/models/adminAudit.model";

export const dynamic = "force-dynamic";

export default async function AdminUsagePage() {
  await requireAdmin();
  const conn = await connectToDatabase();
  const db = conn.connection.db;

  const [
    totalUsers,
    blockedUsers,
    totalWatchlistItems,
    totalAlerts,
    activeAlerts,
    triggeredAlerts,
    sentimentCount,
    subscribedEmails,
    unsubscribedEmails,
    notificationsSent,
    auditActionsCount,
    topWatched,
    topAlerted,
  ] = await Promise.all([
    db ? db.collection("user").countDocuments() : Promise.resolve(0),
    db ? db.collection("user").countDocuments({ blocked: true }) : Promise.resolve(0),
    Watchlist.countDocuments(),
    PriceAlertModel.countDocuments(),
    PriceAlertModel.countDocuments({ isTriggered: false }),
    PriceAlertModel.countDocuments({ isTriggered: true }),
    SentimentResult.countDocuments(),
    EmailPreferences.countDocuments({ isSubscribed: true }),
    EmailPreferences.countDocuments({ isSubscribed: false }),
    NotificationModel.countDocuments(),
    AdminAuditModel.countDocuments(),
    Watchlist.aggregate([
      { $group: { _id: "$symbol", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    PriceAlertModel.aggregate([
      { $group: { _id: "$symbol", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const metrics = [
    { label: "Total Users", value: totalUsers, sub: `${blockedUsers} blocked` },
    { label: "Watchlist Saves", value: totalWatchlistItems, sub: "Across all users" },
    {
      label: "Price Alerts",
      value: totalAlerts,
      sub: `${activeAlerts} active / ${triggeredAlerts} triggered`,
    },
    {
      label: "Email Subscribers",
      value: subscribedEmails,
      sub: `${unsubscribedEmails} unsubscribed`,
    },
    { label: "AI Sentiment Records", value: sentimentCount, sub: "Cached symbols" },
    { label: "Notifications Sent", value: notificationsSent, sub: "In-app messages" },
    { label: "Admin Audit Actions", value: auditActionsCount, sub: "Logged events" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usage &amp; Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Live platform utilization aggregated directly from MongoDB
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-border bg-card p-5 space-y-1"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {m.label}
            </p>
            <p className="text-3xl font-bold text-foreground">{m.value}</p>
            <p className="text-xs text-muted-foreground">{m.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">Top Watched Symbols</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5 font-medium">Symbol</th>
                <th className="px-5 py-2.5 font-medium text-right">Watchers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topWatched.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-5 py-6 text-center text-muted-foreground">
                    No watchlist data yet.
                  </td>
                </tr>
              ) : (
                topWatched.map((row: { _id: string; count: number }) => (
                  <tr key={row._id}>
                    <td className="px-5 py-2.5 font-semibold">{row._id}</td>
                    <td className="px-5 py-2.5 text-right">{row.count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">Top Alerted Symbols</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5 font-medium">Symbol</th>
                <th className="px-5 py-2.5 font-medium text-right">Alerts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topAlerted.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-5 py-6 text-center text-muted-foreground">
                    No alert data yet.
                  </td>
                </tr>
              ) : (
                topAlerted.map((row: { _id: string; count: number }) => (
                  <tr key={row._id}>
                    <td className="px-5 py-2.5 font-semibold">{row._id}</td>
                    <td className="px-5 py-2.5 text-right">{row.count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
