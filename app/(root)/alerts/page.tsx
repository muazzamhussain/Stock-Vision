import { Suspense } from "react";
import Link from "next/link";
import { getSessionCached } from "@/lib/auth-cache";
import { getUserAlerts } from "@/lib/actions/alert.actions";
import AlertsList from "@/components/AlertsList";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";

const AlertsPage = async () => {
  const session = await getSessionCached();

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-2xl font-semibold text-foreground">Your Alerts</h1>
        <p className="mt-3 text-muted-foreground">
          Sign in to manage your price alerts.
        </p>
      </div>
    );
  }

  const alerts = await getUserAlerts();

  const serializedAlerts = alerts.map((alert: Record<string, unknown>) => ({
    ...alert,
    _id: alert._id?.toString(),
    userId: alert.userId?.toString(),
    createdAt: alert.createdAt
      ? new Date(alert.createdAt as string | Date).toISOString()
      : null,
    updatedAt: alert.updatedAt
      ? new Date(alert.updatedAt as string | Date).toISOString()
      : undefined,
  }));

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Alerts" }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Your Price Alerts
          </h1>
          <p className="mt-2 text-muted-foreground">
            {serializedAlerts.length > 0
              ? `You have ${serializedAlerts.length} alert${
                  serializedAlerts.length === 1 ? "" : "s"
                }.`
              : "No alerts set. Add alerts from your watchlist."}
          </p>
        </div>
        <Link
          href="/watchlist"
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
        >
          Go to Watchlist
        </Link>
      </div>

      {serializedAlerts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-4">
          <p className="text-lg font-medium text-foreground">
            No price alerts yet
          </p>
          <p className="text-sm text-muted-foreground">
            Open your watchlist to configure target price alerts on stocks you follow.
          </p>
          <div>
            <Link
              href="/watchlist"
              className="inline-flex items-center justify-center rounded-lg bg-yellow-500 px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Manage Watchlist
            </Link>
          </div>
        </div>
      ) : (
        <Suspense fallback={<TableSkeleton rows={5} columns={5} />}>
          <AlertsList alerts={serializedAlerts as never} />
        </Suspense>
      )}
    </div>
  );
};

export default AlertsPage;
