# Search Console integration (read-only): architecture

Status: **design only**. Nothing here is implemented, no credentials exist and no Search Console data has been seen.

## Flow

```
cron / OpenClaw (weekly)
  → scripts/search-console/fetch.mjs     (to be written; GET data, no model)
  → <state dir>/gsc/YYYY-MM-DD.json       (raw rows, outside the repository)
  → compare with the previous snapshot    (deterministic thresholds)
  → short report for a person             (a model is optional, and only when something moved)
```

It runs on the machine that runs the monitor, not in the website or on Vercel. It never writes to Google, the
repository or the database.

## One-time configuration (site owner)

1. **Property.** In Search Console add a *Domain* property `altiqdesign.com` and verify it with the DNS TXT
   record Google shows. Submit `https://www.altiqdesign.com/sitemap.xml`.
2. **Google Cloud project.** Create one, enable *Google Search Console API*.
3. **Service account.** Create it with no project roles. Create a JSON key.
4. **Access.** In Search Console → Settings → Users and permissions, add the service account's e-mail address
   as a **Restricted** user. It needs no other permission.
5. **Key storage.** Save the JSON key outside the repository, readable only by the user that runs the job
   (`chmod 600`). Never paste it into chat, an issue or Vercel. `.gitignore` excludes `*service-account*.json`
   as a backstop only.
6. **Environment of the job:**

| Variable | Example | Meaning |
| --- | --- | --- |
| `GSC_KEY_FILE` | `/home/you/.config/altiq/gsc-service-account.json` | Path to the key |
| `GSC_SITE_URL` | `sc-domain:altiqdesign.com` | Property id |
| `GSC_STATE_DIR` | `/home/you/.local/state/altiq-seo/gsc` | Snapshots |

## API use

- OAuth scope: `https://www.googleapis.com/auth/webmasters.readonly` only.
- Auth: sign an RS256 JWT with the key and exchange it for a short-lived token (Google's service-account flow;
  `node:crypto` is enough, or use `google-auth-library`).
- Data: `POST https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query` (URL-encode
  `siteUrl`). Dimensions `query`, `page`, `date`; `rowLimit` with `startRow` to page; final data only (the default).
- Optional: URL Inspection (`https://searchconsole.googleapis.com/v1/urlInspection/index:inspect`) for index
  status of sitemap URLs.
- Published limits (checked December 2026): Search Analytics 1,200 queries/minute per site; URL Inspection
  2,000/day per site. This job needs a handful of calls a week.
  See <https://developers.google.com/webmaster-tools/limits>.

## Snapshot and report

Fetch the last 28 complete days, ending 3 days ago, and the 28 days before. Report:

| Signal | Definition (starting thresholds, tune after real data) |
| --- | --- |
| Branded / non-branded | Query contains `altiq` = branded |
| Opportunities | Average position 5–20 with at least 50 impressions |
| Weak snippets | Position 1–5, at least 100 impressions, CTR under 2% |
| Drops | Page clicks or impressions down more than 30% with a base of at least 30 |
| Cannibalisation | Two or more pages each with at least 20% of a query's impressions |

Rows Google withholds for privacy mean query totals will not add up to page totals. With little traffic, most
thresholds will return nothing; the report should say so rather than lower them.

## Failure handling

Exit codes as in the technical monitor (`0` nothing, `1` report, `2` failed). Never overwrite a snapshot with an
empty or failed response. Do not log tokens or the key.

## Decision this feeds

Homepage metadata stays as it is until this data shows which queries the homepage and
`/services/conversion-websites` each receive.
