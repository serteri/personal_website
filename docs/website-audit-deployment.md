# Website audit: deployment pack

Nothing here has been run against production. Each step needs the owner's approval.

## 1. Environment variables (Vercel project `personal-website-dv6z`, Production)

| Name | Value | Required |
| --- | --- | --- |
| `PAGESPEED_API_KEY` | Google API key (section 4) | yes, or reports have no scores |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (section 5). Built into the page, so redeploy after changing it | yes |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key | yes, or every submission is refused |
| `AUDIT_IP_SALT` | 32+ random characters: `openssl rand -hex 32` | recommended |
| `WEBSITE_AUDIT_ENABLED` | `true`. Set last | yes |
| `AUDIT_DAILY_LIMIT` | default 200 | no |
| `AUDIT_IP_DAILY_LIMIT` | default 5 | no |
| `AUDIT_CACHE_HOURS` | default 24 | no |
| `AUDIT_AI_ENABLED` | leave unset (Haiku off) | no |

Already needed by the site and reused here: `DATABASE_URL`, `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL`. `ANTHROPIC_API_KEY` is used only if `AUDIT_AI_ENABLED=true`.

## 2. Migration SQL (Neon SQL Editor)

Adds three tables and changes no existing one.

```sql
-- CreateTable: audit results. Serves as the result store, the cache and the de-duplication lock.
CREATE TABLE "AuditRun" (
    "id" TEXT NOT NULL,
    "urlKey" TEXT NOT NULL,
    "activeKey" TEXT,
    "status" TEXT NOT NULL DEFAULT 'running',
    "report" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "AuditRun_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AuditRun_activeKey_key" ON "AuditRun"("activeKey");
CREATE INDEX "AuditRun_urlKey_createdAt_idx" ON "AuditRun"("urlKey", "createdAt");

-- CreateTable: daily limits shared by all server instances.
CREATE TABLE "AuditCounter" (
    "key" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AuditCounter_pkey" PRIMARY KEY ("key", "day")
);

-- CreateTable: contact requests, only when a visitor chooses to send one.
CREATE TABLE "AuditLead" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "wantsReport" BOOLEAN NOT NULL,
    "wantsAdvice" BOOLEAN NOT NULL,
    "wantsConsultation" BOOLEAN NOT NULL,
    "consentText" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLead_pkey" PRIMARY KEY ("id")
);

-- Only the app (the table owner) needs these tables.
ALTER TABLE "AuditRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditCounter" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLead" ENABLE ROW LEVEL SECURITY;
```

## 3. Verification queries

```sql
-- 1. three tables, row level security on
select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('AuditRun','AuditCounter','AuditLead') order by 1;
-- 2. columns
select table_name, count(*) as columns from information_schema.columns
where table_schema = 'public' and table_name in ('AuditRun','AuditCounter','AuditLead') group by 1 order by 1;
-- 3. indexes
select indexname from pg_indexes where schemaname = 'public' and tablename in ('AuditRun','AuditCounter','AuditLead') order by 1;
```

Expected: query 1 returns three rows with `relrowsecurity = t`; query 2 returns AuditCounter 3, AuditLead 10, AuditRun 7; query 3 returns five indexes
(`AuditCounter_pkey`, `AuditLead_pkey`, `AuditRun_activeKey_key`, `AuditRun_pkey`, `AuditRun_urlKey_createdAt_idx`). Verified on a local Postgres 16.

## 4. PageSpeed Insights API

