import { NextResponse } from 'next/server';
import { after } from 'next/server';
import prisma from '@/lib/prisma';
import { clientIp } from '@/lib/rateLimit';
import { readInviteCookie } from '@/lib/inviteSession';
import { ALERT_EMAIL, callLimit, escapeHtml, inviteState, sendMail } from '@/lib/demoInvites';
import { getIndustry, resolveAgentId } from '@/lib/voice-demo-industries';
import { limit, LIMITS } from '@/lib/limits';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const FORBIDDEN = { error: 'This demo link is invalid, expired, or has no calls left.' };

export async function POST(req: Request) {
    const apiKey = process.env.RETELL_API_KEY?.trim();
    if (!apiKey) {
        console.error('Voice demo misconfigured: RETELL_API_KEY missing');
        return NextResponse.json({ error: 'Voice demo is not configured on the server.' }, { status: 500 });
    }

    const token = await readInviteCookie();
    if (!token) return NextResponse.json(FORBIDDEN, { status: 403 });

    const invite = await prisma.demoInvite.findUnique({ where: { token } });
    if (!invite || inviteState(invite) !== 'ok') return NextResponse.json(FORBIDDEN, { status: 403 });

    // Industry-specific agent (falls back to the default Retell agent). Checked before a call is reserved.
    // Legacy invites (industry 'plumbing') resolve exactly as before.
    const industry = getIndustry(invite.industry);
    const agentId = resolveAgentId(invite.industry);
    if (!agentId) {
        console.error('Voice demo misconfigured: no Retell agent ID', { industry: industry.key, envVar: industry.envVar });
        return NextResponse.json({ error: 'Voice demo is not configured on the server.' }, { status: 500 });
    }

    // Taken only by a valid invite that is about to start a call, and handed back if it does not start.
    const quota = await limit([LIMITS.webCall.ip, clientIp(req)], [LIMITS.webCall.now], [LIMITS.webCall.all]);
    if (!quota.ok) {
        const error = quota.blocked === LIMITS.webCall.all.name ? 'The voice demo is busy today. Please try again tomorrow.' : 'The voice demo is busy. Please try again in a few minutes.';
        return NextResponse.json({ error }, { status: 429 });
    }

    // Reserve one call atomically (two concurrent requests can't both take the last call)
    const reserved = await prisma.demoInvite.updateMany({
        where: { id: invite.id, callsUsed: { lt: callLimit(invite) } },
        data: { callsUsed: { increment: 1 }, lastCalledAt: new Date() },
    });
    if (reserved.count !== 1) {
        await quota.release();
        return NextResponse.json(FORBIDDEN, { status: 403 });
    }
    const callNumber = (await prisma.demoInvite.findUnique({ where: { id: invite.id }, select: { callsUsed: true } }))?.callsUsed ?? invite.callsUsed + 1;

    const refund = async () => {
        await quota.release();
        await prisma.demoInvite.update({ where: { id: invite.id }, data: { callsUsed: { decrement: 1 } } }).catch((e) => console.error('Refund failed:', e));
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
        const res = await fetch('https://api.retellai.com/v3/create-web-call', {
            method: 'POST',
            headers: { 'content-type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
                agent_id: agentId,
                // Retell ends the call at three minutes (its default is one hour). The browser timer alone can be bypassed.
                agent_override: { agent: { max_call_duration_ms: 180_000 } },
                metadata: { invite_token: invite.token, business_name: invite.businessName, industry: industry.key },
                retell_llm_dynamic_variables: {
                    business_name: invite.businessName || industry.fictionalBusiness,
                    industry: industry.label,
                },
            }),
            signal: controller.signal,
        });
        if (!res.ok) {
            console.error('Retell create-web-call failed:', { status: res.status, body: (await res.text().catch(() => '')).slice(0, 500) });
            await refund();
            return NextResponse.json({ error: 'Could not start the voice call right now. Please try again shortly.' }, { status: 502 });
        }
        const data = await res.json();
        if (!data.access_token) {
            console.error('Retell response had no access_token; keys:', Object.keys(data ?? {}));
            await refund();
            return NextResponse.json({ error: 'Could not start the voice call right now. Please try again shortly.' }, { status: 502 });
        }

        after(() =>
            sendMail({
                to: ALERT_EMAIL,
                subject: `Voice Demo Call Started: ${invite.businessName} — Call #${callNumber} of ${callLimit(invite)}`,
                html: `<p><strong>${escapeHtml(invite.businessName)}</strong> started a live voice demo call.</p>
<ul>
<li><strong>Contact:</strong> ${escapeHtml(invite.contactName ?? '-')} (${escapeHtml(invite.email)})</li>
<li><strong>Industry:</strong> ${escapeHtml(industry.label)}</li>
<li><strong>Call:</strong> #${callNumber} of ${callLimit(invite)}</li>
<li><strong>Retell call ID:</strong> ${escapeHtml(String(data.call_id ?? '-'))}</li>
</ul>`,
            })
        );

        return NextResponse.json({
            access_token: data.access_token,
            call_id: data.call_id,
            transport: data.transport,
            url: data.url,
            ice_servers: data.ice_servers,
            expires_at: data.expires_at,
            callsRemaining: callLimit(invite) - callNumber,
        });
    } catch (error) {
        console.error('Retell create-web-call error:', error);
        await refund();
        return NextResponse.json({ error: 'Could not start the voice call right now. Please try again shortly.' }, { status: 502 });
    } finally {
        clearTimeout(timer);
    }
}
