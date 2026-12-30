import Link from "next/link";
import { ArrowLeft, BarChart3, Bell, LayoutDashboard, Mail, ShieldCheck, Sparkles, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/alerts", label: "Alerts", icon: Bell },
  { href: "/admin/sentiment", label: "Sentiment", icon: Sparkles },
  { href: "/admin/emails", label: "Emails", icon: Mail },
  { href: "/admin/usage", label: "Usage", icon: BarChart3 },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/15 text-yellow-600 dark:text-yellow-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">Stock Vision Admin</p>
              <p className="text-xs text-muted-foreground">{admin.email}</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1" aria-label="Admin navigation">
            {ADMIN_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
            <Link
              href="/"
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              App
            </Link>
          </nav>
        </div>
      </header>

      <main className="container flex-1 py-8">{children}</main>
    </div>
  );
}
