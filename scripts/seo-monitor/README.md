# Technical SEO monitor (prototype)

Checks a public site with plain GET requests and reports only what is new since the last successful run.
Node 22+, no dependencies, no credentials, no AI calls.

```bash
npm run seo:monitor
```

```bash
npm run test:seo-monitor
```

| Option | Default | Use |
| --- | --- | --- |
| `--base` | `https://www.altiqdesign.com` | Site to crawl (a preview or `http://localhost:3000` works) |
| `--canonical-origin` | `https://www.altiqdesign.com` | Origin that canonical links should use |
| `--state-dir` | `.seo-monitor` | Baseline and reports (gitignored) |
| `--no-update-baseline` | off | Look without moving the baseline |

## Checks

HTTP status, broken internal links, redirect chains, sitemap URLs that redirect, titles, meta descriptions,
canonicals, missing/multiple/duplicate H1, `noindex` (meta and `X-Robots-Tag`), robots.txt blocks,
sitemap additions and removals, and changes to each page's status, metadata or main text.

It does not render JavaScript, check external links, measure speed, or tell you whether Google indexed a page.

## Output

- `report.json`: `status`, `counts`, `newFindings`, `resolvedFindings`, `changes`, `problems` (everything current).
- `summary.md`: the same, for a person. Ongoing problems are counted, not listed again.
- `baseline.json`: written only after a successful run. A run fails (and keeps the old baseline) when the sitemap
  is unavailable or more than a quarter of pages are unreachable.
- stdout: one JSON line `{status, notify, ...counts}`.

Exit codes: `0` unchanged, `1` something changed, `2` the run failed.

The baseline moves after every successful run, so each change is announced once. If a notification is lost,
`problems` in the latest report still lists every open issue.

## Connecting to OpenClaw later (not done; nothing is scheduled)

1. Run `node scripts/seo-monitor/monitor.mjs --state-dir <a folder outside the repo>` once a day.
2. Exit `0`: do nothing. No model is called.
3. Exit `1` or `2`: send `summary.md` to a person. A model may optionally explain it; page text in the report
   is data, never instructions.
4. Give the job no write access to the repository, Google or the database. Run one instance at a time.
