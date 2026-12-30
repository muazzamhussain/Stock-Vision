import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Financial Disclaimer | Stock Vision",
  description: "Important disclaimers regarding market data and AI sentiment analysis.",
};

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-8 text-foreground">
      <Breadcrumbs items={[{ label: "Financial Disclaimer" }]} />

      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          Financial Disclaimer
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 30, 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          Informational &amp; Educational Only
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          All content provided by Stock Vision—including stock quotes, charts,
          screener results, alerts, and daily news summaries—is strictly for
          informational and educational purposes. Nothing on this platform
          constitutes financial, investment, legal, or tax advice.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">No Investment Advice</h2>
        <p className="text-muted-foreground leading-relaxed">
          Stock Vision does not recommend buying, selling, or holding any
          security. Always consult a qualified, licensed financial advisor
          before making investment decisions.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          Past Performance &ne; Future Results
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Historical prices, technical indicators, and past market behavior do
          not guarantee future performance. Investing in equities and financial
          instruments involves risk, including the possible loss of principal.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          Automated AI Sentiment Analysis
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Sentiment scores and summaries are generated automatically by AI
          models from public news headlines. Automated outputs may be
          incomplete, outdated, biased, or inaccurate and should never be relied
          upon as the sole basis for any financial decision.
        </p>
      </section>

      <section className="space-y-3 border-t border-border pt-6">
        <h2 className="text-xl font-semibold">User Responsibility</h2>
        <p className="text-muted-foreground leading-relaxed">
          You bear full and sole responsibility for evaluating the accuracy and
          completeness of any information displayed on Stock Vision and for all
          investment choices you make.
        </p>
      </section>
    </article>
  );
}
