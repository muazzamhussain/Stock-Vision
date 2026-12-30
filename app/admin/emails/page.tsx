import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import { EmailPreferences } from "@/database/models/emailPreferences.model";
import { ResendEmailButton } from "@/components/AdminActionButtons";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminEmailsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const { page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  await connectToDatabase();
  const [total, prefs] = await Promise.all([
    EmailPreferences.countDocuments(),
    EmailPreferences.find()
      .sort({ _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Email Subscriptions</h1>
        <p className="text-sm text-muted-foreground">{total} records</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">User ID</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Resend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {prefs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  No email preference records found.
                </td>
              </tr>
            ) : (
              prefs.map((pref) => (
                <tr key={String(pref._id)}>
                  <td className="px-4 py-3 font-medium">{pref.email}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {pref.userId}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        pref.isSubscribed
                          ? "bg-green-500/15 text-green-700 dark:text-green-400"
                          : "bg-red-500/15 text-red-700 dark:text-red-400"
                      }`}
                    >
                      {pref.isSubscribed ? "Subscribed" : "Unsubscribed"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <ResendEmailButton userId={pref.userId} type="welcome" />
                      <ResendEmailButton userId={pref.userId} type="news" />
                    </div>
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
              href={`/admin/emails?page=${page - 1}`}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
            >
              Previous
            </Link>
          )}
          {page < totalPages && (
            <Link
              href={`/admin/emails?page=${page + 1}`}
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
