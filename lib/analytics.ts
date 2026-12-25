// GA4 helpers. Never pass names, emails, phone numbers, message text or tokens as event parameters.
export const GA_ID = 'G-F7R1QT46BJ';

export type AnalyticsEvent =
    | 'service_view'
    | 'booking_cta_click'
    | 'booking_start'
    | 'booking_completed'
    | 'phone_click'
    | 'contact_form_submit'
    | 'ai_demo_start';

// Pages whose URL is private (per-booking tokens) or that are staff/client areas: no analytics at all.
const PRIVATE_PREFIXES = ['/book/manage', '/admin', '/dashboard', '/embed'];
export const isPrivatePath = (path: string) => PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

type Gtag = (...args: unknown[]) => void;

export function track(event: AnalyticsEvent, params: Record<string, string> = {}, attempt = 0): void {
    if (typeof window === 'undefined' || isPrivatePath(window.location.pathname)) return;
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (gtag) gtag('event', event, params);
    // The GA snippet loads after hydration, so events fired on first render wait briefly for it.
    else if (attempt < 20) setTimeout(() => track(event, params, attempt + 1), 250);
}
