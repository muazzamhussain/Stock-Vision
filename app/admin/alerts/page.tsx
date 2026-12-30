import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import PriceAlertModel from "@/database/models/priceAlert.model";
import { ForceRunAlertsButton } from "@/components/AdminActionButtons";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminAlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const { page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  await connectToDatabase();
  const [total, alerts] = await Promise.all([
    PriceAlertModel.countDocuments(),
    PriceAlertModel.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Price Alerts</h1>
          <p className="text-sm text-muted-foreground">{total} total alerts</p>
        </div>
        <ForceRunAlertsButton />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Symbol</th>
              <th className="px-4 py-3 font-medium">Condition</th>
              <th className="px-4 py-3 font-medium">Target</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {alerts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No alerts found.
                </td>
              </tr>
            ) : (
              alerts.map((alert) => (
                <tr key={String(alert._id)}>
                  <td className="px-4 py-3 font-semibold">{alert.symbol}</td>
                  <td className="px-4 py-3 text-muted-foreground">{alert.condition}</td>
                  <td className="px-4 py-3 text-yellow-600 dark:text-yellow-400 font-medium">
                    ${Number(alert.targetPrice).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        alert.isTriggered
                          ? "bg-muted text-muted-foreground"
                          : "bg-green-500/15 text-green-700 dark:text-green-400"
                      }`}
                    >
                      {alert.isTriggered ? "Triggered" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link
              href={`/admin/alerts?page=${page - 1}`}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
            >
              Previous
            </Link>
          )}
          {page < totalPages && (
            <Link
              href={`/admin/alerts?page=${page + 1}`}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
