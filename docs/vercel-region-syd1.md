# Moving Vercel functions to Sydney (`syd1`)

**Not applied. Needs approval.** Neon is in AWS `ap-southeast-2` (Sydney); production functions run in `iad1` (Washington, D.C.), so every database query crosses the Pacific.

## Recommendation

- One region, `syd1`. More regions would run code far from the single database.
- Set it in **project settings** of `personal-website-dv6z` only, not in `vercel.json`.

| | Project settings (recommended) | `vercel.json` `"regions": ["syd1"]` |
| --- | --- | --- |
| Affects | the one project | every Vercel project built from this repository (three today) |
| Precedence | used when the repository says nothing | overrides project settings |
| Review and history | not in Git | in Git |

The repository has no `vercel.json` and no `preferredRegion`, so the dashboard setting will take effect. No code, environment variable, domain or database change is needed.

A region setting applies only to **new** deployments. After you save it, the next deployment from any cause (including a merge to `main`) uses it. So save it only when you are ready to redeploy and test.

## Impact

The round-trip figures behind these are estimates; nothing was measured.

| Area | Effect |
| --- | --- |
| Booking, reschedule, cancel | Faster: several queries and a serializable transaction now run beside the database. Google Calendar and email calls may each take slightly longer |
| Sign-in (magic link, NextAuth), admin, dashboard | Faster database reads. Sessions, cookies and URLs are unchanged |
| Retell call webhooks | `call_ended` / `call_analyzed` do several queries: faster. `call_inbound` (before a call is answered) gains distance from Retell (assumed US) and loses it to the database: about even. It lets the call through if it errors |
| Starting a web demo call | Database faster; one request to Retell crosses the Pacific |
| Email (Resend) | Each send may take a few hundred ms longer. The call-summary send has a 5 s timeout, well above that |
| Stripe checkout, portal, webhooks; chat (Anthropic/OpenAI) | A little more network time per external call |
| Website audit (when on) | Australian sites are fetched from nearby; PageSpeed runs at Google either way |
| In-memory rate limits | Reset once, as on any deployment |
| Cost | Function rates rise from $0.128 to $0.18 per CPU-hour and $0.0106 to $0.0149 per GB-hour (about 40%) on a small bill |

The CDN and static pages are not affected. The other two Vercel projects stay where they are.

## Steps

Choose a quiet time, and do this separately from the audit launch so a problem has one possible cause.

1. Note the current production deployment (Deployments, marked **Current**). Check **Settings → Functions**: the region shows Washington, D.C. (`iad1`), and note whether Fluid Compute is on.
2. Record a baseline, three times, with one of your widget slugs:
   ```bash
   curl -s -o /dev/null -w "%{time_total}s\n" https://www.altiqdesign.com/api/widget/YOUR-SLUG/config
   ```
3. **Settings → Functions → Function Regions**: select Sydney (`syd1`), deselect Washington, D.C., Save.
4. **Deployments** → the current production deployment → **⋯ → Redeploy**.
5. Verify the region. The second part of the header must be `syd1`:
   ```bash
   curl -sI https://www.altiqdesign.com/api/webhooks/retell | grep -i x-vercel-id
   ```
6. Repeat step 2 and compare.
7. Test: make a booking and cancel it; sign in with a magic link; send the contact form; start a demo voice call; call the internal test agent and check the call log and summary email.
8. Watch the function logs for errors and timeouts for 24 hours, and Retell's webhook history for failed deliveries.

## Rollback

1. **Instant Rollback** to the deployment noted in step 1 (Project overview → Production Deployment → Instant Rollback). No rebuild needed.
2. Set the region back to `iad1` in Settings, so a later deployment does not move it again.
3. After a rollback Vercel **stops assigning new pushes to the production domain**. Once fixed, use **Manage** on the production tile (or Promote on a new deployment) to undo the rollback.

No data changes, so there is nothing to restore. Roll back if the header is not `syd1`, any step 7 test fails, or webhook errors rise.

## Trying it on a preview first

The setting is per project, not per environment. To try `syd1` without touching it, deploy from your computer with `vercel deploy --regions syd1`
(a preview deployment). This was not tried here. The audit's preview test does not depend on the region, so it can run as things are.
