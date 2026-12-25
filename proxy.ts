import { NextResponse, type NextRequest } from 'next/server';
import { INVITE_COOKIE, inviteCookieOptions } from '@/lib/inviteSession';

// Emailed demo links are /ai-receptionist?invite=TOKEN. Swap the token for a cookie and redirect to a
// clean URL before any HTML (and therefore any analytics) loads. The API routes validate the token.
export function proxy(req: NextRequest) {
    const url = req.nextUrl.clone();
    const token = url.searchParams.get('invite');
    if (token === null) return NextResponse.next();

    url.searchParams.delete('invite');
    const res = NextResponse.redirect(url, 307);
    res.cookies.set(INVITE_COOKIE, token.slice(0, 100), inviteCookieOptions);
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('Referrer-Policy', 'no-referrer');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
}

export const config = { matcher: '/ai-receptionist' };
