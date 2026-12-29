import { NextResponse } from 'next/server';
import { z } from 'zod';
import { clientIp } from '@/lib/rateLimit';
import { ADMIN_COOKIE, ADMIN_TTL_SECONDS, adminCookieOptions, adminSecretMatches, createAdminCookieValue } from '@/lib/demoInvites';
import { limit, LIMITS } from '@/lib/limits';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({ secret: z.string().min(1).max(200) });

export async function POST(req: Request) {
    const cookieValue = createAdminCookieValue();
    if (!cookieValue) return NextResponse.json({ error: 'ADMIN_SECRET is not configured.' }, { status: 500 });

    let secret: string;
    try {
        secret = bodySchema.parse(await req.json()).secret;
    } catch {
        return NextResponse.json({ error: 'Incorrect secret.' }, { status: 401 });
    }
    // Per address only: a ceiling shared by everyone would let a stranger lock the owner out.
    const ip = clientIp(req);
    const quota = await limit([LIMITS.adminLogin.ip, ip], [LIMITS.adminLogin.ipDay, ip]);
    if (!quota.ok) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
    if (!adminSecretMatches(secret)) {
        await limit([LIMITS.adminLogin.failures]); // alert only
        return NextResponse.json({ error: 'Incorrect secret.' }, { status: 401 });
    }
    await quota.release(); // only failed guesses count

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, cookieValue, { ...adminCookieOptions, maxAge: ADMIN_TTL_SECONDS });
    return res;
}

export async function DELETE() {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 });
    return res;
}
