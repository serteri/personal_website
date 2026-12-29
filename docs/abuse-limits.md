# Abuse limits, alerts and demo cost

All limits are in `lib/limits.ts`. Counters are rows in the existing `AuditCounter` table, shared by
every server instance. IP addresses and email addresses are stored only as keyed hashes and removed
by the daily cleanup once the day is over. Daily windows run on UTC days (they reset at 10am Brisbane).

## Rules that matter

| Endpoint | Per visitor | Site-wide per day |
|---|---|---|
| Demo link request | 3 an hour; 3 a day per email | 20 new invites |
| Voice demo call | 3 per invitation; 20 per 10 minutes | 10, set by `DEMO_DAILY_CALL_LIMIT` (and 5 starts per 3 minutes) |
| Public AI chat | 30 a day; 20 per 10 minutes | 300 |
| Client chat widgets | 200 a day per widget | 500 per widget, no shared ceiling |
| Bookings | 10 a day; 3 a minute | 30 |
| Contact form | 5 per 10 minutes | 100 |
| Admin sign-in | 5 per 10 minutes; 30 a day | none (alert only) |
| Client and password sign-in | per IP and per account-and-IP | none (alert only) |

A request refused by one rule uses up no other. Invalid requests and actions that fail (email not
sent, call not started, no AI reply, slot already taken) are not counted against daily quotas.
If the database cannot be reached, each server instance falls back to counting on its own.

## Alerts

At 80% of a site-wide or per-widget quota, and of the audit quotas, one email goes to
`DEMO_ALERT_EMAIL` per window, and `Quota alert` is logged. Current usage, in Neon:

```sql
select split_part("key", ':', 2) as rule, "day" as window_start, sum("count") as used
from "AuditCounter" where "key" like 'rl:%' and "key" not like 'rl:alerted:%'
group by 1, 2 order by 2 desc, 1;
```

## Retell call duration

Retell's default maximum call length is one hour. `app/api/retell/create-web-call` overrides it for
every demo call with `agent_override.agent.max_call_duration_ms = 180000`, so Retell itself ends the
call at three minutes. As a second safeguard, set **Max Call Duration** to 3 minutes on each demo
agent in the Retell dashboard (agent, then call settings). Do not change agents that answer paying
clients' phones.

Retell includes 20 concurrent calls per account. The start-rate rule keeps public demos to about half
of that at most.

## Estimated maximum daily demo cost

Estimates from list prices, not from invoices. Check them against the Retell and Anthropic billing pages.

| Item | Maximum per day | Basis | Cost |
|---|---|---|---|
| Voice demo | 10 calls x 3 min = 30 min | US$0.07 to US$0.31 a minute | US$2.10 to US$9.30 |
| Public AI chat | 300 replies | Claude Haiku 4.5 at US$1 / US$5 per million tokens, under 8,000 input and 400 output tokens each | under US$3 |

Total: under about US$13 a day (about US$370 in a 30-day month) if both limits are used in full
every day. Each extra 10 demo calls a day adds up to US$9.30. To change the limit, set
`DEMO_DAILY_CALL_LIMIT` in Vercel and redeploy; test calls of your own count towards it. Not included: client widgets (up to 500 replies per widget per day), the website audit
(its own quotas), and email. A different `RECEPTIONIST_ANTHROPIC_MODEL` changes the chat figure.
