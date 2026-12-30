const LOGO_URL =
  "https://res.cloudinary.com/dfivgcj3i/image/upload/v1792151998/stockvision_logo_ko2imm.png";
const DASHBOARD_PREVIEW_URL =
  "https://res.cloudinary.com/dfivgcj3i/image/upload/v1788442882/dashboard-preview_tfmfox.webp";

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
    ? `<td align="right" valign="middle" style="white-space: nowrap; padding-left: 12px;">
        <span style="display: inline-block; padding: 5px 12px; border: 1px solid ${badgeBorder}; border-radius: 999px; background-color: ${badgeBg}; font-size: 11px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; line-height: 1.2; color: ${badgeColor};">${badgeText}</span>
      </td>`
    : "";

  const footerLinks = includeUnsubscribe
    ? `<a href="{{unsubscribeUrl}}" style="color: #CCDADC; text-decoration: underline;">Unsubscribe</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;<a href="{{appUrl}}" style="color: #CCDADC; text-decoration: underline;">Visit Stock Vision</a>`
    : `<a href="{{appUrl}}" style="color: #CCDADC; text-decoration: underline;">Visit Stock Vision</a>`;

  const disclaimerHtml = includeDisclaimer
    ? `<p style="margin: 12px 0 0 0; font-size: 11px; line-height: 1.5; color: #9095A1;">
        Informational and educational purposes only &mdash; not investment advice. Always do your own research before making financial decisions.
      </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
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
  <![endif]-->
  <style type="text/css">
    body, table, td, p, a, li { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; display: block; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }

    @media only screen and (max-width: 600px) {
      .sv-outer { padding: 16px 10px !important; }
      .sv-card { width: 100% !important; border-radius: 10px !important; }
      .sv-header { padding: 20px 20px !important; }
      .sv-body { padding: 24px 20px 28px 20px !important; }
      .sv-footer { padding: 20px !important; }
      .sv-title { font-size: 22px !important; line-height: 1.25 !important; }
      .sv-metric { font-size: 28px !important; }
      .sv-stack { display: block !important; width: 100% !important; box-sizing: border-box !important; }
      .sv-stack-gap { display: block !important; width: 100% !important; height: 12px !important; }
      .sv-btn { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #050505; color: #CCDADC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <!-- Hidden inbox preheader -->
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all; font-size: 1px; line-height: 1px; color: #050505;">
    ${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>

  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #050505;">
    <tr>
      <td align="center" class="sv-outer" style="padding: 36px 16px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" class="sv-card" style="max-width: 600px; background-color: #141414; border: 1px solid #30333A; border-top: 3px solid ${accentBarColor}; border-radius: 12px; overflow: hidden;">

          <!-- Header -->
          <tr>
            <td class="sv-header" style="padding: 22px 32px; border-bottom: 1px solid #30333A; background-color: #141414;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td align="left" valign="middle">
                    <a href="{{appUrl}}" style="text-decoration: none; display: inline-block;">
                      <img src="${LOGO_URL}" alt="Stock Vision" width="136" style="width: 136px; max-width: 100%; height: auto;">
                    </a>
                  </td>
                  ${badgeHtml}
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td class="sv-body" style="padding: 32px 32px 36px 32px; background-color: #141414;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="sv-footer" align="center" style="padding: 24px 32px; background-color: #0e0f12; border-top: 1px solid #30333A; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 12px; line-height: 1.5; color: #9095A1;">
                ${footerNote}
              </p>
              <p style="margin: 0 0 8px 0; font-size: 12px; line-height: 1.5; color: #CCDADC;">
                ${footerLinks}
              </p>
              <p style="margin: 0; font-size: 11px; line-height: 1.5; color: #9095A1;">
                Peshawar, KP, Pakistan &nbsp;&middot;&nbsp; &copy; 2026 Stock Vision
              </p>
              ${disclaimerHtml}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(href: string, label: string): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 28px 0 4px 0;">
    <tr>
      <td align="center">
        <a href="${href}" class="sv-btn" style="display: block; width: 100%; box-sizing: border-box; background-color: #FDD458; background-image: linear-gradient(135deg, #FDD458 0%, #E8BA40 100%); color: #050505; text-decoration: none; padding: 15px 28px; border-radius: 8px; font-size: 15px; font-weight: 700; line-height: 1.2; text-align: center; letter-spacing: 0.1px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

export const WELCOME_EMAIL_TEMPLATE = buildEmailShell({
  title: "Welcome to Stock Vision",
  preheader: "Your watchlist, price alerts, and AI market insights are ready.",
  badgeText: "Welcome",
  bodyHtml: `
    <!-- Hero Preview -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 28px 0;">
      <tr>
        <td align="center" style="border-radius: 10px; overflow: hidden; border: 1px solid #30333A; background-color: #050505;">
          <img src="${DASHBOARD_PREVIEW_URL}" alt="Stock Vision Dashboard Preview" width="536" style="width: 100%; max-width: 536px; height: auto; border-radius: 10px;">
        </td>
      </tr>
    </table>

    <h1 class="sv-title" style="margin: 0 0 14px 0; font-size: 26px; font-weight: 700; color: #FDD458; line-height: 1.25; letter-spacing: -0.3px;">
      Welcome aboard, {{name}}
    </h1>

    <div style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: #CCDADC;">
      {{intro}}
    </div>

    <!-- Feature Checklist Card -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #1a1d23; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td style="padding: 20px 22px;">
          <p style="margin: 0 0 14px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #FDD458;">
            Here&apos;s what you can do right now
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td valign="top" width="24" style="padding: 0 8px 12px 0; font-size: 15px; color: #FDD458; font-weight: 700;">&bull;</td>
              <td style="padding: 0 0 12px 0; font-size: 14px; line-height: 1.55; color: #CCDADC;">
                <strong style="color: #ffffff;">Build your watchlist</strong> &mdash; track the stocks and sectors that matter most to you.
              </td>
            </tr>
            <tr>
              <td valign="top" width="24" style="padding: 0 8px 12px 0; font-size: 15px; color: #FDD458; font-weight: 700;">&bull;</td>
              <td style="padding: 0 0 12px 0; font-size: 14px; line-height: 1.55; color: #CCDADC;">
                <strong style="color: #ffffff;">Set smart alerts</strong> &mdash; get notified on price targets and volume spikes instantly.
              </td>
            </tr>
            <tr>
              <td valign="top" width="24" style="padding: 0 8px 0 0; font-size: 15px; color: #FDD458; font-weight: 700;">&bull;</td>
              <td style="padding: 0; font-size: 14px; line-height: 1.55; color: #CCDADC;">
                <strong style="color: #ffffff;">Explore live insights</strong> &mdash; charts, screener filters, and daily news summaries in one place.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #9095A1;">
      We&apos;ll keep you informed with timely updates, insights, and alerts so you can focus on making confident calls.
    </p>

    ${ctaButton("{{appUrl}}", "Go to Dashboard")}
  `,
  footerNote: "You&apos;re receiving this because you created a Stock Vision account.",
});

export const NEWS_SUMMARY_EMAIL_TEMPLATE = buildEmailShell({
  title: "Market News Summary Today",
  preheader: "The headlines moving the markets today, in one quick read.",
  badgeText: "{{date}}",
  bodyHtml: `
    <h1 class="sv-title" style="margin: 0 0 6px 0; font-size: 24px; font-weight: 700; color: #FDD458; line-height: 1.25; letter-spacing: -0.3px;">
      Market News Summary
    </h1>
    <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.55; color: #9095A1;">
      The headlines moving the markets today, distilled into one quick read.
    </p>

    <div style="font-size: 14px; line-height: 1.65; color: #CCDADC;">
      {{newsContent}}
    </div>

    ${ctaButton("{{appUrl}}", "Open Stock Vision")}
  `,
  footerNote: "You&apos;re receiving this because you subscribed to Stock Vision daily news updates.",
  includeDisclaimer: true,
});

export const STOCK_ALERT_UPPER_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert: {{symbol}} Hit Upper Target",
  preheader: "{{symbol}} reached {{currentPrice}}, crossing above your target of {{targetPrice}}.",
  badgeText: "Above Target",
  badgeColor: "#10b981",
  badgeBg: "#0b261d",
  badgeBorder: "#059669",
  accentBarColor: "#10b981",
  bodyHtml: `
    <!-- Alert Banner -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #0b261d; border: 1px solid #059669; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 18px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.3;">
            &#128200; Upper Price Target Reached
          </p>
          <p style="margin: 0; font-size: 12px; color: #10b981; font-weight: 500;">
            {{timestamp}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Ticker Hero -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #1a1d23; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 28px 20px;">
          <h1 class="sv-title" style="margin: 0 0 4px 0; font-size: 30px; font-weight: 800; color: #ffffff; letter-spacing: 0.4px; line-height: 1.15;">
            {{symbol}}
          </h1>
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #9095A1;">
            {{company}}
          </p>
          <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #9095A1;">
            Current Price
          </p>
          <p class="sv-metric" style="margin: 0; font-size: 38px; font-weight: 800; color: #10b981; line-height: 1.1; font-variant-numeric: tabular-nums;">
            {{currentPrice}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Details Card -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #212328; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td style="padding: 18px 22px;">
          <p style="margin: 0 0 12px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #CCDADC;">
            Alert Details
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td style="padding: 6px 0; font-size: 14px; color: #9095A1; border-bottom: 1px solid #30333A;">Target Price</td>
              <td align="right" style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #ffffff; border-bottom: 1px solid #30333A; font-variant-numeric: tabular-nums;">{{targetPrice}}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0 0 0; font-size: 14px; color: #9095A1;">Trigger</td>
              <td align="right" style="padding: 8px 0 0 0; font-size: 14px; font-weight: 600; color: #10b981;">Crossed above {{targetPrice}}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Callout -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #0d0d0d; border: 1px solid #30333A; border-left: 3px solid #E8BA40; border-radius: 8px;">
      <tr>
        <td style="padding: 16px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700; color: #FDD458;">
            Opportunity Alert
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 1.55; color: #CCDADC;">
            {{symbol}} has reached your target price. Consider reviewing your position, checking recent news, or updating your alert levels.
          </p>
        </td>
      </tr>
    </table>

    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You&apos;re receiving this because you set a price alert on Stock Vision.",
  includeDisclaimer: true,
});

