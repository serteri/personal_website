import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/demoInvites';
import { STAGES, type Stage } from '@/lib/prospects/core';
import { applyDecision } from '@/lib/prospects/store';

export const dynamic = 'force-dynamic';

const notes = z.string().max(2000).default('');
const schema = z.discriminatedUnion('action', [
    z.object({ action: z.literal('approve'), consentBasis: z.string().max(40), fingerprint: z.string().length(64), notes }),
    z.object({ action: z.enum(['reject', 'hold', 'dnc', 'lift_dnc']), notes }),
    z.object({ action: z.literal('stage'), stage: z.enum(Object.keys(STAGES) as [Stage, ...Stage[]]), notes }),
]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    try {
        const error = await applyDecision(prisma, id, parsed.data);
        return error ? NextResponse.json({ error }, { status: 409 }) : NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Prospect decision failed:', error);
        return NextResponse.json({ error: 'Could not save the decision.' }, { status: 500 });
    }
}
