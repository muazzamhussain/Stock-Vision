import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy | Stock Vision",
  description: "How Stock Vision collects, uses, retains, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-8 text-foreground">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 30, 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">1. Data We Collect</h2>
        <p className="text-muted-foreground leading-relaxed">
          To operate Stock Vision and personalize your market tracking experience,
          we collect and store the following categories of information:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>
            <strong className="text-foreground">Account data:</strong> email
            address, display name, and authentication credentials (hashed).
          </li>
          <li>
            <strong className="text-foreground">Watchlist &amp; preferences:</strong>{" "}
            saved ticker symbols, chart configurations, notes, and email
            subscription preferences.
          </li>
          <li>
            <strong className="text-foreground">Price alert configurations:</strong>{" "}
            symbols, target prices, conditions, and trigger status.
          </li>
          <li>
            <strong className="text-foreground">AI sentiment cache:</strong>{" "}
            aggregated, non-personal sentiment scores generated from public news
            headlines.
          </li>
          <li>
            <strong className="text-foreground">Session cookies:</strong>{" "}
            essential HTTP-only cookies used solely to maintain your authenticated
            session.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">2. Purpose of Processing</h2>
        <p className="text-muted-foreground leading-relaxed">
          We use your data exclusively to authenticate your account, display your
          watchlist and charts, evaluate price alerts, deliver emails you have
          opted into (welcome emails, alert notifications, and daily news
          summaries), and maintain platform reliability and security.
        </p>
      </section>

      <section id="retention" className="space-y-3 scroll-mt-24">
        <h2 className="text-xl font-semibold">3. Retention Periods</h2>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>Account, watchlist, and alert records: retained until you delete your account or remove the items.</li>
          <li>Email preferences &amp; unsubscribe tokens: retained while your account is active or to honor opt-out requests.</li>
          <li>Sentiment cache: refreshed periodically and retained up to 30 days.</li>
          <li>Operational logs: retained for up to 30 days for debugging and security auditing.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">4. Third-Party Processors</h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Processor</th>
                <th className="px-4 py-3 font-semibold">Purpose</th>
                <th className="px-4 py-3 font-semibold">Data Shared</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Finnhub</td>
                <td className="px-4 py-3">Market quotes, search, and news</td>
                <td className="px-4 py-3">Ticker symbols (no personal data)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Inngest</td>
                <td className="px-4 py-3">Background jobs &amp; alert scheduling</td>
                <td className="px-4 py-3">Job payloads (user ID, email, symbol)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Nodemailer / SMTP Provider</td>
                <td className="px-4 py-3">Transactional &amp; summary emails</td>
                <td className="px-4 py-3">Recipient email and message content</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Vercel Analytics</td>
                <td className="px-4 py-3">Consent-gated usage analytics</td>
                <td className="px-4 py-3">Aggregated pageview telemetry (only after consent)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Google Gemini</td>
                <td className="px-4 py-3">AI news summarization &amp; sentiment analysis</td>
                <td className="px-4 py-3">Public news headlines and onboarding preferences</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">5. Your Rights</h2>
        <p className="text-muted-foreground leading-relaxed">
          You may request access to, export of, or permanent deletion of your
          personal data at any time. You can also unsubscribe from digest and
          alert emails using the one-click unsubscribe link included in every
          email.
        </p>
      </section>

      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-xl font-semibold">6. Contact</h2>
        <p className="text-muted-foreground">
          For privacy questions or data requests, email{" "}
          <a
            href="mailto:msktehrai@gmail.com"
            className="font-medium text-foreground underline underline-offset-4 hover:text-yellow-600 dark:hover:text-yellow-400"
          >
            msktehrai@gmail.com
          </a>
          .
        </p>
      </section>
    </article>
  );
}
