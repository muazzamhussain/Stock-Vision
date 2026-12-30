import type { Metadata } from "next";
import { Mail, Clock, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Contact | Stock Vision",
  description: "Get in touch with the Stock Vision team.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 text-foreground">
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Contact Us</h1>
        <p className="text-muted-foreground">
          Questions, feedback, or data requests? Reach out directly and our team
          will respond promptly.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold">General Support</h2>
          <p className="text-sm text-muted-foreground">
            For account help, feature requests, or bug reports.
          </p>
          <a
            href="mailto:msktehrai@gmail.com"
            className="inline-block text-sm font-medium text-foreground underline underline-offset-4 hover:text-yellow-600 dark:hover:text-yellow-400"
          >
            msktehrai@gmail.com
          </a>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold">Security &amp; Privacy</h2>
          <p className="text-sm text-muted-foreground">
            Report security issues or submit privacy/data requests.
          </p>
          <a
            href="mailto:msktehrai@gmail.com"
            className="inline-block text-sm font-medium text-foreground underline underline-offset-4 hover:text-yellow-600 dark:hover:text-yellow-400"
          >
            msktehrai@gmail.com
          </a>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-yellow-600 dark:text-yellow-400" />
        <p>
          <strong className="text-foreground">Expected response time:</strong>{" "}
          We aim to reply to all general inquiries within 1&ndash;2 business
          days, and security disclosures within 24 hours.
        </p>
      </div>
    </div>
  );
}