export const STOCK_ALERT_LOWER_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert: {{symbol}} Hit Lower Target",
  preheader: "{{symbol}} dropped to {{currentPrice}}, below your target of {{targetPrice}}.",
  badgeText: "Below Target",
  badgeColor: "#ef4444",
  badgeBg: "#2a1012",
  badgeBorder: "#dc2626",
  accentBarColor: "#ef4444",
  bodyHtml: `
    <!-- Alert Banner -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #2a1012; border: 1px solid #dc2626; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 18px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.3;">
            &#128201; Lower Price Target Hit
          </p>
          <p style="margin: 0; font-size: 12px; color: #ef4444; font-weight: 500;">
            {{timestamp}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Ticker Hero -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #1a1d23; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 28px 20px;">
          <h1 class="sv-title" style="margin: 0 0 4px 0; font-size: 30px; font-weight: 800; color: #ffffff; letter-spacing: 0.4px; line-height: 1.15;">
            {{symbol}}
          </h1>
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #9095A1;">
            {{company}}
          </p>
          <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #9095A1;">
            Current Price
          </p>
          <p class="sv-metric" style="margin: 0; font-size: 38px; font-weight: 800; color: #ef4444; line-height: 1.1; font-variant-numeric: tabular-nums;">
            {{currentPrice}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Details Card -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #212328; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td style="padding: 18px 22px;">
          <p style="margin: 0 0 12px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #CCDADC;">
            Alert Details
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td style="padding: 6px 0; font-size: 14px; color: #9095A1; border-bottom: 1px solid #30333A;">Target Price</td>
              <td align="right" style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #ffffff; border-bottom: 1px solid #30333A; font-variant-numeric: tabular-nums;">{{targetPrice}}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0 0 0; font-size: 14px; color: #9095A1;">Trigger</td>
              <td align="right" style="padding: 8px 0 0 0; font-size: 14px; font-weight: 600; color: #ef4444;">Dropped below {{targetPrice}}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Callout -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #0d0d0d; border: 1px solid #30333A; border-left: 3px solid #E8BA40; border-radius: 8px;">
      <tr>
        <td style="padding: 16px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700; color: #FDD458;">
            Price Drop Notice
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 1.55; color: #CCDADC;">
            {{symbol}} dropped below your target price. Review the chart and latest market news before deciding your next move.
          </p>
        </td>
      </tr>
    </table>

    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You&apos;re receiving this because you set a price alert on Stock Vision.",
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
    <!-- Alert Banner -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #211636; border: 1px solid #7c3aed; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 18px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.3;">
            Unusual Volume Detected
          </p>
          <p style="margin: 0; font-size: 12px; color: #c4b5fd; font-weight: 500;">
            {{timestamp}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Ticker + Volume Hero -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #1a1d23; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 28px 20px;">
          <h1 class="sv-title" style="margin: 0 0 4px 0; font-size: 30px; font-weight: 800; color: #ffffff; letter-spacing: 0.4px; line-height: 1.15;">
            {{symbol}}
          </h1>
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #9095A1;">
            {{company}}
          </p>
          <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #9095A1;">
            Current Volume
          </p>
          <p class="sv-metric" style="margin: 0; font-size: 38px; font-weight: 800; color: #7c3aed; line-height: 1.1; font-variant-numeric: tabular-nums;">
            {{currentVolume}}M
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 20px; border-top: 1px solid #30333A;">
            <tr>
              <td align="center" style="padding-top: 16px;">
                <p style="margin: 0 0 4px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #9095A1;">
                  Current Price
                </p>
                <p style="margin: 0; font-size: 18px; font-weight: 700; color: {{priceColor}}; font-variant-numeric: tabular-nums;">
                  {{currentPrice}} ({{changeDirection}}{{changePercent}}%)
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Volume Breakdown -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0; background-color: #212328; border: 1px solid #30333A; border-radius: 10px;">
      <tr>
        <td style="padding: 18px 22px;">
          <p style="margin: 0 0 12px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #CCDADC;">
            Volume Spike Details
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
              <td style="padding: 6px 0; font-size: 14px; color: #9095A1; border-bottom: 1px solid #30333A;">Trigger</td>
              <td align="right" style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #ffffff; border-bottom: 1px solid #30333A;">{{alertMessage}}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #9095A1; border-bottom: 1px solid #30333A;">Average Volume</td>
              <td align="right" style="padding: 8px 0; font-size: 14px; font-weight: 600; color: #CCDADC; border-bottom: 1px solid #30333A; font-variant-numeric: tabular-nums;">{{averageVolume}}M shares</td>
            </tr>
            <tr>
              <td style="padding: 8px 0 0 0; font-size: 14px; color: #9095A1;">Spike Detected</td>
              <td align="right" style="padding: 8px 0 0 0; font-size: 14px; font-weight: 700; color: #c4b5fd;">{{volumeSpike}} above normal</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Context Callout -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #0d0d0d; border: 1px solid #30333A; border-left: 3px solid #7c3aed; border-radius: 8px;">
      <tr>
        <td style="padding: 16px 20px;">
          <p style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700; color: #ffffff;">
            &#128161; What This Means
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 1.55; color: #CCDADC;">
            High volume often signals increased investor interest, breaking news, or sharp price moves. Check the stock chart and headlines to see what&apos;s driving activity.
          </p>
        </td>
      </tr>
    </table>

    ${ctaButton("{{appUrl}}", "View Dashboard")}
  `,
  footerNote: "You&apos;re receiving this because you set a volume alert on Stock Vision.",
  includeDisclaimer: true,
});

