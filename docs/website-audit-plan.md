# Free website audit: architecture and implementation plan

Status: for approval. Nothing here is built. Facts marked (2) come from search results or third parties, not from the
vendor's own page, and need confirming.

## 1. What can be reused

| Source | Reuse | Not reusable |
| --- | --- | --- |
| `scripts/seo-monitor/monitor.mjs` | HTML parsing (title, description, canonical, H1, robots, links), robots.txt rules, redirect walking | Its fetcher has no SSRF protection, so it must not receive public input |
| `lead-gen/fetch-candidates.mjs` | The PageSpeed mobile call and URL normalising | Places search, CSV output |
| `lib/rateLimit.ts` | Nothing for limits: it is per server instance | |

`audit-prompt.txt`, `run-biweekly-audit.ps1`, `push-drafts.mjs`, `search-cursor.json` and `audited.json` are **not in
this repository**, and the repository's `fetch-candidates.mjs` has no cursor handling, so it is probably older than the
installed one. Copies (without credentials) are needed before step 8 can be designed in detail.

## 2. Execution

One Next.js route on Vercel, no browser and no separate worker for the first version.

1. `POST /api/audit` checks the flag, bot token, limits and URL, then starts the job and returns a random job id.
2. The job runs after the response (`after()`), with an overall deadline of 90 seconds.
3. The page polls `GET /api/audit/{id}` and shows each stage. Results stay on `/website-audit`: there is no report URL
   to share, index or leak into analytics.

In parallel: **PageSpeed Insights** (mobile; performance, accessibility, SEO, best practices) and **our own fetch** of
the page, robots.txt, sitemap and up to 20 internal links (depth 1).

A browser is not needed for Lighthouse results, because Google runs it. **Horizontal overflow, navigation behaviour and
layout problems cannot be measured this way** and will be reported as "not checked". A later worker (a small container
running Playwright, or a hosted browser service) can add them; full Chromium inside the site's functions is not
recommended.

## 3. APIs and environment variables

| Variable | Purpose |
| --- | --- |
| `WEBSITE_AUDIT_ENABLED` | Feature switch for the page, API and homepage section (default off) |
| `PAGESPEED_API_KEY` | New key, restricted to the PageSpeed Insights API |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Bot protection (Cloudflare Turnstile) |
| `AUDIT_IP_SALT` | Hashing visitor addresses for limits |
| `AUDIT_DAILY_LIMIT` (200), `AUDIT_IP_DAILY_LIMIT` (5), `AUDIT_CACHE_HOURS` (24) | Limits, with proposed defaults |
| `AUDIT_AI_ENABLED` | Optional Haiku wording of recommendations (default off) |
| `ADMIN_NOTIFY_EMAIL`, `RESEND_API_KEY`, `ANTHROPIC_API_KEY` | Already in use |

Google's documentation says PageSpeed will stop returning real-user (CrUX) data at an unstated date, so the audit is
built on lab data and labels it as such.

## 4. Database

The existing Neon database; no new service. Three additive tables, applied by hand after approval.

| Table | Holds | Kept |
| --- | --- | --- |
| `AuditRun` | normalised URL without query, status, report JSON; serves as cache and de-duplication (unique in-progress URL) | 30 days |
| `AuditCounter` | hashed address or "global", day, count (atomic increment) | 2 days |
| `AuditLead` | name, email, optional phone, chosen request, consent text and time | until deleted by you |

## 5. Cost

| Audits a month | PageSpeed | Haiku, if on for every audit (estimate) | Report storage at about 50 KB each |
| --- | --- | --- | --- |
| 100 | $0 | under US$0.10 | 5 MB |
| 1,000 | $0 | about US$0.70 | 50 MB |
| 10,000 | $0 | about US$7 | 500 MB (needs shorter retention or a paid database tier) |

- Haiku 5.5 is US$0.10 per million input tokens and US$0.50 per million output tokens for prompts under 100,000
  tokens. The estimate assumes 3,000 in and 800 out.
- PageSpeed has no charge; the commonly quoted default quota is 25,000 requests a day (2). Confirm in Google Cloud.
- Turnstile has a free plan (2).
- **Hosting:** Vercel limits its Hobby plan to non-commercial use (2). A business lead tool needs Pro, listed at US$20
  per user per month (2). Function time limits (300 s on Hobby with fluid compute, more on Pro) are enough (2).
- Lead emails share Resend's quota with login, booking and call summary emails (100 a day on the free plan).

## 6. Security controls

- Only `http` and `https`, ports 80 and 443, no credentials in the URL, query and fragment discarded.
- Every hostname is resolved and **all** addresses checked against private, loopback, link-local (including cloud
  metadata), carrier-grade NAT, multicast and reserved ranges, IPv4 and IPv6 including mapped forms.
- The connection is made to the checked address (custom `lookup`), which closes DNS rebinding. IP literals are checked
  directly. Each redirect is validated again; at most 5.
- Limits: 2 MB per response, 10 s per request, 20 links, 90 s per job.
- robots.txt is respected; a disallowed page is not fetched and not sent to PageSpeed. GET and HEAD only; no forms.
- Turnstile before any work; per-address and global daily limits stored in the database.
- Errors returned to visitors are fixed messages. Keys stay on the server.
- Audited page text is untrusted: it is escaped in the dashboard and emails, and never given to a model as instructions.
- Analytics events carry no URL, email or report data.

## 7. Vercel limits and failure behaviour

- PageSpeed often takes 10 to 60 seconds; if it fails or times out, the report is delivered as partial with those
  categories marked "not checked". No score is estimated.
- A function killed mid-job leaves a running row; rows older than 2 minutes are treated as failed.
- Some sites block automated requests. That is reported, not worked around.

## 8. Shared schema and OpenClaw

`lib/audit/` holds plain TypeScript with no Next.js imports.

```ts
type Finding = { id: string; category: Category; severity: 'high' | 'medium' | 'low';
                 kind: 'confirmed' | 'recommendation'; evidence: string; why: string; fix: string };
type AuditReport = { schemaVersion: 1; auditedAt: string; url: string;
                     categories: { id: Category; status: 'complete' | 'partial' | 'not_checked'; score?: number }[];
                     findings: Finding[]; notChecked: { check: string; reason: string }[] };
```

Recommended integration: OpenClaw calls the deployed audit API with its own secret key and separate limit, so there is
one engine and nothing to install. Haiku receives only confirmed findings. Every Gmail draft is reviewed by a person;
check Australian Spam Act obligations (consent, identification, unsubscribe) before sending unsolicited email.

Migration (no changes to the Windows machine in this sprint): 1. share script copies; 2. add a dry-run step that calls
the API beside the current audit; 3. compare results for one cycle; 4. switch the draft step to the new findings;
5. keep the old scripts for rollback.

## 9. SEO and analytics

`/website-audit` targets "free website audit" and "website audit Brisbane" first, with health check, performance and
mobile analysis wording in the headings and copy. **Search volumes are not validated:** no keyword data is available,
and free audit tools aimed at Australian businesses already exist, so ranking should not be assumed.
Events: `website_audit_started`, `website_audit_completed`, `website_audit_failed`, `audit_report_requested`,
`audit_consultation_clicked`.

## 10. Order of work

1. Homepage section behind the flag (this pull request).
2. Audit pull request: safe fetcher and SSRF tests, analysers, API with limits, page and dashboard, lead form,
   analytics, mocked tests.
3. You approve: tables, keys, Vercel plan. Then a few live audits of sites you own or have permission for.
4. Turn the flag on.
