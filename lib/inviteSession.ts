// The demo invite token lives in an HttpOnly cookie, never in page scripts or the address bar.
// proxy.ts sets it from the emailed ?invite= link; only the /api routes can read it.
import { cookies } from 'next/headers';

export const INVITE_COOKIE = 'altiq_demo';

export const inviteCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const, // not sent on cross-site POSTs
    path: '/api',
};

export async function readInviteCookie(): Promise<string | null> {
    const v = (await cookies()).get(INVITE_COOKIE)?.value;
    return v && v.length >= 10 && v.length <= 100 ? v : null;
}