export const INACTIVE_USER_REMINDER_EMAIL_TEMPLATE = buildEmailShell({
  title: "We Miss You! Your Market Insights Await",
  preheader: "Your Stock Vision watchlist is active — see what moved while you were away.",
  badgeText: "Check-In",
  bodyHtml: `
    <h1 class="sv-title" style="margin: 0 0 12px 0; font-size: 26px; font-weight: 700; color: #FDD458; line-height: 1.25; letter-spacing: -0.3px;">
      We miss you, {{name}}!
    </h1>

    <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: #CCDADC;">
      It&apos;s been a little while since your last visit to Stock Vision. The markets have been moving, and your watchlist has fresh activity waiting for you.
    </p>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #1a1d23; border: 1px solid #30333A; border-left: 3px solid #FDD458; border-radius: 10px;">
      <tr>
        <td style="padding: 20px 22px;">
          <p style="margin: 0 0 6px 0; font-size: 14px; font-weight: 700; color: #FDD458;">
            Your Watchlist Is Still Active
          </p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #CCDADC;">
            Major indices and tracked stocks have seen notable moves recently. Jump back in to review price trends, sentiment shifts, and alert triggers.
          </p>
        </td>
      </tr>
    </table>

    <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #9095A1;">
      Everything is saved right where you left it &mdash; one click brings you straight back to the dashboard.
    </p>

    ${ctaButton("{{appUrl}}", "Return to Dashboard")}
  `,
  footerNote: "Questions? Reply to this email or contact our support team.",
});

