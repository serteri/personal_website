import { NextResponse } from 'next/server';
import { notifyLead } from '@/lib/audit/notify';
import { submitLead } from '@/lib/audit/service';
import { auditEnabled, deps } from '@/lib/audit/store';
import { clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    if (!auditEnabled()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (Number(req.headers.get('content-length') ?? 0) > 5_000) return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
    try {
        const r = await submitLead(body, clientIp(req), { ...deps(), notify: notifyLead });
        return NextResponse.json(r.body, { status: r.status });
    } catch (error) {
        console.error('Audit lead error:', { error: error instanceof Error ? error.name : 'unknown' });
        return NextResponse.json({ error: 'We could not save that. Please use the contact page.' }, { status: 503 });
    }
}
