# Stock Vision — Operations Runbook

## 1. Environment Variables

Validate all required environment variables via `lib/env.ts` before deploying:

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `BETTER_AUTH_SECRET` | Yes | Signing secret for Better Auth sessions (min 16 chars) |
| `BETTER_AUTH_URL` | Yes | Canonical public URL (e.g. `https://stockvision.app`) |
| `FINNHUB_API_KEY` | Yes* | Server-side Finnhub API key (`*` or `NEXT_PUBLIC_FINNHUB_API_KEY`) |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for sentiment and news summaries |
| `NODEMAILER_EMAIL` / `NODEMAILER_PASSWORD` | Optional | SMTP credentials for transactional email |
| `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` | Optional | Inngest production credentials |
| `ADMIN_EMAILS` | Optional | Comma-separated allowlist for `/admin/*` console |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional | Distributed rate limiting (falls back to in-memory) |
| `EMAIL_WEBHOOK_SECRET` | Optional | HMAC-SHA256 secret for `/api/email-webhook` bounce verification |
| `NEXT_PUBLIC_APP_URL` | Optional | Base URL used in email alert links |

## 2. Deployment Steps

1. Run `npm ci && npm run lint && npx tsc --noEmit && npm test && npm run build`.
2. Ensure all required environment variables are set in your hosting provider.
3. Deploy the Next.js build (`output: 'standalone'` is enabled in `next.config.ts`).
4. Verify `/api/health` returns `{ ok: true, db: "ok" }`.
5. Verify security headers with `curl -I https://<your-domain>`.
6. Confirm Inngest endpoint `/api/inngest` is synced in the Inngest dashboard.

## 3. Rotating Secrets

- **BETTER_AUTH_SECRET**: Update in hosting env vars and redeploy. Existing user sessions will be invalidated and users will sign in again.
- **FINNHUB_API_KEY / GEMINI_API_KEY**: Rotate in the provider dashboard, update env var, redeploy, and verify `/api/stock-quote?symbol=AAPL`.
- **EMAIL_WEBHOOK_SECRET**: Rotate in both the email provider webhook config and hosting env vars.
- **MONGODB_URI**: Create a new database user in Atlas, update env var, redeploy, verify `/api/health`, then revoke the old user.

## 4. Inspecting Inngest Runs

1. Open the Inngest dashboard (or local dev server when `INNGEST_DEV=1`).
2. Check functions: `sendSignUpEmail`, `daily-news-summary`, `check-price-alerts`, `analyze-sentiment`.
3. Inspect failed runs for step retry logs and rate-limit responses from Finnhub or Gemini.

## 5. Querying MongoDB for Support

- **Watchlists**: `db.watchlists.find({ userId: "<id>" })`
- **Price Alerts**: `db.pricealerts.find({ userId: "<id>" }).sort({ createdAt: -1 })`
- **Email Preferences**: `db.emailpreferences.findOne({ email: "<email>" })`
- **Admin Audit Log**: `db.adminaudits.find().sort({ createdAt: -1 }).limit(50)`

## 6. Backup Verification

Run quarterly against a staging restore cluster:

```bash
node scripts/verify-backup.mjs
```
