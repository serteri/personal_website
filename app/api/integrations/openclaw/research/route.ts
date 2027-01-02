import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkIntegrationKey } from '@/lib/prospects/auth';
import { importSchema } from '@/lib/prospects/core';
import { importResearch, ImportConflict } from '@/lib/prospects/store';
import { clientIp, createRateLimiter } from '@/lib/rateLimit';
import { siteUrl } from '@/lib/clientAuth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_BYTES = 1_000_000;
const limited = createRateLimiter(30, 10 * 60 * 1000);
const fail = (status: number, error: string, details?: unknown) => NextResponse.json({ ok: false, error, details }, { status });

export async function POST(req: Request) {
    if (limited(clientIp(req))) return fail(429, 'Too many requests.');
    const auth = checkIntegrationKey(req.headers.get('authorization'));
    if (auth === 'unconfigured') return fail(503, 'The integration is not configured.');
    if (auth !== 'ok') return fail(401, 'Unauthorized');
    if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return fail(413, 'Payload too large.');

    const body = await req.text();
    if (Buffer.byteLength(body) > MAX_BYTES) return fail(413, 'Payload too large.');
    let json: unknown;
    try {
        json = JSON.parse(body);
    } catch {
        return fail(400, 'Body is not valid JSON.');
    }
    const parsed = importSchema.safeParse(json);
    if (!parsed.success) {
        // Field paths and messages only: never echo submitted values back.
        return fail(422, 'Validation failed. Nothing was imported.', parsed.error.issues.slice(0, 20).map((i) => ({ path: i.path.join('.'), message: i.message })));
    }
    try {
        const result = await importResearch(prisma, parsed.data);
        return NextResponse.json({ ok: true, ...result, adminUrl: `${siteUrl()}/admin/prospects` });
    } catch (error) {
        if (error instanceof ImportConflict) return fail(409, error.message);
        console.error('OpenClaw import failed:', error instanceof Error ? error.name : 'unknown', (error as { code?: string }).code ?? '');
        return fail(500, 'Import failed. Nothing was saved; it is safe to retry.');
    }
}
