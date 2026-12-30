import "dotenv/config";
import { inngest } from "../lib/inngest/client";

async function main() {
  const symbol = process.argv[2]?.trim().toUpperCase();
  if (!symbol) {
    console.error("Usage: ts-node scripts/admin-trigger-sentiment.ts <SYMBOL>");
    process.exit(1);
  }

  await inngest.send({
    id: `admin-sentiment-${symbol}-${Date.now()}`,
    name: "app/sentiment.analyze",
    data: { symbol, force: true },
  });

  console.log(`Triggered sentiment analysis for ${symbol}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
