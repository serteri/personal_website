import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkIntegrationKey } from '@/lib/prospects/auth';
import { outreachStatus } from '@/lib/prospects/store';
import { clientIp, createRateLimiter } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const limited = createRateLimiter(30, 10 * 60 * 1000);

// Suppression list and review status. The runner reads this BEFORE preparing any draft.
export async function GET(req: Request) {
    if (limited(clientIp(req))) return NextResponse.json({ ok: false, error: 'Too many requests.' }, { status: 429 });
    const auth = checkIntegrationKey(req.headers.get('authorization'));
    if (auth !== 'ok') return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: auth === 'unconfigured' ? 503 : 401 });
    return NextResponse.json({ ok: true, ...(await outreachStatus(prisma)) }, { headers: { 'Cache-Control': 'no-store' } });
}
