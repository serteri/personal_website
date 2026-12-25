# Free website audit: setup, limits and OpenClaw integration

The audit is off unless `WEBSITE_AUDIT_ENABLED=true`. While off, `/website-audit` and `/api/audit*` return 404.

## Turning it on (in this order)

1. **Database.** Run `prisma/migrations/20261227000000_website_audit/migration.sql` in the Neon SQL Editor. It only adds tables.
2. **PageSpeed key.** In Google Cloud, enable "PageSpeed Insights API" and create an API key restricted to that API. Without a key the report has no speed scores.
3. **Turnstile.** In Cloudflare, create a free Turnstile widget for `altiqdesign.com` and `www.altiqdesign.com`. Without it no audit can be submitted.
4. **Vercel environment variables** (project `personal-website-dv6z`), then redeploy:

| Variable | Purpose | Default |
| --- | --- | --- |
| `WEBSITE_AUDIT_ENABLED` | Feature flag | off |
| `PAGESPEED_API_KEY` | PageSpeed Insights | none |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Bot protection | none |
| `AUDIT_IP_SALT` | Long random string for hashing addresses | `AUTH_SECRET` |
| `AUDIT_DAILY_LIMIT` / `AUDIT_IP_DAILY_LIMIT` | New audits per day, total / per visitor | 200 / 5 |
| `AUDIT_CACHE_HOURS` | Reuse a complete report | 24 |
| `AUDIT_AI_ENABLED` | Haiku summary (paid API) | off |

Contact requests are emailed with the existing `RESEND_API_KEY` to `ADMIN_NOTIFY_EMAIL`, and are always saved in `AuditLead`.

## Why three tables

| Table | Why it is needed | Why not without it | Kept |
| --- | --- | --- | --- |
| `AuditRun` | Holds a job's result so the page can collect it, caches repeat audits and stops the same address being audited twice at once (unique `activeKey`) | Each request may reach a different server instance, so memory is not shared | 30 days |
| `AuditCounter` | Daily per-visitor and global limits, counted atomically | An in-memory limiter resets on restart and counts per instance | 2 days |
| `AuditLead` | A visitor's request and the consent wording they agreed to | Email alone can be lost if Resend is down, and leaves no consent record | Until you delete it |

Old rows are deleted after each new audit.

## Limits and timeouts

One page, up to 20 internal links and 10 files, five redirects, 2 MB per response (500 KB robots.txt, 200 KB sitemap), 10 s per request,
90 s per audit, 120 s route limit (`maxDuration`), 10 s for the optional summary. A repeat of a complete audit within the cache period uses no quota.
Three contact requests per visitor and 30 in total per day.

## Vercel

The project is on Pro. With fluid compute, Vercel's published default maximum duration is 300 s and Pro allows up to 800 s, so 120 s fits.
**Not verified:** the project's own function settings (fluid compute, region, duration overrides). Check Project → Settings → Functions.

## What it does not do

No browser is run, so overflow, navigation, layout and above-the-fold checks are reported as "not checked". Contact checks are skipped when the
page's text is rendered by JavaScript. Only server HTML is read.

## OpenClaw integration (not changed in this work)

The installed workflow is left as it is. When wanted:

1. `lib/audit` has no Next.js imports. `runAudit(url, { pageSpeed })` returns the `AuditReport` in `lib/audit/types.ts`, so a script can import it directly
   (Node 22 with `--experimental-strip-types`, plus `scripts/seo-monitor/monitor.mjs`). This avoids the public API, its bot check and its limits.
2. Copy `lib/audit` and `scripts/seo-monitor/monitor.mjs` next to the lead-gen scripts.
3. Dry run: audit the same candidates both ways and compare before switching.
4. Give the model only `confirmed` findings. A person reviews every draft, and check each send against the Spam Act 2003.
5. Keep the old scripts so you can switch back.
