import { inngest } from "@/lib/inngest/client";
import {
  NEWS_SUMMARY_EMAIL_PROMPT,
  PERSONALIZED_WELCOME_EMAIL_PROMPT,
  SENTIMENT_ANALYSIS_PROMPT,
} from "@/lib/inngest/prompts";
import { sendNewsSummaryEmail, sendWelcomeEmail, sendAlertEmail } from "@/lib/nodemailer";
import { getAllUsersForNewsEmail } from "@/lib/actions/user.actions";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";
import { getNews } from "@/lib/actions/finnhub.actions";
import { getFormattedTodayDate } from "@/lib/utils";
import {
  getUntriggeredAlerts,
  markAlertTriggered,
} from "@/lib/actions/alert.actions";
import {
  getEmailPreferencesByUserId,
  getOrCreateEmailPreferences,
} from "@/lib/actions/emailPreferences.actions";
import {
  getSentimentForSymbol,
  saveSentimentResult
} from "@/lib/actions/sentiment.actions";
import { generateGeminiText } from "@/lib/ai/gemini";

import { SENTIMENT_CACHE_TTL_MS } from "@/lib/constants";
import { logger } from "@/lib/logger";
import { evaluateAlert } from "@/lib/alerts/evaluate";

const DEFAULT_WELCOME_INTRO =
  "Thanks for joining Stock Vision. You now have the tools to track markets and make smarter moves.";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function compactArticlesForPrompt(articles: MarketNewsArticle[]) {
  return articles.map((a) => ({
    headline: a.headline,
    summary: (a.summary || "").slice(0, 300),
    source: a.source,
    url: a.url,
  }));
}

function buildFallbackNewsHtml(articles: MarketNewsArticle[]): string {
  if (!articles.length) return "No market news.";
  const cards = articles
    .map(
      (a) => `<div class="dark-info-box" style="background-color: #212328; padding: 24px; margin: 20px 0; border-radius: 8px;">
  <h4 class="dark-text" style="margin: 0 0 12px 0; font-size: 18px; font-weight: 600; color: #FDD458; line-height: 1.4;">${escapeHtml(a.headline)}</h4>
  <p class="dark-text-secondary" style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #CCDADC;">${escapeHtml((a.summary || "").slice(0, 320))}</p>
  <div style="margin: 16px 0 0 0;">
    <a href="${escapeHtml(a.url)}" style="color: #FDD458; text-decoration: none; font-weight: 500; font-size: 14px;" target="_blank" rel="noopener noreferrer">Read Full Story →</a>
  </div>
</div>`,
    )
    .join("\n");

  return `<h3 class="mobile-news-title dark-text" style="margin: 30px 0 15px 0; font-size: 18px; font-weight: 600; color: #f8f9fa; line-height: 1.3;">Market Overview</h3>\n${cards}`;
}

export const sendSignUpEmail = inngest.createFunction(
  {
    id: "sign-up-email",
    retries: 1,
    triggers: [{ event: "app/user.created" }],
  },
  async ({ event, step }) => {
    const data = event.data as {
      userId: string;
      email: string;
      name: string;
      country: string;
      investmentGoals: string;
      riskTolerance: string;
      preferredIndustry: string;
    };

    const userProfile = `
- Country: ${data.country}
- Investment goals: ${data.investmentGoals}
- Risk tolerance: ${data.riskTolerance}
- Preferred industry: ${data.preferredIndustry}
`;

    const prompt = PERSONALIZED_WELCOME_EMAIL_PROMPT.replace(
      "{{userProfile}}",
      userProfile,
    );

    const introText = await step.run("generate-welcome-intro", async () => {
      try {
        const { text } = await generateGeminiText({
          prompt,
          maxOutputTokens: 256,
          temperature: 0.5,
        });
        return text || DEFAULT_WELCOME_INTRO;
      } catch (err) {
        logger.warn("Welcome intro Gemini fallback used", { error: err });
        return DEFAULT_WELCOME_INTRO;
      }
    });

    const prefs = await step.run(
      "create-email-preferences",
      async () => {
        return await getOrCreateEmailPreferences(
          data.userId,
          data.email
        );
      }
    );

    await step.run("send-welcome-email", async () => {
      return await sendWelcomeEmail({
        email: data.email,
        name: data.name,
        intro: introText,
        unsubscribeToken: prefs?.unsubscribeToken,
      });
    });

    return {
      success: true,
      message: "Welcome email sent successfully",
    };
  },
);

