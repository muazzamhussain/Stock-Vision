import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms of Service | Stock Vision",
  description: "Terms and conditions governing your use of Stock Vision.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-8 text-foreground">
      <Breadcrumbs items={[{ label: "Terms of Service" }]} />

      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 30, 2026
        </p>
      </header>

      <div className="rounded-xl border border-yellow-600/30 bg-yellow-500/10 p-5">
        <p className="font-semibold text-foreground">
          Stock Vision does not execute trades, does not provide brokerage
          services, and does not hold user funds or securities.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">1. Nature of the Service</h2>
        <p className="text-muted-foreground leading-relaxed">
          Stock Vision is an informational market-tracking platform offering
          watchlists, price alerts, embedded charts, and automated news
          sentiment summaries. We are not a registered broker-dealer, investment
          advisor, or financial institution.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">2. Acceptable Use</h2>
        <p className="text-muted-foreground leading-relaxed">
          You agree to use Stock Vision only for lawful personal or internal
          research purposes. You must not attempt to disrupt the service, bypass
          rate limits or access controls, or reverse engineer our APIs.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">3. No Scraping or Automated Extraction</h2>
        <p className="text-muted-foreground leading-relaxed">
          Automated scraping, crawling, data mining, or bulk redistribution of
          Stock Vision content, market data feeds, or sentiment outputs without
          written permission is strictly prohibited.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">4. Limitation of Liability</h2>
        <p className="text-muted-foreground leading-relaxed">
          To the maximum extent permitted by law, Stock Vision and its operators
          shall not be liable for any direct, indirect, incidental, or
          consequential damages arising from delayed quotes, missed alerts,
          inaccurate AI summaries, or investment decisions made using the
          platform.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">5. Governing Law</h2>
        <p className="text-muted-foreground leading-relaxed">
          These terms are governed by and construed in accordance with
          applicable laws without regard to conflict-of-law principles.
        </p>
      </section>
    </article>
  );
}
