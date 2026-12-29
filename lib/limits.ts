// Every abuse limit for the public endpoints, in one place. "all" rules are site-wide ceilings:
// they bound what an attacker who changes IP address can cost. Sign-in has none, so strangers
// cannot lock out the admin or a client. The website audit has its own quotas (lib/audit).
import { after } from 'next/server';
import prisma from '@/lib/prisma';
import { ALERT_EMAIL, escapeHtml, sendMail } from '@/lib/demoInvites';
import { configured, createLimit, DAY, type Entry, type Rule } from './limit';

const rule = (name: string, max: number, seconds: number): Rule => ({ name, max, seconds });
const watched = (name: string, max: number, seconds = DAY): Rule => ({ name, max, seconds, alert: true });
const MIN = 60;
const HOUR = 3600;

export const LIMITS = {
    // Emails a link worth three paid voice calls to any address given.
    demoRequest: { ip: rule('demo.ip', 3, HOUR), email: rule('demo.email', 3, DAY), all: watched('demo.all', 20) },
    demoFollowUp: { ip: rule('followup.ip', 8, 10 * MIN), all: watched('followup.all', 60) },
    // Paid voice minutes, capped at three per call. "now" keeps demos well below the account's
    // concurrent-call allowance, which paying clients' phone agents share.
    webCall: { ip: rule('call.ip', 20, 10 * MIN), now: rule('call.now', 5, 3 * MIN), all: watched('call.all', configured(process.env.DEMO_DAILY_CALL_LIMIT, 10)) },
    // Paid AI replies on the public demo.
    receptionist: { ip: rule('chat.ip', 20, 10 * MIN), ipDay: rule('chat.ipday', 30, DAY), all: watched('chat.all', 300) },
    // Clients' own chat widgets: counted per widget, never against the public demo.
    widgetChat: { ip: rule('widget.ip', 40, 10 * MIN), ipDay: rule('widget.ipday', 200, DAY), widget: watched('widget.one', 500) },
    contact: { ip: rule('contact.ip', 5, 10 * MIN), all: watched('contact.all', 100) },
    booking: { ip: rule('booking.ip', 3, MIN), ipDay: rule('booking.ipday', 10, DAY), all: watched('booking.all', 30) },
    checkout: { ip: rule('checkout.ip', 10, 10 * MIN), all: watched('checkout.all', 200) },
    // Sign-in. "failures" only raises an alert; it never blocks anyone.
    magicLink: { ip: rule('magic.ip', 10, 15 * MIN), email: rule('magic.email', 3, 15 * MIN) },
    adminLogin: { ip: rule('admin.ip', 5, 10 * MIN), ipDay: rule('admin.ipday', 30, DAY), failures: watched('admin.failures', 50) },
    signIn: { pair: rule('signin.pair', 10, 15 * MIN), ip: rule('signin.ip', 30, 15 * MIN), failures: watched('signin.failures', 200) },
};

class Full {
    constructor(readonly index: number) {}
}

type Db = Pick<typeof prisma, '$queryRaw'>;

// One statement, so concurrent requests on different servers cannot both take the last place.
async function takeOne(db: Db, { key, window, max }: Entry): Promise<number | null> {
    const rows = await db.$queryRaw<{ count: number }[]>`
        INSERT INTO "AuditCounter" ("key", "day", "count") VALUES (${key}, ${window}, 1)
        ON CONFLICT ("key", "day") DO UPDATE SET "count" = "AuditCounter"."count" + 1 WHERE "AuditCounter"."count" < ${max}
        RETURNING "count"`;
    return rows.length === 1 ? rows[0].count : null;
}

export const limit = createLimit(
    {
        async take(entries) {
            // Rows are locked in key order, so two requests can never deadlock.
            const order = entries.map((_, i) => i).sort((a, b) => entries[a].key.localeCompare(entries[b].key));
            const counts: number[] = [];
            const run = async (db: Db) => {
                for (const i of order) {
                    const count = await takeOne(db, entries[i]);
                    if (count === null) throw new Full(i); // rolls back the places already taken
                    counts[i] = count;
                }
            };
            try {
                if (entries.length === 1) await run(prisma);
                else await prisma.$transaction(run, { maxWait: 10_000, timeout: 10_000 });
            } catch (error) {
                if (error instanceof Full) return { full: error.index };
                throw error;
            }
            return { counts };
        },
        async give(entries) {
            for (const { key, window } of entries) {
                await prisma.$executeRaw`UPDATE "AuditCounter" SET "count" = "count" - 1 WHERE "key" = ${key} AND "day" = ${window} AND "count" > 0`;
            }
        },
    },
    process.env.AUDIT_IP_SALT?.trim() || process.env.AUTH_SECRET || 'altiq-limits',
    {
        onAlert({ name, subject, count, max, window }, failed) {
            console.warn('Quota alert:', { rule: name, subject, count, max, window });
            const send = async () => {
                const sent = await sendMail({
                    to: ALERT_EMAIL,
                    subject: `Quota at ${Math.round((count / max) * 100)}%: ${name}${subject === 'all' ? '' : ` (${subject})`}`,
                    html: `<p><strong>${escapeHtml(name)}</strong> has reached ${count} of ${max} in the window starting ${escapeHtml(window)} (UTC).</p>
<p>${name.endsWith('.failures') ? 'These are failed sign-ins. Nothing is blocked by this counter.' : 'At the limit, further requests are refused until the window ends (daily windows end at 10am Brisbane time).'}</p>`,
                });
                if (!sent) await failed(); // try again at the next request
            };
            try {
                after(send); // does not delay the response
            } catch {
                void send();
            }
        },
    }
);
