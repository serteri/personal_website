import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import type { CallSummaryDeps } from '@/lib/callSummaryEmail';
import { alertAdmin, type AlertDeps } from '@/lib/callSummaryAlert';

const MAX_ATTEMPTS = 5;
const STALE_MS = 60_000; // a 'sending' row older than this belongs to a request that died

export const callSummaryDeps: CallSummaryDeps = {
    // "Verified" = this address has received and used a dashboard login link.
    async isVerified(email) {
        return Boolean(await prisma.magicLinkToken.findFirst({ where: { email, usedAt: { not: null } }, select: { id: true } }));
    },

    async claim(retellCallId) {
        try {
            await prisma.callSummaryEmail.create({ data: { retellCallId } });
            return 'claimed';
        } catch (error) {
            if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error;
        }
        const { count } = await prisma.callSummaryEmail.updateMany({
            where: {
                retellCallId,
                attempts: { lt: MAX_ATTEMPTS },
                OR: [{ status: 'failed' }, { status: 'sending', updatedAt: { lt: new Date(Date.now() - STALE_MS) } }],
            },
            data: { status: 'sending', attempts: { increment: 1 } },
        });
        return count === 1 ? 'claimed' : 'duplicate';
    },

    async finish(retellCallId, status, { reason, providerId }) {
        await prisma.callSummaryEmail.update({
            where: { retellCallId },
            data: { status, reason: reason ?? null, providerId: providerId ?? null, sentAt: status === 'sent' ? new Date() : null },
        });
    },

    // Resend's REST API directly: the installed SDK cannot send an Idempotency-Key.
    async send({ to, subject, html }, idempotencyKey) {
        const apiKey = process.env.RESEND_API_KEY?.trim();
        if (!apiKey) return { ok: false, retryable: false, reason: 'resend_key_missing' };
        try {
            const res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
                body: JSON.stringify({ from: process.env.AUTH_EMAIL_FROM?.trim() || 'ALTIQDESIGN <onboarding@resend.dev>', to: [to], subject, html }),
                signal: AbortSignal.timeout(5000),
            });
            if (res.ok) {
                const body = (await res.json().catch(() => null)) as { id?: string } | null;
                return { ok: true, providerId: body?.id };
            }
            return { ok: false, retryable: res.status === 429 || res.status === 409 || res.status >= 500, reason: `http_${res.status}` };
        } catch (error) {
            return { ok: false, retryable: true, reason: error instanceof Error ? error.name : 'network_error' };
        }
    },
};

const alertDeps: AlertDeps = {
    async claim(retellCallId) {
        try {
            await prisma.callSummaryAlert.create({ data: { retellCallId } });
            return true;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return false;
            throw error;
        }
    },
    async release(retellCallId) {
        await prisma.callSummaryAlert.deleteMany({ where: { retellCallId } });
    },
    send: callSummaryDeps.send,
};

/** Never throws. */
export async function reportSummaryFailure(callId: string, reason: string, retryable: boolean) {
    const to = process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.NOTIFY_EMAIL?.trim();
    await alertAdmin({ callId, reason, retryable, at: new Date() }, to, alertDeps);
}
