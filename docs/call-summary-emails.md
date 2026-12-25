# Switching on call summary emails

Do the steps in order. Steps 1 to 4 change nothing that customers see. Step 5 onwards needs approval.

Menu names in Retell, Resend and Vercel can differ slightly from what is written here.

## 1. Find out which database production uses (read only)

Vercel → project **personal-website-dv6z** → Settings → Environment Variables → `DATABASE_URL`. Look only at the
host name; do not copy the value anywhere.

| Host ends in | Run the SQL in |
| --- | --- |
| `.neon.tech` | Neon Console → the project → SQL Editor, on the branch and database named in the URL |
| `.supabase.co` or `.supabase.com` | Supabase Dashboard → the project → SQL Editor |

The code suggests Neon. Then run this read-only check:

```sql
select current_user, current_database();

select to_regclass('public."Client"')            as client,
       to_regclass('public."CallLog"')           as call_log,
       to_regclass('public."MagicLinkToken"')    as magic_link,
       to_regclass('public."CallSummaryEmail"')  as summary_email;

select tablename, tableowner, rowsecurity from pg_tables where schemaname = 'public' order by 1;
```

Expected: the first three are not null and `summary_email` is null. If any of the first three is null, you are on
the wrong database or branch: stop.

**Supabase only:** if existing tables show `rowsecurity = false`, open Advisors → Security Advisor. Tables such as
`Client`, `CallLog` and `MagicLinkToken` may then be readable through the Data API with the public key. That is a
separate problem from this feature and worth fixing first.

## 2. Database migration

Run as the same database role the app connects with (the user name in `DATABASE_URL`), so that it owns the table.

```sql
BEGIN;

CREATE TABLE "CallSummaryEmail" (
    "retellCallId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'sending',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "reason" TEXT,
    "providerId" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CallSummaryEmail_pkey" PRIMARY KEY ("retellCallId")
);

ALTER TABLE "CallSummaryEmail" ENABLE ROW LEVEL SECURITY;

COMMIT;
```

Check: `select tableowner, rowsecurity from pg_tables where tablename = 'CallSummaryEmail';` returns the app's
role and `true`.

The same SQL is in `prisma/migrations/20261225000000_call_summary_email/migration.sql`. The build does not run
migrations. If `select * from "_prisma_migrations"` shows this database is managed by Prisma Migrate, also record
it, from a trusted machine with the production `DATABASE_URL`:

```bash
npx prisma migrate resolve --applied 20261225000000_call_summary_email
```

Do not run `prisma db push` or `prisma migrate dev` against production: the schema has other differences from the
migrations.

Undo: `DROP TABLE "CallSummaryEmail";` (delivery history is lost; nothing else depends on it).

## 3. Retell

**First, look for an existing sender.** In the Retell dashboard check:

- the account-level Webhooks settings, for any URL other than this app;
- each client agent's webhook URL, and any function or post-call action that sends email or SMS;
- Zapier, Make, n8n or similar accounts that hold your Retell key.

If something already emails clients, either remove it for those agents when you switch this on, or leave
`CALL_SUMMARY_EMAILS_ENABLED` off.

**Then, for every paying client's agent** (not the public demo agents):

1. Webhook settings → Agent Level Webhook URL: `https://www.altiqdesign.com/api/webhooks/retell`. Use `www`; the
   bare domain redirects. An agent-level URL replaces the account-level one for that agent.
2. Webhook events: include `call_ended` and `call_analyzed` (both are on by default). Timeout: leave at 10 seconds.
3. Post-Call Data Extraction: add these fields, with exactly these names.

| Name | Type | Description to give the model |
| --- | --- | --- |
| `caller_name` | Text | The caller's name. Empty if not given. |
| `callback_number` | Text | The number the caller asked to be called back on. Empty if not given. |
| `suburb` | Text | The suburb or address of the job. Empty if not given. |
| `job_description` | Text | What the caller needs, in one or two sentences. |
| `urgency` | Selector: Urgent, Soon, Routine | How soon the caller needs help. |
| `is_emergency` | Boolean | True only for danger to people or property right now. |

4. Data storage setting: must keep call analysis (not "basic attributes only").
5. Publish the agent and make sure the phone number uses the published version.
6. Leave the phone number's inbound webhook as it is (it enforces the pilot minute limit).

The webhook signature is checked with `RETELL_API_KEY`, so that must be the key Retell marks for webhooks.

## 4. Resend sender

1. Resend → Domains. If `altiqdesign.com` (or a subdomain) already shows **Verified**, skip to step 4.
2. Otherwise add the domain and copy the records shown into your DNS provider exactly: a DKIM `TXT` at
   `resend._domainkey`, and an `MX` and SPF `TXT` at `send`. Do not change the root `MX` records that receive your
   mail.
3. Press Verify. It often takes minutes, sometimes hours. A DMARC record (`_dmarc` TXT, `v=DMARC1; p=none;`) is
   recommended if you have none.
4. Choose the sender, for example `ALTIQDESIGN <notifications@altiqdesign.com>`. It goes in `AUTH_EMAIL_FROM`,
   which also sends login links, booking and demo emails. If it already holds a verified address, keep it.
5. Check your plan's limits. The free plan allows 100 emails a day across everything, and each call adds one.

## 5. Merge (needs approval)

