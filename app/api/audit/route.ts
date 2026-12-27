import { NextResponse } from 'next/server';
import { startAudit } from '@/lib/audit/service';
import { auditEnabled, deps } from '@/lib/audit/store';
import { clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120; // the audit itself stops at 90 s and continues after the response is sent

export async function POST(req: Request) {
    if (!auditEnabled()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (Number(req.headers.get('content-length') ?? 0) > 10_000) return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    const body = (await req.json().catch(() => null)) as { url?: unknown; token?: unknown } | null;
    try {
        const r = await startAudit({ url: body?.url, token: body?.token, ip: clientIp(req) }, deps());
        return NextResponse.json(r.body, { status: r.status });
    } catch (error) {
        console.error('Audit start error:', { error: error instanceof Error ? error.name : 'unknown' });
        return NextResponse.json({ code: 'unavailable', error: 'The audit is unavailable right now. Please try again later.' }, { status: 503 });
    }
}