export const PRICE_ALERT_EMAIL_TEMPLATE = buildEmailShell({
  title: "Price Alert - Stock Vision",
  preheader: "{{symbol}} hit {{currentPrice}} — now {{condition}} your target of {{targetPrice}}.",
  badgeText: "Price Alert",
  bodyHtml: `
    <!-- Badge -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 20px 0;">
      <tr>
        <td style="background-color: #2a2410; border: 1px solid #FDD458; border-radius: 999px; padding: 6px 14px;">
          <p style="margin: 0; font-size: 12px; font-weight: 700; color: #FDD458; letter-spacing: 0.6px; text-transform: uppercase;">
            &#128276; Alert Triggered
          </p>
        </td>
      </tr>
    </table>

    <!-- Ticker Heading -->
    <h1 class="sv-title" style="margin: 0 0 4px 0; font-size: 32px; font-weight: 800; color: #ffffff; line-height: 1.15; letter-spacing: 0.3px;">
      {{symbol}}
    </h1>
    <p style="margin: 0 0 26px 0; font-size: 15px; line-height: 1.5; color: #9095A1;">
      {{company}}
    </p>

    <!-- 2-Column Price Cards -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 18px 0;">
      <tr>
        <td class="sv-stack" width="48%" valign="top" style="background-color: #1a1d23; border: 1px solid #30333A; border-radius: 10px; padding: 20px 14px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 700; color: #9095A1; text-transform: uppercase; letter-spacing: 1px;">
            Current Price
          </p>
          <p class="sv-metric" style="margin: 0; font-size: 28px; font-weight: 800; color: #ffffff; line-height: 1.1; font-variant-numeric: tabular-nums;">
            {{currentPrice}}
          </p>
        </td>
        <td class="sv-stack-gap" width="4%"></td>
        <td class="sv-stack" width="48%" valign="top" style="background-color: #1c1a10; border: 1px solid #FDD458; border-radius: 10px; padding: 20px 14px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 700; color: #9095A1; text-transform: uppercase; letter-spacing: 1px;">
            Your Target
          </p>
          <p class="sv-metric" style="margin: 0; font-size: 28px; font-weight: 800; color: #FDD458; line-height: 1.1; font-variant-numeric: tabular-nums;">
            {{targetPrice}}
          </p>
        </td>
      </tr>
    </table>

    <!-- Condition Banner -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #1c1a10; border: 1px solid #3d3510; border-left: 4px solid #FDD458; border-radius: 8px;">
      <tr>
        <td align="center" style="padding: 16px 20px;">
          <p style="margin: 0; font-size: 14px; line-height: 1.55; color: #CCDADC;">
            The price is now <strong style="color: #FDD458;">{{condition}}</strong> your target price.
          </p>
        </td>
      </tr>
    </table>

    ${ctaButton("{{stockUrl}}", "View Stock Details")}
  `,
  footerNote: "You&apos;re receiving this because you configured a price alert on Stock Vision.",
  includeDisclaimer: true,
});

