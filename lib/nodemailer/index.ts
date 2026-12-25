import nodemailer from "nodemailer";
import {
  WELCOME_EMAIL_TEMPLATE,
  NEWS_SUMMARY_EMAIL_TEMPLATE,
  PRICE_ALERT_EMAIL_TEMPLATE,
  RESET_PASSWORD_EMAIL_TEMPLATE,
} from "@/lib/nodemailer/templates";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODEMAILER_EMAIL!,
    pass: process.env.NODEMAILER_PASSWORD!,
  },
});

function getAppUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

function getUnsubscribeUrl(appUrl: string, unsubscribeToken?: string): string {
  if (!unsubscribeToken) {
    return appUrl;
  }
  return `${appUrl}/api/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
}

export const sendWelcomeEmail = async ({
  email,
  name,
  intro,
  unsubscribeToken,
}: WelcomeEmailData & { unsubscribeToken: string }) => {
  const appUrl = getAppUrl();
  const unsubscribeUrl = getUnsubscribeUrl(appUrl, unsubscribeToken);

  const htmlTemplate = WELCOME_EMAIL_TEMPLATE.replaceAll("{{name}}", name)
    .replaceAll("{{intro}}", intro)
    .replaceAll("{{appUrl}}", appUrl)
    .replaceAll("{{unsubscribeUrl}}", unsubscribeUrl);

  const mailOptions = {
    from: `"Stock Vision" <Stock Vision@muazzam.page.gd>`,
    to: email,
    subject: `Welcome to Stock Vision - your stock market toolkit is ready!`,
    text: "Thanks for joining Stock Vision",
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};

export const sendNewsSummaryEmail = async ({
  email,
  date,
  newsContent,
  unsubscribeToken,
}: {
  email: string;
  date: string;
  newsContent: string;
  unsubscribeToken: string;
}): Promise<void> => {
  const appUrl = getAppUrl();
  const unsubscribeUrl = getUnsubscribeUrl(appUrl, unsubscribeToken);

  const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE.replaceAll("{{date}}", date)
    .replaceAll("{{newsContent}}", newsContent)
    .replaceAll("{{appUrl}}", appUrl)
    .replaceAll("{{unsubscribeUrl}}", unsubscribeUrl);

  const mailOptions = {
    from: `"Stock Vision News" <Stock Vision@muazzam.page.gd>`,
    to: email,
    subject: `Market News Summary Today - ${date}`,
    text: `Today's market news summary from Stock Vision`,
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};

// Update sendAlertEmail to include unsubscribe token
export const sendAlertEmail = async ({
  email,
  symbol,
  company,
  currentPrice,
  targetPrice,
  condition,
  stockUrl,
  unsubscribeToken,
}: {
  email: string;
  symbol: string;
  company: string;
  currentPrice: string;
  targetPrice: string;
  condition: string;
  stockUrl: string;
  unsubscribeToken: string;
}) => {
  const appUrl = getAppUrl();
  const unsubscribeUrl = getUnsubscribeUrl(appUrl, unsubscribeToken);

  const htmlTemplate = PRICE_ALERT_EMAIL_TEMPLATE.replaceAll("{{symbol}}", symbol)
    .replaceAll("{{company}}", company)
    .replaceAll("{{currentPrice}}", currentPrice)
    .replaceAll("{{targetPrice}}", targetPrice)
    .replaceAll("{{condition}}", condition)
    .replaceAll("{{stockUrl}}", stockUrl)
    .replaceAll("{{unsubscribeUrl}}", unsubscribeUrl)
    .replaceAll("{{appUrl}}", appUrl);

  const mailOptions = {
    from: `"Stock Vision" <StockVision@muazzam.page.gd>`,
    to: email,
    subject: `🔔 Price Alert: ${symbol} has hit your target price`,
    text: `Your price alert for ${symbol} (${company}) has been triggered.\n\nCurrent Price: ${currentPrice}\nTarget Price: ${targetPrice}\nCondition: Price is ${condition} your target.\n\nView stock details: ${stockUrl}`,
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};

export const sendResetPasswordEmail = async ({
  email,
  resetUrl,
}: {
  email: string;
  resetUrl: string;
}) => {
  const appUrl = getAppUrl();

  const htmlTemplate = RESET_PASSWORD_EMAIL_TEMPLATE.replaceAll(
    "{{resetUrl}}",
    resetUrl,
  ).replaceAll("{{appUrl}}", appUrl);

  const mailOptions = {
    from: `"Stock Vision" <Stock Vision@muazzam.page.gd>`,
    to: email,
    subject: "Reset your Stock Vision password",
    text: `We received a request to reset your Stock Vision password.\n\nClick the link below to set a new password (valid for 1 hour):\n${resetUrl}\n\nIf you didn't request this, please ignore this email.`,
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};
