import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import PriceAlertModel from "@/database/models/priceAlert.model";
import { SentimentResult } from "@/database/models/sentimentResult.model";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { AdminAuditModel } from "@/database/models/adminAudit.model";
import { ForceRunAlertsButton } from "@/components/AdminActionButtons";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  const mongoose = await connectToDatabase();
  const db = mongoose.connection.db;

  const [userCount, alertCount, sentimentCount, subscribedCount, recentLogs] =
    await Promise.all([
      db ? db.collection("user").countDocuments() : Promise.resolve(0),
      PriceAlertModel.countDocuments(),
      SentimentResult.countDocuments(),
      EmailPreferences.countDocuments({ isSubscribed: true }),
      AdminAuditModel.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

  const cards = [
    { label: "Users", value: userCount, href: "/admin/users" },
    { label: "Price Alerts", value: alertCount, href: "/admin/alerts" },
    { label: "Sentiment Records", value: sentimentCount, href: "/admin/sentiment" },
    { label: "Subscribed Emails", value: subscribedCount, href: "/admin/emails" },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {admin.email}
          </p>
        </div>
        <ForceRunAlertsButton />
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-border bg-card p-6 transition hover:border-yellow-500/50"
          >
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Recent Audit Log</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-muted-foreground"
                  >
                    No admin actions recorded yet.
                  </td>
                </tr>
              ) : (
                recentLogs.map((log) => (
                  <tr key={String(log._id)}>
                    <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {log.actorEmail}
                    </td>
                    <td className="px-4 py-3">{log.targetId || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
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