export const sendDailyNewsSummary = inngest.createFunction(
  {
    id: "daily-news-summary",
    retries: 1,
    concurrency: { limit: 1 },
    triggers: [{ event: "app/send.daily.news" }, { cron: "0 12 * * *" }],
  },
  async ({ step }) => {
    const users = await step.run("get-all-users", getAllUsersForNewsEmail);

    if (!users || users.length === 0)
      return { success: false, message: "No users found for news email" };

    const results = await step.run("fetch-user-news", async () => {
      const perUser: Array<{ user: User; articles: MarketNewsArticle[] }> = [];

      for (const user of users as User[]) {
        try {
          const symbols = await getWatchlistSymbolsByEmail(user.email);
          let articles = await getNews(symbols);
          articles = (articles || []).slice(0, 6);

          if (!articles || articles.length === 0) {
            articles = await getNews();
            articles = (articles || []).slice(0, 6);
          }

          perUser.push({ user, articles });
        } catch (e) {
          logger.error("daily-news: error preparing user news", { email: user.email, error: e });
          perUser.push({ user, articles: [] });
        }
      }

      return perUser;
    });

    const userNewsSummaries: { user: User; newsContent: string | null }[] = [];
    const runSummaryCache = new Map<string, string>();

    for (const { user, articles } of results) {
      if (!articles || articles.length === 0) {
        userNewsSummaries.push({ user, newsContent: "No market news." });
        continue;
      }

      const compact = compactArticlesForPrompt(articles);
      const cacheKey = compact.map((a) => a.url).join("|");
      const cachedInRun = runSummaryCache.get(cacheKey);
      if (cachedInRun) {
        userNewsSummaries.push({ user, newsContent: cachedInRun });
        continue;
      }

      try {
        const prompt = NEWS_SUMMARY_EMAIL_PROMPT.replace(
          "{{newsData}}",
          JSON.stringify(compact),
        );

        const newsContent = await step.run(
          `summarize-news-${user.email}`,
          async () => {
            try {
              const { text } = await generateGeminiText({
                prompt,
                maxOutputTokens: 2048,
                temperature: 0.4,
                cacheTtlMs: 30 * 60 * 1000,
              });
              return text || buildFallbackNewsHtml(articles);
            } catch (err) {
              logger.warn("Gemini news summary failed, using fallback HTML", {
                email: user.email,
                error: err,
              });
              return buildFallbackNewsHtml(articles);
            }
          },
        );

        runSummaryCache.set(cacheKey, newsContent);
        userNewsSummaries.push({ user, newsContent });
      } catch (e) {
        logger.error("Failed to summarize news", { email: user.email, error: e });
        userNewsSummaries.push({ user, newsContent: buildFallbackNewsHtml(articles) });
      }
    }

    await step.run("send-news-emails", async () => {
      await Promise.all(
        userNewsSummaries.map(async ({ user, newsContent }) => {
          if (!newsContent) return false;

          // Get the user's email preferences
          const prefs = await getOrCreateEmailPreferences(user.id, user.email);
          if (!prefs || !prefs.isSubscribed) return false;

          return await sendNewsSummaryEmail({
            email: user.email,
            date: getFormattedTodayDate(),
            newsContent,
            unsubscribeToken: prefs.unsubscribeToken,
          });
        }),
      );
    });

    return {
      success: true,
      message: "Daily news summary emails sent successfully",
    };
  },
);