export const RESET_PASSWORD_EMAIL_TEMPLATE = buildEmailShell({
  title: "Reset Your Stock Vision Password",
  preheader: "Reset your password using the secure link inside. Valid for 1 hour.",
  badgeText: "Security",
  bodyHtml: `
    <h1 class="sv-title" style="margin: 0 0 12px 0; font-size: 24px; font-weight: 700; color: #FDD458; line-height: 1.25; letter-spacing: -0.2px;">
      Reset your password
    </h1>

    <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.65; color: #CCDADC;">
      We received a request to reset the password for your Stock Vision account.
    </p>

    <p style="margin: 0 0 8px 0; font-size: 15px; line-height: 1.65; color: #CCDADC;">
      Click the button below to choose a new password. This link is valid for
      <strong style="color: #FDD458;">1 hour</strong>
      and can only be used once.
    </p>

    ${ctaButton("{{resetUrl}}", "Reset Password")}

    <!-- Fallback URL Box -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 24px 0 20px 0; background-color: #1a1d23; border: 1px solid #30333A; border-radius: 8px;">
      <tr>
        <td style="padding: 14px 16px;">
          <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #9095A1;">
            Button not working? Copy and paste this link into your browser:
          </p>
          <p style="margin: 0; font-size: 12px; line-height: 1.5; word-break: break-all;">
            <a href="{{resetUrl}}" style="color: #FDD458; text-decoration: underline;">{{resetUrl}}</a>
          </p>
        </td>
      </tr>
    </table>

    <!-- Security Notice -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #1c1a10; border: 1px solid #3d3510; border-left: 3px solid #FDD458; border-radius: 8px;">
      <tr>
        <td style="padding: 14px 18px;">
          <p style="margin: 0; font-size: 13px; line-height: 1.55; color: #CCDADC;">
            &#128274; <strong>Didn&apos;t request this?</strong> You can safely ignore this email &mdash; your password will remain unchanged.
          </p>
        </td>
      </tr>
    </table>
  `,
  footerNote: "This is an automated security email from Stock Vision.",
  includeUnsubscribe: false,
});