1. Open https://console.cloud.google.com and pick or create a project.
2. APIs & Services → Library → "PageSpeed Insights API" → Enable.
3. APIs & Services → Credentials → Create credentials → API key.
4. Edit the key: API restrictions → only "PageSpeed Insights API". Leave application restrictions at "None" (Vercel's outgoing addresses change).
5. Check your own limit under that API's Quotas tab. Google's documentation page does not state one.

Test the key from your own computer. Do not paste it into chat or commit it.

```bash
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://www.altiqdesign.com/&strategy=mobile&key=$PAGESPEED_API_KEY" | head -c 300
```

Google plans to remove real-user (CrUX) data from this API. The audit uses only the Lighthouse lab data.

## 5. Cloudflare Turnstile (free)

1. Cloudflare dashboard → Turnstile → Add widget.
2. Name "Altiq website audit". Hostnames: `altiqdesign.com`, `www.altiqdesign.com`. Mode: Managed.
3. Create, then copy the site key and secret key into Vercel.

The free plan allows 20 widgets and 10 hostnames per widget.

## 6. Isolated preview environment, step by step

Only Preview settings for the branch `claude/website-audit-engine` change. Production variables, the production database and the flag stay as they are.

### A. Neon: a separate database
1. https://console.neon.tech → your project → **Branches** → **New branch**. Name `audit-test`, parent your production branch, and choose **Schema only** (a Neon beta),
   so no customer data is copied. If it is not offered, stop and ask before copying data.
2. Select `audit-test` → **SQL Editor**. Confirm the branch selector says `audit-test`, then run section 2, then section 3.
3. **Connect** → pick `audit-test` → copy the connection string. Its host must differ from your production host.

### B. Google PageSpeed key
Follow section 4. Make a key just for testing, so you can delete it without touching the production one.

### C. Turnstile
No widget is needed yet. Cloudflare's test keys (below) work on any address.

### D. Vercel: variables for this branch only
0. In **Settings → Environment Variables**, look at `DATABASE_URL`. If it is ticked for Preview, previews currently use production data, so the override below must be saved first.
1. https://vercel.com → project `personal-website-dv6z` → **Settings** → **Environment Variables**.
2. For each row: choose environment **Preview** only, then select the git branch `claude/website-audit-engine`.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the `audit-test` connection string (add this first) |
| `PAGESPEED_API_KEY` | the test key |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | `1x00000000000000000000AA` |
| `TURNSTILE_SECRET_KEY` | `1x0000000000000000000000000000000AA` |
| `AUDIT_IP_SALT` | output of `openssl rand -hex 32` |
| `ADMIN_NOTIFY_EMAIL` | your address |
| `WEBSITE_AUDIT_ENABLED` | `true` (add last) |

3. **Settings → Deployment Protection**: confirm previews require Vercel login. The test keys let every request through.
4. **Deployments** → latest one for the branch → **Redeploy**.

The preview still has any other Preview-wide keys (email, payments, voice). Test only the audit there.

### E. Test
1. Open the preview's `/`: the hero shows the audit form. Submit `altiqdesign.com`, then audit `logivisa.com` and `providershield.com.au`.
2. Compare scores with https://pagespeed.web.dev. Some run-to-run variation is normal.
3. Send one contact request. Check the email arrived and the row is in `AuditLead` **on the `audit-test` branch**.
4. Set the secret to `2x0000000000000000000000000000000AA`, redeploy: every submission must be refused.
5. Real widget: create it (section 5), add the preview's branch hostname to it, put the real keys on the branch, redeploy, and submit once from a desktop and once from a phone.
6. In the function logs, check each audit finishes well inside 120 seconds.

### F. Clean up
Delete the branch-scoped variables, the Neon branch, the test PageSpeed key and the preview hostname in Turnstile.

See [vercel-region-syd1.md](vercel-region-syd1.md) for the function region change. It is separate from the audit launch.

## 7. Operating cost estimate

Rates read from vercel.com, neon.com and developers.cloudflare.com on 25 December 2026. Usage figures are assumptions.

| Item | Rate | 10 audits a day | Worst case, 200 a day |
| --- | --- | --- | --- |
| Vercel memory (2 GB assumed; 30 s typical, 100 s worst) | $0.0106/GB-hr (iad1; $0.0149 syd1) | < $0.10/month | about $3.50/month |
| Vercel active CPU (about 2 s an audit) | $0.128/hr (iad1; $0.18 syd1) | < $0.05 | about $0.45 |
| Vercel invocations (about 35 an audit) | $0.60/million | < $0.01 | about $0.15 |
| PageSpeed API, Turnstile | free | $0 | $0 |
| Neon compute (0.25 CU) | Free: 100 CU-hours; Launch: $0.106/CU-hour | about 8 CU-hours | up to about 180 CU-hours: over Free, about $19 on Launch |
| Neon storage (about 10 KB a report, 30 days) | $0.35/GB-month on Launch | negligible | negligible |
| Haiku summary (off) | at most about $0.001 an audit if on | $0 | $0 (about $6 if on) |

Vercel charges are offset by the Pro plan's included usage credit. Check your Neon plan and usage before launch.

## 8. Deployment and rollback

The homepage redesign is already live. Each step needs approval and is checked before the next.

**Deploy**

1. Production Neon branch, SQL Editor: run section 2 inside `BEGIN; ... COMMIT;`, then section 3. First confirm none of the three tables exists.
2. Vercel `personal-website-dv6z`, **Production** scope: add `PAGESPEED_API_KEY` (a new key), `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`
   (the real widget), `AUDIT_IP_SALT` (a new value). Check `ADMIN_NOTIFY_EMAIL`, `RESEND_API_KEY` and `AUTH_EMAIL_FROM` exist. Do not add `AUDIT_AI_ENABLED` or the flag.
3. Merge the audit pull request. `/website-audit` must return 404; check booking, sign-in, contact and the AI demo.
4. Add `WEBSITE_AUDIT_ENABLED=true` (Production) and redeploy.
5. Run one audit of your own site and one contact request. Confirm the scores, the email, the `AuditLead` row and the function log.

The code refuses Cloudflare's test keys when `VERCEL_ENV` is `production`.

**Roll back**

- Fastest: Instant Rollback to the deployment from step 3, then undo the rollback later (Vercel stops publishing new pushes until you do).
- Or: remove `WEBSITE_AUDIT_ENABLED` and redeploy. Page, API, links and sitemap entry disappear and the hero returns to the call panel.
- Leave the tables in place. To remove them, export `AuditLead` first, then `DROP TABLE "AuditRun", "AuditCounter", "AuditLead";`.

## Data retention

`vercel.json` runs `/api/cron/audit-cleanup` once a day (also after every audit). Production needs `CRON_SECRET`; without it the job is refused.

| Data | Kept |
|---|---|
| Audit results (`AuditRun`) | at most 30 days |
| Scrambled IP counters (`AuditCounter`) | at most two days |
| Contact requests (`AuditLead`) | until the person asks for deletion |

Check after launch: Vercel, Settings, Cron Jobs, then Run; the log must show 200. Rolling back removes the job until the newer deployment is restored.

## Vercel limits (verified) and settings to check

With fluid compute, Pro has a 300 s default and 800 s maximum duration and up to 4 GB memory, so this route's 120 s fits.
Production functions currently run in `iad1` (US East), seen in the `x-vercel-id` response header. The Neon database is in `ap-southeast-2` (Sydney).
**Not verified** (dashboard only): that fluid compute is on, and the memory size.