export const checkPriceAlerts = inngest.createFunction(
  {
    id: "check-price-alerts",
    triggers: [
      { cron: "*/15 * * * *" }, // Every 15 misnute
    ],
  },
  async ({ step }) => {
    const alerts = await step.run(
      "fetch-untriggered-alerts",
      getUntriggeredAlerts,
    );

    if (!alerts || alerts.length === 0) {
      return { success: true, message: "No pending alerts to check." };
    }

    const quoteResults = await step.run("fetch-quotes", async () => {
      const results: Array<{
        alert: (typeof alerts)[number];
        currentPrice: number;
        percentChange?: number;
        volume?: number;
      }> = [];

      for (const alert of alerts) {
        try {
          const token =
            process.env.FINNHUB_API_KEY ??
            process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
          const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(alert.symbol)}&token=${token}`;
          const response = await fetch(url, { cache: "no-store" });
          const data = await response.json();

          if (data.c) {
            results.push({
              alert,
              currentPrice: data.c,
              percentChange: data.dp,
              volume: data.v,
            });
          }
        } catch (e) {
          logger.error("Failed to fetch quote for alert", { symbol: alert.symbol, error: e });
        }
      }

      return results;
    });

    // Check conditions and send emails
    const triggeredAlerts = quoteResults.filter(
      ({ alert, currentPrice, percentChange, volume }) =>
        evaluateAlert(alert, { currentPrice, percentChange, volume }),
    );

    await step.run("send-alert-emails", async () => {
      for (const { alert, currentPrice } of triggeredAlerts) {
        try {
          // Get user's email preferences for unsubscribe token
          const prefs = await getEmailPreferencesByUserId(alert.userId);

          if (prefs && prefs.isSubscribed) {
            await sendAlertEmail({
              email: prefs.email,
              symbol: alert.symbol,
              company: alert.company,
              targetPrice: String(alert.targetPrice),
              condition: alert.condition,
              currentPrice: String(currentPrice),
              stockUrl: `${process.env.NEXT_PUBLIC_APP_URL}/stocks/${alert.symbol}`,
              unsubscribeToken: prefs.unsubscribeToken,
            });
          }

          // Mark as triggered regardless of email success
          await markAlertTriggered(alert._id);
        } catch (e) {
          logger.error("Failed to process alert", { symbol: alert.symbol, error: e });
          // Still mark as triggered to avoid infinite retries
          await markAlertTriggered(alert._id);
        }
      }
    });

    return {
      success: true,
      message: `Processed ${triggeredAlerts.length} triggered alerts.`,
    };
  },
);

export const analyzeSentiment = inngest.createFunction(
  {
    id: "analyze-sentiment",
    retries: 1,
    concurrency: { limit: 2 },
    triggers: [{ event: "app/sentiment.analyze" }],
  },
  async ({ event, step }) => {
    const { symbol, force } = event.data as { symbol: string; force?: boolean };

    if (!force) {
      const existing = (await step.run("check-cached-sentiment", async () => {
        return await getSentimentForSymbol(symbol);
      })) as { analyzedAt?: string | Date } | null;

      if (
        existing?.analyzedAt &&
        Date.now() - new Date(existing.analyzedAt).getTime() < SENTIMENT_CACHE_TTL_MS
      ) {
        return {
          success: true,
          symbol,
          cached: true,
          sentiment: existing,
        };
      }
    }

    // Fetch news for the symbol
    const news = await step.run("fetch-news", async () => {
      return await getNews([symbol]);
    });

    if (!news || news.length === 0) {
      return {
        success: false,
        message: `No news found for ${symbol}`,
      };
    }

    // Extract headlines for sentiment analysis
    const headlines = news
      .slice(0, 10)
      .map((article) => `- ${article.headline}`)
      .join("\n");

    // Analyze sentiment with Gemini
    const prompt = SENTIMENT_ANALYSIS_PROMPT.replace(
      "{{newsHeadlines}}",
      headlines,
    );

    const text = await step.run("analyze-sentiment-ai", async () => {
      const res = await generateGeminiText({
        prompt,
        maxOutputTokens: 512,
        temperature: 0.2,
        responseMimeType: "application/json",
        cacheTtlMs: 30 * 60 * 1000,
      });
      return res.text;
    });

    // Parse the response
    let result;

    try {
      if (text) {
        // Try to extract JSON from the response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          result = JSON.parse(jsonMatch[0]);
        } else {
          result = JSON.parse(text);
        }
      } else {
        throw new Error("No text in response");
      }
    } catch (e) {
      logger.error("Failed to parse sentiment response", { symbol, error: e });
      // Fallback result
      result = {
        score: 5,
        label: "Neutral",
        summary: "Unable to analyze sentiment due to data limitations.",
        keyFactors: ["Limited data available"],
      };
    }

    // Validate and clean the result
    const validatedResult = {
      score: Math.min(10, Math.max(1, Math.round(result.score || 5))),
      label: ["Bullish", "Bearish", "Neutral"].includes(result.label)
        ? result.label
        : "Neutral",
      summary: result.summary || "No summary available.",
      keyFactors: Array.isArray(result.keyFactors)
        ? result.keyFactors.slice(0, 5)
        : ["No key factors available"],
    };

    // Save the result
    await step.run("save-sentiment-result", async () => {
      await saveSentimentResult(
        symbol,
        validatedResult.score,
        validatedResult.label,
        validatedResult.summary,
        validatedResult.keyFactors,
      );
    });

    return {
      success: true,
      symbol,
      sentiment: validatedResult,
    };
  },
);