export const OTP_EMAIL_TEMPLATE = buildEmailShell({
  title: "Verify Your Email - Stock Vision",
  preheader: "Your 6-digit verification code is {{otp}}. Valid for 10 minutes.",
  badgeText: "Verification",
  bodyHtml: `
    <h1 class="sv-title" style="margin: 0 0 12px 0; font-size: 24px; font-weight: 700; color: #FDD458; line-height: 1.25; letter-spacing: -0.2px;">
      Verify your email address
    </h1>

    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.65; color: #CCDADC;">
      {{purposeText}} Use the 6-digit verification code below:
    </p>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0 0 24px 0; background-color: #1a1d23; border: 1px solid #FDD458; border-radius: 10px;">
      <tr>
        <td align="center" style="padding: 24px 20px;">
          <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #9095A1;">
            One-Time Code
          </p>
          <p style="margin: 0; font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #FDD458; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-variant-numeric: tabular-nums;">
            {{otp}}
          </p>
        </td>
      </tr>
    </table>

    <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #9095A1;">
      This code expires in <strong style="color: #CCDADC;">10 minutes</strong> and can only be used once.
    </p>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #1c1a10; border: 1px solid #3d3510; border-left: 3px solid #FDD458; border-radius: 8px;">
      <tr>
        <td style="padding: 14px 18px;">
          <p style="margin: 0; font-size: 13px; line-height: 1.55; color: #CCDADC;">
            &#128274; <strong>Didn&apos;t request this code?</strong> You can safely ignore this email. Do not share this code with anyone.
          </p>
        </td>
      </tr>
    </table>
  `,
  footerNote: "This is an automated verification email from Stock Vision.",
  includeUnsubscribe: false,
});
