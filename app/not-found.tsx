import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center space-y-6 rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-500">
          <Compass className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-yellow-600 dark:text-yellow-400">
            Error 404
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
          <p className="text-sm text-muted-foreground">
            The page or ticker you&apos;re looking for doesn&apos;t exist or may have moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-500 px-5 py-2.5 text-sm font-semibold text-gray-950 transition-colors hover:bg-yellow-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <Link
            href="/screener"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-transparent px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Open Screener
          </Link>
        </div>
      </div>
    </main>
  );
}
