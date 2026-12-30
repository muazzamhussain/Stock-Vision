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
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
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
    from: `"Stock Vision" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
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
    from: `"Stock Vision News" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
    to: email,
    subject: `Market News Summary Today - ${date}`,
    text: `Today's market news summary from Stock Vision`,
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};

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

  const htmlTemplate = PRICE_ALERT_EMAIL_TEMPLATE.replaceAll(
    "{{symbol}}",
    symbol,
  )
    .replaceAll("{{company}}", company)
    .replaceAll("{{currentPrice}}", currentPrice)
    .replaceAll("{{targetPrice}}", targetPrice)
    .replaceAll("{{condition}}", condition)
    .replaceAll("{{stockUrl}}", stockUrl)
    .replaceAll("{{unsubscribeUrl}}", unsubscribeUrl)
    .replaceAll("{{appUrl}}", appUrl);

  const mailOptions = {
    from: `"Stock Vision" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
    to: email,
    subject: `Price Alert: ${symbol} has hit your target price`,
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
    from: `"Stock Vision" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
    to: email,
    subject: "Reset your Stock Vision password",
    text: `We received a request to reset your Stock Vision password.\n\nClick the link below to set a new password (valid for 1 hour):\n${resetUrl}\n\nIf you didn't request this, please ignore this email.`,
    html: htmlTemplate,
  };

  await transporter.sendMail(mailOptions);
};

export const sendOtpEmail = async ({
  email,
  code,
  purpose,
}: {
  email: string;
  code: string;
  purpose: "signup" | "change_email";
}) => {
  const heading =
    purpose === "signup"
      ? "Verify your Stock Vision email"
      : "Confirm your new email address";
  const subtitle =
    purpose === "signup"
      ? "Enter this 6-digit code to finish creating your account."
      : "Enter this 6-digit code to confirm your email address change.";

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#050505;color:#CCDADC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#141414;border:1px solid #30333A;border-top:3px solid #FDD458;border-radius:12px;padding:32px;text-align:center;">
    <h1 style="margin:0 0 8px;color:#FDD458;font-size:22px;font-weight:700;">${heading}</h1>
    <p style="margin:0 0 24px;color:#9095A1;font-size:14px;line-height:1.5;">${subtitle}</p>
    <div style="display:inline-block;padding:16px 32px;background:#1a1d23;border:1px solid #FDD458;border-radius:10px;font-size:32px;font-weight:800;letter-spacing:8px;color:#ffffff;font-variant-numeric:tabular-nums;">
      ${code}
    </div>
    <p style="margin:24px 0 0;color:#9095A1;font-size:12px;line-height:1.5;">
      This code expires in <strong style="color:#FDD458;">10 minutes</strong>. If you didn&apos;t request this, you can safely ignore this email.
    </p>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: `"Stock Vision" <${process.env.NODEMAILER_EMAIL || "support@stockvision.app"}>`,
    to: email,
    subject: `${code} is your Stock Vision verification code`,
    text: `${heading}. Your verification code is ${code}. It expires in 10 minutes.`,
    html,
  });
};
