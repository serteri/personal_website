import { NextResponse } from 'next/server';
import { after } from 'next/server';
import prisma from '@/lib/prisma';
import { createRateLimiter, clientIp } from '@/lib/rateLimit';
import { INVITE_COOKIE, inviteCookieOptions, readInviteCookie } from '@/lib/inviteSession';
import { ALERT_EMAIL, escapeHtml, inviteState, sendMail, callLimit } from '@/lib/demoInvites';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const isLimited = createRateLimiter(30, 10 * 60 * 1000);

// Unknown or expired invite: drop the cookie so later visits start clean.
function rejected() {
    const res = NextResponse.json({ valid: false });
    res.cookies.set(INVITE_COOKIE, '', { ...inviteCookieOptions, maxAge: 0 });
    return res;
}

export async function POST(req: Request) {
    const token = await readInviteCookie();
    if (!token) return NextResponse.json({ valid: false, none: true });

    // Only visitors holding an invite cookie count against the limit.
    if (isLimited(clientIp(req))) return NextResponse.json({ valid: false }, { status: 429 });

    const invite = await prisma.demoInvite.findUnique({ where: { token } });
    if (!invite) return rejected();
    const state = inviteState(invite);
    // Used-up links still get a friendly "what next" screen (book a call / callback) instead of a dead end.
    if (state === 'exhausted') {
        return NextResponse.json({ valid: false, exhausted: true, businessName: invite.businessName, industry: invite.industry, contactName: invite.contactName?.split(' ')[0] ?? null, maxCalls: callLimit(invite) });
    }
    if (state !== 'ok') return rejected();

    // First open: atomic flip so concurrent tabs/refreshes send only one alert
    if (!invite.openedAt) {
        const { count } = await prisma.demoInvite.updateMany({ where: { id: invite.id, openedAt: null }, data: { openedAt: new Date() } });
        if (count === 1) {
            after(() =>
                sendMail({
                    to: ALERT_EMAIL,
                    subject: `Demo Link Opened: ${invite.businessName} (${invite.email})`,
                    html: `<p><strong>${escapeHtml(invite.businessName)}</strong> just opened their voice demo link.</p>
<ul>
<li><strong>Contact:</strong> ${escapeHtml(invite.contactName ?? '-')}</li>
<li><strong>Email:</strong> ${escapeHtml(invite.email)}</li>
<li><strong>Source:</strong> ${escapeHtml(invite.source)}</li>
<li><strong>Calls:</strong> ${invite.callsUsed} / ${callLimit(invite)}</li>
</ul>`,
                })
            );
        }
    }

    return NextResponse.json({
        valid: true,
        businessName: invite.businessName,
        industry: invite.industry,
        contactName: invite.contactName?.split(' ')[0] ?? null,
        callsRemaining: callLimit(invite) - invite.callsUsed,
        maxCalls: callLimit(invite),
    });
}
