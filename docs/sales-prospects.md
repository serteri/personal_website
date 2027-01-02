# Sales Prospects and the OpenClaw connection

Admin page: `/admin/prospects`. The panel never sends email.

## Deployment (needs the owner's approval; nothing here has been run on production)

Vercel builds do **not** run migrations, and `prisma/schema.prisma` already differs from the migration history
(`Booking.id` type, the `contacts` table). So do **not** run `prisma migrate deploy` or `db push` against production.
Apply the SQL by hand in the Neon SQL Editor.

1. In Neon, create a branch of the production database (this is the backup).
2. Run `prisma/checks/count-rows.sql` before and after steps 3 and 4 (live traffic can add rows; none should disappear).
   Then run `prisma/checks/verify-schema.sql` and keep the output. `WidgetLead.preferredTime = false` confirms the
   suspected cause of the `/admin/widgets` error. If it is `true`, the cause is something else: open the Vercel
   function log for `/admin/widgets` and find the Prisma error before going further.
3. Run `prisma/migrations/20270101000000_widget_lead_repair/migration.sql` (safe to repeat), then reload `/admin/widgets`.
4. Run `prisma/migrations/20270101000100_sales_prospects/migration.sql` **before** merging. It only adds tables.
5. In the Vercel project that serves www.altiqdesign.com, add `OPENCLAW_INGEST_KEY` (`openssl rand -hex 32`).
6. Merge, then check `/admin`, `/admin/widgets` (create, edit, embed, one test chat) and `/admin/prospects`.

Rollback: redeploy the previous build. The new tables and column can stay.

## Connecting the runner

The OpenClaw machine needs only `OPENCLAW_INGEST_KEY`, stored as an environment variable, never in a prompt or a file
in Git. Copy `scripts/openclaw/sync.mjs` to it. Order within a run:

1. `node sync.mjs --status`. Do not draft for any business whose `name:`, `domain:` or `email:` key is in `suppressed`.
   If this call fails, save no new drafts.
2. Research, draft (Category A and B only), save Gmail drafts, update the local pipeline.
3. `node sync.mjs results.json`. Exit code 1 means not synchronised: keep the file and drafts, say so in the report,
   re-send later (the same `runId` is imported once).
4. Send the internal report. From the response use `items[]` (outcome, category, draftStored, eligibility, warnings),
   `adminUrl`, and the run's own costs. Items with `outcome: "suppressed"` need their Gmail draft removed by a person.

Payload: see `tests/prospects/fixtures/run.json` and `lib/prospects/core.ts` (`importSchema`). Unknown fields are
rejected. Leave anything unknown out; do not guess. `restrictions.found` is `false` only if the site was checked.

## The six existing prospects

Their research and Gmail drafts are not in this repository. On the OpenClaw machine, write them into one payload
(`runId` such as `legacy-import-1`), with the corrected draft text, `gmailStatus: "SAVED"` and the existing
`gmailDraftId`. Omit `assessment` where none was done. Then `--check`, then send. The import cannot create, change or
send a Gmail draft, and every record arrives on HOLD.

## Rules enforced by the panel

- The import never sets approval, consent or Do Not Contact removal.
- Any change to recipient, best-fit service, proposed solution, subject, body, address source or restriction check
  puts an approved prospect back on HOLD. This includes small rewording.
- Do Not Contact is stored by company name, domain and email. A different business with the same name is also blocked;
  remove the mark on the original to release it.
- Inferred consent can be approved only with the address's source page and a completed "no restriction" check.

## Tests

`npm run test:prospects`. The database tests also need `PROSPECTS_TEST_DATABASE_URL` pointing at a scratch database on
localhost (they delete rows) with the migrations applied; without it they are skipped.
