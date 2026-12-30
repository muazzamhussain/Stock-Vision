import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import {
  BlockUserButton,
  ResendEmailButton,
  SendEmailDialog,
  SendNotificationDialog,
} from "@/components/AdminActionButtons";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const { page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  const mongoose = await connectToDatabase();
  const db = mongoose.connection.db;
  const usersCol = db?.collection("user");

  const [total, users] = await Promise.all([
    usersCol ? usersCol.countDocuments() : Promise.resolve(0),
    usersCol
      ? usersCol
          .find(
            {},
            { projection: { name: 1, email: 1, createdAt: 1, blocked: 1 } },
          )
          .sort({ createdAt: -1 })
          .skip((page - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .toArray()
      : Promise.resolve([]),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">{total} total accounts</p>
        </div>
        <SendNotificationDialog
          targetUserId="ALL"
          targetLabel="All Users"
          triggerLabel="Broadcast Notification"
          isBroadcast
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const userId = String(user._id);
                const email = String(user.email || "");
                const blocked = Boolean(user.blocked);

                return (
                  <tr key={userId}>
                    <td className="px-4 py-3 font-medium">
                      {String(user.name || "—")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {email || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          blocked
                            ? "bg-red-500/15 text-red-700 dark:text-red-400"
                            : "bg-green-500/15 text-green-700 dark:text-green-400"
                        }`}
                      >
                        {blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <SendNotificationDialog
                          targetUserId={userId}
                          targetLabel={email || "user"}
                        />
                        {email && <SendEmailDialog recipientEmail={email} />}
                        <ResendEmailButton userId={userId} type="welcome" />
                        <BlockUserButton
                          userId={userId}
                          email={email}
                          blocked={blocked}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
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
              href={`/admin/users?page=${page - 1}`}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
            >
              Previous
            </Link>
          )}
          {page < totalPages && (
            <Link
              href={`/admin/users?page=${page + 1}`}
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
