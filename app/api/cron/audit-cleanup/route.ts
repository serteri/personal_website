import { NextResponse } from 'next/server';
import { store } from '@/lib/audit/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Daily retention job (vercel.json). It runs even when the audit is switched off, so old data still expires.
export async function GET(req: Request) {
    const secret = process.env.CRON_SECRET?.trim();
    if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    try {
        await store.cleanup(new Date());
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Audit cleanup failed:', { error: error instanceof Error ? error.name : 'unknown' });
        return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 });
    }
}
