const LOGO_URL =
  "https://res.cloudinary.com/dfivgcj3i/image/upload/v1792151998/stockvision_logo_ko2imm.png";
const DASHBOARD_PREVIEW_URL =
  "https://res.cloudinary.com/dfivgcj3i/image/upload/v1788442882/dashboard-preview_tfmfox.webp";

const PREHEADER_PAD = "&nbsp;&zwnj;".repeat(40);

interface EmailShellOptions {
  title: string;
  preheader: string;
  badgeText?: string;
  badgeColor?: string;
  badgeBg?: string;
  badgeBorder?: string;
  accentBarColor?: string;
  bodyHtml: string;
  footerNote?: string;
  includeUnsubscribe?: boolean;
  includeDisclaimer?: boolean;
}

function buildEmailShell({
  title,
  preheader,
  badgeText,
  badgeColor = "#FDD458",
  badgeBg = "#1f1b0d",
  badgeBorder = "#4d4016",
  accentBarColor = "#FDD458",
  bodyHtml,
  footerNote = "You're receiving this email from Stock Vision.",
  includeUnsubscribe = true,
  includeDisclaimer = false,
}: EmailShellOptions): string {
  const badgeHtml = badgeText
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:12px auto 0 auto;">
        <tr>
          <td align="center" bgcolor="${badgeBg}" style="background-color:${badgeBg}; border:1px solid ${badgeBorder}; border-radius:999px; padding:7px 12px; font-size:11px; line-height:1.3; font-weight:700; letter-spacing:0.7px; text-transform:uppercase; color:${badgeColor};">
            ${badgeText}
          </td>
        </tr>
      </table>`
    : "";

  const visitLink = `<a href="{{appUrl}}" class="sv-link" style="display:inline-block; padding:8px 12px; font-size:13px; line-height:1.4; color:#d7dee6; text-decoration:underline;">Visit Stock Vision</a>`;
  const unsubscribeLink = `<a href="{{unsubscribeUrl}}" class="sv-link" style="display:inline-block; padding:8px 12px; font-size:13px; line-height:1.4; color:#d7dee6; text-decoration:underline;">Unsubscribe</a>`;
  const footerLinks = includeUnsubscribe
    ? `${unsubscribeLink}<br>${visitLink}`
    : visitLink;

  const disclaimerHtml = includeDisclaimer
    ? `<p style="margin:14px 0 0 0; font-size:12px; line-height:1.55; color:#b7c0ca;">
        Informational and educational purposes only &mdash; not investment advice. Always do your own research before making financial decisions.
      </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${title}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <style type="text/css">
    body, table, td, p, a { font-family: Segoe UI, Arial, sans-serif !important; }
  </style>
  <![endif]-->
  <style type="text/css">
    body, table, td, p, a, li { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; display: block; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
    .sv-news img { max-width: 100% !important; height: auto !important; }
    .sv-news p, .sv-news li, .sv-news div, .sv-news span, .sv-news h1, .sv-news h2, .sv-news h3 { color: #eef3f6 !important; }
    .sv-news a { color: #FDD458 !important; }
    @media only screen and (max-width: 620px) {
      .sv-outer { padding: 10px 8px !important; }
      .sv-body { padding: 22px 16px 24px 16px !important; }
      .sv-footer { padding: 18px 16px 22px 16px !important; }
      .sv-title { font-size: 23px !important; line-height: 1.3 !important; }
      .sv-symbol { font-size: 28px !important; }
      .sv-metric { font-size: 32px !important; }
      .sv-otp { font-size: 28px !important; letter-spacing: 5px !important; }
      .sv-col { display: block !important; width: 100% !important; max-width: 100% !important; margin: 0 0 12px 0 !important; }
      .sv-logo { width: 116px !important; }
      .sv-link { display: block !important; padding: 10px 8px !important; }
      .sv-hero { width: 100% !important; height: auto !important; }
    }
  </style>
</head>
<body bgcolor="#08090c" style="margin:0; padding:0; background-color:#08090c; color:#eef3f6; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all; font-size:1px; line-height:1px; color:#08090c;">
    ${preheader}${PREHEADER_PAD}
  </div>
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#08090c" style="background-color:#08090c;">
    <tr>
      <td align="center" class="sv-outer" style="padding:28px 12px;">
        <!--[if mso]><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" align="center"><tr><td><![endif]-->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="width:100%; max-width:600px;">
          <tr>
            <td height="4" bgcolor="${accentBarColor}" style="height:4px; font-size:0; line-height:0; background-color:${accentBarColor};">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding:18px 16px 0 16px;">
              <a href="{{appUrl}}" style="text-decoration:none; display:inline-block;">
                <img class="sv-logo" src="${LOGO_URL}" alt="Stock Vision" width="128" align="center" style="width:128px; max-width:70%; height:auto; margin:0 auto;">
              </a>
              ${badgeHtml}
            </td>
          </tr>
          <tr>
            <td height="14" style="height:14px; font-size:0; line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" class="sv-card" bgcolor="#12141a" style="width:100%; background-color:#12141a; border:1px solid #313645; border-radius:16px; border-collapse:separate;">
                <tr>
                  <td class="sv-body" valign="top" style="padding:32px 28px 28px 28px; background-color:#12141a; word-break:break-word;">
                    ${bodyHtml}
                  </td>
                </tr>
                <tr>
                  <td class="sv-footer" align="center" bgcolor="#0c0e13" style="padding:22px 28px 24px 28px; background-color:#0c0e13; border-top:1px solid #313645; text-align:center;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 12px auto;">
                      <tr>
                        <td width="36" height="3" bgcolor="#FDD458" style="width:36px; height:3px; font-size:0; line-height:0; background-color:#FDD458;">&nbsp;</td>
                      </tr>
                    </table>
                    <p style="margin:0 0 8px 0; font-size:13px; line-height:1.5; color:#b7c0ca;">${footerNote}</p>
                    <p style="margin:0 0 8px 0; font-size:13px; line-height:1.5;">${footerLinks}</p>
                    <p style="margin:0; font-size:12px; line-height:1.5; color:#9aa3b2;">Peshawar, KP, Pakistan<br>&copy; 2026 Stock Vision</p>
                    ${disclaimerHtml}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(href: string, label: string): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    <tr>
      <td height="24" style="height:24px; font-size:0; line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td align="center" bgcolor="#FDD458" style="background-color:#FDD458; border-radius:10px;">
        <a href="${href}" class="sv-btn" style="display:block; padding:16px 20px; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size:15px; line-height:1.2; font-weight:700; color:#14120a; text-decoration:none; text-align:center;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

function eyebrow(text: string, color = "#FDD458"): string {
  return `<p style="margin:0 0 8px 0; font-size:12px; line-height:1.4; font-weight:700; letter-spacing:0.8px; text-transform:uppercase; color:${color};">${text}</p>`;
}

function detailStack(
  rows: { label: string; value: string; color?: string }[]
): string {
  const items = rows
    .map((row, index) => {
      const border =
        index < rows.length - 1 ? "border-bottom:1px solid #313645;" : "";
      return `<tr>
        <td style="padding:12px 0; ${border}">
          <p style="margin:0 0 3px 0; font-size:11px; line-height:1.3; font-weight:700; letter-spacing:0.8px; text-transform:uppercase; color:#9aa3b2;">${row.label}</p>
          <p style="margin:0; font-size:16px; line-height:1.45; font-weight:700; color:${row.color ?? "#ffffff"};">${row.value}</p>
        </td>
      </tr>`;
    })
    .join("");

  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="margin:0 0 16px 0; background-color:#1a1d27; border:1px solid #313645; border-radius:12px;">
    <tr>
      <td style="padding:4px 16px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">${items}</table>
      </td>
    </tr>
  </table>`;
}

function callout(title: string, text: string, accent = "#FDD458"): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#151821" style="background-color:#151821; border:1px solid #313645; border-left:4px solid ${accent}; border-radius:10px;">
    <tr>
      <td style="padding:14px 16px;">
        <p style="margin:0 0 4px 0; font-size:14px; line-height:1.4; font-weight:700; color:#ffffff;">${title}</p>
        <p style="margin:0; font-size:14px; line-height:1.6; color:#c5ced6;">${text}</p>
      </td>
    </tr>
  </table>`;
}

function metricCard(label: string, value: string, valueColor: string): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="background-color:#1a1d27; border:1px solid #313645; border-radius:12px;">
    <tr>
      <td align="center" style="padding:16px 10px;">
        <p style="margin:0 0 6px 0; font-size:11px; line-height:1.3; font-weight:700; letter-spacing:0.8px; text-transform:uppercase; color:#9aa3b2;">${label}</p>
        <p class="sv-metric" style="margin:0; font-size:26px; line-height:1.15; font-weight:800; color:${valueColor};">${value}</p>
      </td>
    </tr>
  </table>`;
}

function pairCards(leftHtml: string, rightHtml: string): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin:0 0 4px 0;">
    <tr>
      <td align="center" style="font-size:0; line-height:0;">
        <!--[if mso]><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"><tr><td width="248" valign="top"><![endif]-->
        <div class="sv-col" style="display:inline-block; width:100%; max-width:248px; margin:0 8px 12px 8px; vertical-align:top; font-size:15px; line-height:1.5;">
          ${leftHtml}
        </div>
        <!--[if mso]></td><td width="12"></td><td width="248" valign="top"><![endif]-->
        <div class="sv-col" style="display:inline-block; width:100%; max-width:248px; margin:0 8px 12px 8px; vertical-align:top; font-size:15px; line-height:1.5;">
          ${rightHtml}
        </div>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>`;
}

function priceHero(options: {
  kicker: string;
  kickerColor: string;
  metricLabel: string;
  metricValue: string;
  metricColor: string;
}): string {
  return `${eyebrow(options.kicker, options.kickerColor)}
    <p class="sv-symbol" style="margin:0; font-size:32px; line-height:1.15; font-weight:800; letter-spacing:0.3px; color:#ffffff;">{{symbol}}</p>
    <p style="margin:4px 0 18px 0; font-size:14px; line-height:1.45; color:#9aa3b2;">{{company}}</p>
    <p style="margin:0; font-size:12px; line-height:1.3; font-weight:700; letter-spacing:0.8px; text-transform:uppercase; color:#9aa3b2;">${options.metricLabel}</p>
    <p class="sv-metric" style="margin:4px 0 20px 0; font-size:40px; line-height:1.05; font-weight:800; color:${options.metricColor};">${options.metricValue}</p>`;
}

function featureRow(index: string, title: string, text: string, last = false): string {
  const padding = last ? "0" : "0 0 14px 0";
  return `<tr>
    <td width="40" valign="top" style="width:40px; padding:${padding};">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td width="28" align="center" bgcolor="#FDD458" style="width:28px; padding:6px 0; background-color:#FDD458; border-radius:8px; font-size:12px; line-height:1.2; font-weight:800; color:#14120a;">${index}</td>
        </tr>
      </table>
    </td>
    <td valign="top" style="padding:${padding};">
      <p style="margin:2px 0 2px 0; font-size:15px; line-height:1.4; font-weight:700; color:#ffffff;">${title}</p>
      <p style="margin:0; font-size:14px; line-height:1.5; color:#c5ced6;">${text}</p>
    </td>
  </tr>`;
}

export const WELCOME_EMAIL_TEMPLATE = buildEmailShell({
  title: "Welcome to Stock Vision",
  preheader: "Your watchlist, price alerts, and AI market insights are ready.",
  badgeText: "Welcome",
  bodyHtml: `
    ${eyebrow("Account ready")}
    <p class="sv-title" style="margin:0 0 12px 0; font-size:28px; line-height:1.25; font-weight:800; color:#FDD458;">Welcome, {{name}}</p>
    <div style="margin:0 0 18px 0; font-size:15px; line-height:1.65; color:#eef3f6;">{{intro}}</div>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="margin:0 0 4px 0; background-color:#1a1d27; border:1px solid #313645; border-radius:12px;">
      <tr>
        <td style="padding:16px;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            ${featureRow("01", "Build your watchlist", "Track the stocks and sectors that matter most to you.")}
            ${featureRow("02", "Set price and volume alerts", "Get an email when a stock reaches a level you chose.")}
            ${featureRow("03", "Read the market in one place", "Open charts, screener filters, and the daily news summary from your dashboard.", true)}
          </table>
        </td>
      </tr>
    </table>
    ${ctaButton("{{appUrl}}", "Go to Dashboard")}
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin:22px 0 0 0;">
      <tr>
        <td style="border:1px solid #313645; border-radius:12px; overflow:hidden;">
          <img class="sv-hero" src="${DASHBOARD_PREVIEW_URL}" alt="Preview of the Stock Vision dashboard" width="544" style="width:100%; max-width:544px; height:auto;">
        </td>
      </tr>
      <tr>
        <td align="center" bgcolor="#1a1d27" style="padding:10px 12px; background-color:#1a1d27; font-size:12px; line-height:1.4; color:#9aa3b2;">Your dashboard is ready</td>
      </tr>
    </table>
  `,
  footerNote: "You're receiving this because you created a Stock Vision account.",
});

export const NEWS_SUMMARY_EMAIL_TEMPLATE = buildEmailShell({
  title: "Market News Summary Today",
  preheader: "The headlines moving the markets today, in one quick read.",
  badgeText: "{{date}}",
  bodyHtml: `
    ${eyebrow("Daily brief")}
    <p class="sv-title" style="margin:0 0 8px 0; font-size:26px; line-height:1.25; font-weight:800; color:#FDD458;">Market news summary</p>
    <p style="margin:0 0 18px 0; font-size:14px; line-height:1.55; color:#9aa3b2;">The headlines moving the markets today, in one quick read.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="background-color:#1a1d27; border:1px solid #313645; border-radius:12px;">
      <tr>
        <td class="sv-news" style="padding:16px; font-size:15px; line-height:1.65; color:#eef3f6;">{{newsContent}}</td>
      </tr>
    </table>
    ${ctaButton("{{appUrl}}", "Open Stock Vision")}
  `,
  footerNote: "You're receiving this because you subscribed to Stock Vision daily news updates.",
  includeDisclaimer: true,
});

export const STOCK_ALERT_UPPER_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert: {{symbol}} Hit Upper Target",
  preheader: "{{symbol}} reached {{currentPrice}}, crossing above your target of {{targetPrice}}.",
  badgeText: "Above Target",
  badgeColor: "#6ee7b7",
  badgeBg: "#0b261d",
  badgeBorder: "#059669",
  accentBarColor: "#10b981",
  bodyHtml: `
    ${priceHero({
    kicker: "Triggered · {{timestamp}}",
    kickerColor: "#6ee7b7",
    metricLabel: "Current price",
    metricValue: "{{currentPrice}}",
    metricColor: "#3ddc97",
  })}
    ${detailStack([
    { label: "Target price", value: "{{targetPrice}}" },
    { label: "Trigger", value: "Crossed above {{targetPrice}}", color: "#3ddc97" },
  ])}
    ${callout(
    "Target reached",
    "{{symbol}} has crossed the price you set. Check the chart and your alert before you decide what to do.",
    "#E8BA40"
  )}
    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You're receiving this because you set a price alert on Stock Vision.",
  includeDisclaimer: true,
});

export const STOCK_ALERT_LOWER_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert: {{symbol}} Hit Lower Target",
  preheader: "{{symbol}} dropped to {{currentPrice}}, below your target of {{targetPrice}}.",
  badgeText: "Below Target",
  badgeColor: "#fca5a5",
  badgeBg: "#2a1012",
  badgeBorder: "#dc2626",
  accentBarColor: "#ef4444",
  bodyHtml: `
    ${priceHero({
    kicker: "Triggered · {{timestamp}}",
    kickerColor: "#fca5a5",
    metricLabel: "Current price",
    metricValue: "{{currentPrice}}",
    metricColor: "#ff8b8b",
  })}
    ${detailStack([
    { label: "Target price", value: "{{targetPrice}}" },
    { label: "Trigger", value: "Dropped below {{targetPrice}}", color: "#ff8b8b" },
  ])}
    ${callout(
    "Target reached",
    "{{symbol}} is below the price you set. Review the chart and the latest news before you decide what to do.",
    "#E8BA40"
  )}
    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You're receiving this because you set a price alert on Stock Vision.",
  includeDisclaimer: true,
});

export const VOLUME_ALERT_EMAIL_TEMPLATE = buildEmailShell({
  title: "Volume Alert: {{symbol}}",
  preheader: "Unusual trading volume detected on {{symbol}} ({{currentVolume}}M).",
  badgeText: "Volume Spike",
  badgeColor: "#c4b5fd",
  badgeBg: "#211636",
  badgeBorder: "#7c3aed",
  accentBarColor: "#7c3aed",
  bodyHtml: `
    ${priceHero({
    kicker: "Triggered · {{timestamp}}",
    kickerColor: "#c4b5fd",
    metricLabel: "Trading volume",
    metricValue: "{{currentVolume}}M",
    metricColor: "#c4b5fd",
  })}
    ${pairCards(
    metricCard("Current price", "{{currentPrice}}", "{{priceColor}}"),
    metricCard("Change", "{{changeDirection}}{{changePercent}}%", "{{priceColor}}")
  )}
    ${detailStack([
    { label: "Trigger", value: "{{alertMessage}}" },
    { label: "Average volume", value: "{{averageVolume}}M shares" },
    { label: "Spike detected", value: "{{volumeSpike}} above normal", color: "#c4b5fd" },
  ])}
    ${callout(
    "What this means",
    "High volume often means more people are trading the stock, sometimes because of news or a sharp price move. Check the chart and headlines before acting.",
    "#7c3aed"
  )}
    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You're receiving this because you set a volume alert on Stock Vision.",
  includeDisclaimer: true,
});

export const INACTIVE_USER_REMINDER_EMAIL_TEMPLATE = buildEmailShell({
  title: "We Miss You! Your Market Insights Await",
  preheader: "Your Stock Vision watchlist is still saved.",
  badgeText: "Check-In",
  bodyHtml: `
    ${eyebrow("Still saved")}
    <p class="sv-title" style="margin:0 0 12px 0; font-size:26px; line-height:1.25; font-weight:800; color:#FDD458;">Your watchlist is still here, {{name}}</p>
    <p style="margin:0 0 16px 0; font-size:15px; line-height:1.65; color:#eef3f6;">It has been a while since you opened Stock Vision. Nothing was deleted. Your watchlist and alerts are where you left them.</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="background-color:#1a1d27; border:1px solid #313645; border-left:4px solid #FDD458; border-radius:12px;">
      <tr>
        <td style="padding:16px 16px 4px 16px;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            ${featureRow("01", "Watchlist", "The stocks you saved are still on your list.")}
            ${featureRow("02", "Alerts", "The price and volume levels you set are still active.")}
            ${featureRow("03", "Dashboard", "Open it to see the latest prices and news.", true)}
          </table>
        </td>
      </tr>
    </table>
    ${ctaButton("{{appUrl}}", "Return to Dashboard")}
  `,
  footerNote: "Questions? Reply to this email or contact our support team.",
});

export const PRICE_ALERT_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert - Stock Vision",
  preheader: "{{symbol}} hit {{currentPrice}} — now {{condition}} your target of {{targetPrice}}.",
  badgeText: "Price Alert",
  bodyHtml: `
    ${eyebrow("Alert triggered")}
    <p class="sv-symbol" style="margin:0; font-size:32px; line-height:1.15; font-weight:800; color:#ffffff;">{{symbol}}</p>
    <p style="margin:4px 0 18px 0; font-size:14px; line-height:1.45; color:#9aa3b2;">{{company}}</p>
    ${pairCards(
    metricCard("Current price", "{{currentPrice}}", "#ffffff"),
    metricCard("Your target", "{{targetPrice}}", "#FDD458")
  )}
    ${callout(
    "Status",
    "The price is now <strong style=\"color:#FDD458;\">{{condition}}</strong> your target price."
  )}
    ${ctaButton("{{stockUrl}}", "View Stock Details")}
  `,
  footerNote: "You're receiving this because you configured a price alert on Stock Vision.",
  includeDisclaimer: true,
});

export const RESET_PASSWORD_EMAIL_TEMPLATE = buildEmailShell({
  title: "Reset Your Stock Vision Password",
  preheader: "Reset your password using the secure link inside. Valid for 1 hour.",
  badgeText: "Security",
  bodyHtml: `
    ${eyebrow("Account security")}
    <p class="sv-title" style="margin:0 0 10px 0; font-size:26px; line-height:1.25; font-weight:800; color:#FDD458;">Reset your password</p>
    <p style="margin:0 0 16px 0; font-size:15px; line-height:1.65; color:#eef3f6;">We received a request to reset the password for your Stock Vision account.</p>
    ${callout(
    "This link expires in 1 hour",
    "It can only be used once. After that, request a new reset from the sign-in page."
  )}
    ${ctaButton("{{resetUrl}}", "Reset Password")}
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="margin:18px 0 16px 0; background-color:#1a1d27; border:1px solid #313645; border-radius:10px; table-layout:fixed;">
      <tr>
        <td style="padding:14px 16px; word-break:break-all;">
          <p style="margin:0 0 6px 0; font-size:12px; line-height:1.45; font-weight:700; color:#9aa3b2;">Button not working? Copy this link into your browser:</p>
          <a href="{{resetUrl}}" style="font-size:12px; line-height:1.5; color:#FDD458; text-decoration:underline; word-break:break-all;">{{resetUrl}}</a>
        </td>
      </tr>
    </table>
    ${callout(
    "Didn't request this?",
    "You can ignore this email. Your password will stay the same."
  )}
  `,
  footerNote: "This is an automated security email from Stock Vision.",
  includeUnsubscribe: false,
});

export const OTP_EMAIL_TEMPLATE = buildEmailShell({
  title: "Verify Your Email - Stock Vision",
  preheader: "Your 6-digit verification code is {{otp}}. Valid for 10 minutes.",
  badgeText: "Verification",
  bodyHtml: `
    ${eyebrow("Email verification")}
    <p class="sv-title" style="margin:0 0 10px 0; font-size:26px; line-height:1.25; font-weight:800; color:#FDD458;">Verify your email</p>
    <p style="margin:0 0 18px 0; font-size:15px; line-height:1.65; color:#eef3f6;">{{purposeText}} Enter this 6-digit code:</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#1a1d27" style="margin:0 0 14px 0; background-color:#1a1d27; border:1px solid #FDD458; border-radius:12px;">
      <tr>
        <td align="center" style="padding:22px 12px;">
          <p style="margin:0 0 8px 0; font-size:11px; line-height:1.3; font-weight:700; letter-spacing:0.9px; text-transform:uppercase; color:#9aa3b2;">One-time code</p>
          <p class="sv-otp" style="margin:0; font-size:34px; line-height:1.2; font-weight:800; letter-spacing:8px; color:#FDD458; font-family:Consolas, 'SFMono-Regular', 'Liberation Mono', Menlo, monospace;">{{otp}}</p>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 16px 0; font-size:14px; line-height:1.55; color:#9aa3b2;">This code expires in <strong style="color:#eef3f6;">10 minutes</strong> and can only be used once.</p>
    ${callout(
    "Didn't request this code?",
    "Ignore this email. Never share the code with anyone, including someone claiming to be Stock Vision."
  )}
  `,
  footerNote: "This is an automated verification email from Stock Vision.",
  includeUnsubscribe: false,
});