Merging PR #6 deploys the page changes and the email code, with emails off.

## 6. Vercel environment variables

Project **personal-website-dv6z** (it serves the domain) → Settings → Environment Variables.

| Name | Value | Note |
| --- | --- | --- |
| `CALL_SUMMARY_EMAILS_ENABLED` | `true` | **New.** Environment: **Production only**. Add it last. |
| `AUTH_EMAIL_FROM` | the verified sender | Check or set |
| `RESEND_API_KEY` | existing | Check it is set; do not change |
| `RETELL_API_KEY` | existing | Check it is set; do not change |
| `DATABASE_URL` | existing | Must be the database from step 2 |
| `AUTH_SECRET` | existing | Login links and sessions need it |
| `NEXT_PUBLIC_SITE_URL` | `https://www.altiqdesign.com` | Used in the dashboard link |

Do not add the new variable to the `personal-website` or `personal-website-fpss` projects, or to Preview.
Redeploy production afterwards: a new variable only applies to new deployments.

Rollback: set it to `false` and redeploy.

## 7. Client onboarding (each client)

1. The client's account email is the one used at Stripe checkout. Summaries go only there; there is no separate
   notification address. Confirm it is the inbox they read.
2. They open `https://www.altiqdesign.com/dashboard`, request a login link and use it (valid 15 minutes). Until
   they do, their calls are recorded as `skipped` and are not sent later.
3. Set `retellAgentId` on their `Client` row to their own agent.
4. Set up call forwarding and make a test call with them. Ask them to check spam.
5. Agree what callers are told: that they are speaking to an AI, whether the call is recorded, and that details are
   passed to the business. Get this checked for Queensland recording and privacy rules; it has not been.

Who would receive nothing today (read only):

```sql
select c."businessName",
       c."retellAgentId" is not null as has_agent,
       exists (select 1 from "MagicLinkToken" m where m.email = c.email and m."usedAt" is not null) as has_logged_in
from "Client" c
where c.status = 'ACTIVE';
```

## 8. Production test (after approval)

Use a copy of an agent for testing, with the settings from step 3, and an inbox you control. These statements write
to production.

```sql
insert into "Client" (id, email, "businessName", "stripeCustomerId", "retellAgentId", plan,
                      "monthlyMinuteLimit", "currentPeriodStart", "currentPeriodEnd", "updatedAt")
values ('internal-test', 'YOUR-TEST-INBOX', 'Internal Test', 'cus_internal_test', 'YOUR-TEST-AGENT-ID', 'PILOT',
        100, now(), now() + interval '30 days', now());
```

The email must be lower case. Log in once at `/dashboard` with it, then call the test agent. Expect one email
within a few minutes, the call on the dashboard, and:

```sql
select status, attempts, reason, "sentAt" from "CallSummaryEmail" order by "createdAt" desc limit 5;
```

| Result | Meaning |
| --- | --- |
| `sent` | Resend accepted it (check the inbox and Resend → Emails for delivery) |
| `skipped`, `email_not_verified` | That address has not used a login link |
| `failed`, `http_403` or `http_422` | Sender not verified or address rejected |
| `failed`, `http_429` | Sending limit reached |
| no row | Variable not on this deployment, `call_analyzed` not arriving, or table missing |

Clean up:

```sql
delete from "CallSummaryEmail" where "retellCallId" in (select "retellCallId" from "CallLog" where "clientId" = 'internal-test');
delete from "Client" where id = 'internal-test';
```

## Failure alerts

When a summary that should have gone out does not, one alert per call is emailed to `ADMIN_NOTIFY_EMAIL` (or
`NOTIFY_EMAIL`). It contains the call ID, a reason code and the time, and nothing about the caller or client.

Before deploying, run in the Neon SQL Editor:

```sql
BEGIN;
CREATE TABLE "CallSummaryAlert" (
    "retellCallId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CallSummaryAlert_pkey" PRIMARY KEY ("retellCallId")
);
ALTER TABLE "CallSummaryAlert" ENABLE ROW LEVEL SECURITY;
COMMIT;
```

Without the table, alerts are still sent and only Resend's 24-hour idempotency key prevents repeats.

| Reason | Meaning |
| --- | --- |
| `email_not_verified` | The client has never used a dashboard login link |
| `http_403`, `http_422` | Sender or recipient rejected |
| `http_429`, `http_5xx`, `TimeoutError` | Temporary; retried only if Retell redelivers the event |
| `resend_key_missing` | `RESEND_API_KEY` is not set (the alert cannot be sent either) |
| `delivery_record_error` | The database could not be read or written |
| `unexpected_error`, `call_log_mismatch` | Check the server log for this call ID |

### What alerts do not cover

- **A Resend outage, a bad API key, an unverified sender or a used-up daily quota stops the alert as well as the
  summary.** The only traces are then the `CallSummaryEmail` table and the server log
  (`Call summary alert not sent`). Check the table regularly; an independent monitor would close this gap.
- A temporary failure alerts straight away, even if a retry later succeeds.
- Nothing alerts if `call_analyzed` never arrives, if the server stops mid-send (the row stays `sending`), or while
  `CALL_SUMMARY_EMAILS_ENABLED` is off.
- Alerts are not rate limited: many failing calls mean many alerts, which count towards the Resend quota.
