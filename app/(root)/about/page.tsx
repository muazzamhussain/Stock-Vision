import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "About | Stock Vision",
  description: "About Stock Vision, our mission, and the technology powering it.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-8 text-foreground">
      <Breadcrumbs items={[{ label: "About" }]} />

      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">About Stock Vision</h1>
        <p className="text-muted-foreground">
          Built by an independent software engineering team focused on fast,
          accessible market research tools.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Our Mission</h2>
        <p className="text-muted-foreground leading-relaxed">
          Stock Vision helps retail investors and market enthusiasts cut through
          noise by combining clean watchlists, customizable price alerts, live
          charts, and concise AI-assisted news sentiment in one focused
          workspace.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Who It&apos;s For</h2>
        <p className="text-muted-foreground leading-relaxed">
          Whether you track a handful of long-term holdings or scan the market
          every morning, Stock Vision is designed to give you clear, distraction-free
          visibility without brokerage clutter.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Technology Summary</h2>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>Next.js App Router with Server Components and TypeScript strict mode.</li>
          <li>MongoDB / Mongoose for watchlists, alerts, chart configs, and sentiment caching.</li>
          <li>Better Auth for secure session management and authentication.</li>
          <li>Inngest for reliable background alert checks and daily news summaries.</li>
          <li>TradingView embedded widgets and Finnhub market data APIs.</li>
          <li>Google Gemini for automated news summarization and sentiment scoring.</li>
        </ul>
      </section>
    </article>
  );
}
