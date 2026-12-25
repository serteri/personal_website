import { NextResponse } from 'next/server';
import { getAudit } from '@/lib/audit/service';
import { auditEnabled, deps } from '@/lib/audit/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    if (!auditEnabled()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    try {
        const r = await getAudit((await params).id, deps());
        return NextResponse.json(r.body, { status: r.status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    } catch (error) {
        console.error('Audit read error:', { error: error instanceof Error ? error.name : 'unknown' });
        return NextResponse.json({ error: 'The audit is unavailable right now.' }, { status: 503 });
    }
}
