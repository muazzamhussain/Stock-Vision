import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/database/mongoose";
import { SentimentResult } from "@/database/models/sentimentResult.model";
import {
  ReanalyzeSentimentButton,
  TriggerSentimentForm,
} from "@/components/AdminActionButtons";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminSentimentPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const { page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  await connectToDatabase();
  const [total, items] = await Promise.all([
    SentimentResult.countDocuments(),
    SentimentResult.find()
      .sort({ analyzedAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Sentiment Cache</h1>
          <p className="text-sm text-muted-foreground">{total} cached symbols</p>
        </div>
        <TriggerSentimentForm />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Symbol</th>
              <th className="px-4 py-3 font-medium">Label</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Analyzed</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No sentiment records yet.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={String(item._id)}>
                  <td className="px-4 py-3 font-semibold">{item.symbol}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.label === "Bullish"
                          ? "bg-green-500/15 text-green-700 dark:text-green-400"
                          : item.label === "Bearish"
                            ? "bg-red-500/15 text-red-700 dark:text-red-400"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{item.score}/10</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {item.analyzedAt ? new Date(item.analyzedAt).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ReanalyzeSentimentButton symbol={item.symbol} />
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
              href={`/admin/sentiment?page=${page - 1}`}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
            >
              Previous
            </Link>
          )}
          {page < totalPages && (
            <Link
              href={`/admin/sentiment?page=${page + 1}`}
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
