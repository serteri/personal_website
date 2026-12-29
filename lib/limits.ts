// Every abuse limit for the public endpoints, in one place. "all" rules are site-wide ceilings:
// they bound what an attacker who changes IP address can cost. The website audit has its own.
import prisma from '@/lib/prisma';
import { createLimit, DAY, type Rule } from './limit';

const rule = (name: string, max: number, seconds: number): Rule => ({ name, max, seconds });
const MIN = 60;
const HOUR = 3600;

export const LIMITS = {
    // Emails a link worth three paid voice calls to any address given.
    demoRequest: { ip: rule('demo.ip', 3, HOUR), email: rule('demo.email', 3, DAY), all: rule('demo.all', 20, DAY) },
    demoFollowUp: { ip: rule('followup.ip', 8, 10 * MIN), all: rule('followup.all', 60, DAY) },
    // Paid voice minutes. The 3-minute cut-off is in the browser only; set the maximum on the Retell agents too.
    webCall: { ip: rule('call.ip', 20, 10 * MIN), all: rule('call.all', 40, DAY) },
    // Paid AI replies.
    receptionist: { ip: rule('chat.ip', 20, 10 * MIN), ipDay: rule('chat.ipday', 100, DAY), all: rule('chat.all', 500, DAY) },
    widgetChat: { ip: rule('widget.ip', 40, 10 * MIN), ipDay: rule('widget.ipday', 200, DAY), widget: rule('widget.one', 500, DAY) },
    // Forms that send email.
    contact: { ip: rule('contact.ip', 5, 10 * MIN), all: rule('contact.all', 100, DAY) },
    booking: { ip: rule('booking.ip', 3, MIN), ipDay: rule('booking.ipday', 10, DAY), all: rule('booking.all', 30, DAY) },
    magicLink: { ip: rule('magic.ip', 10, 15 * MIN), email: rule('magic.email', 3, 15 * MIN), all: rule('magic.all', 100, DAY) },
    // Password and secret guessing.
    adminLogin: { ip: rule('admin.ip', 5, 10 * MIN), all: rule('admin.all', 100, HOUR) },
    signIn: { account: rule('signin.account', 10, 15 * MIN) },
    checkout: { ip: rule('checkout.ip', 10, 10 * MIN), all: rule('checkout.all', 200, DAY) },
};

export const limit = createLimit(async (key, window, max) => {
    // One statement, so concurrent requests on different servers cannot both take the last place.
    const rows = await prisma.$queryRaw<{ count: number }[]>`
        INSERT INTO "AuditCounter" ("key", "day", "count") VALUES (${key}, ${window}, 1)
        ON CONFLICT ("key", "day") DO UPDATE SET "count" = "AuditCounter"."count" + 1 WHERE "AuditCounter"."count" < ${max}
        RETURNING "count"`;
    return rows.length === 1;
}, process.env.AUDIT_IP_SALT?.trim() || process.env.AUTH_SECRET || 'altiq-limits');
