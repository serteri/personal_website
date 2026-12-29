// GA4 helpers. Never pass names, emails, phone numbers, message text or tokens as event parameters.
export const GA_ID = 'G-F7R1QT46BJ';

export type AnalyticsEvent =
    | 'service_view'
    | 'booking_cta_click'
    | 'booking_start'
    | 'booking_completed'
    | 'phone_click'
    | 'email_click'
    | 'demo_request_submit'
    | 'demo_callback_request'
    | 'checkout_start' // leaving for Stripe, not a completed payment
    | 'contact_form_submit'
    | 'ai_demo_start'
    // Website audit. No parameters may carry the audited address, contact details or report contents.
    | 'website_audit_started'
    | 'website_audit_completed'
    | 'website_audit_failed'
    | 'audit_report_requested'
    | 'audit_consultation_clicked';

// Pages whose URL is private (per-booking tokens) or that are staff/client areas: no analytics at all.
const PRIVATE_PREFIXES = ['/book/manage', '/admin', '/dashboard', '/embed'];
export const isPrivatePath = (path: string) => PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

// Runs as the first script in <head>, before GA or the app.
// 1. A document that starts on a private or token URL never loads GA, even after client-side navigation away.
// 2. GA's opt-out flag is a getter, so it is checked against the live URL every time GA wants to send.
// Demo invite tokens normally never reach a page at all (see proxy.ts); this is the backstop.
export const PRIVACY_GUARD = `(function () {
  var prefixes = ${JSON.stringify(PRIVATE_PREFIXES)};
  function isPrivateUrl() {
    var p = location.pathname;
    return /[?&]invite=/i.test(location.search) || prefixes.some(function (x) { return p === x || p.indexOf(x + '/') === 0; });
  }
  var blocked = isPrivateUrl();
  window.__altiqNoAnalytics = blocked;
  Object.defineProperty(window, 'ga-disable-${GA_ID}', {
    configurable: false,
    get: function () { return blocked || isPrivateUrl(); },
    set: function () {}
  });
})();`;

export const analyticsBlocked = () =>
    Boolean((window as unknown as { __altiqNoAnalytics?: boolean }).__altiqNoAnalytics) || isPrivatePath(window.location.pathname);

type Gtag = (...args: unknown[]) => void;

export function track(event: AnalyticsEvent, params: Record<string, string> = {}, attempt = 0): void {
    if (typeof window === 'undefined' || analyticsBlocked()) return;
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (gtag) gtag('event', event, params);
    // The GA snippet loads after hydration, so events fired on first render wait briefly for it.
    else if (attempt < 20) setTimeout(() => track(event, params, attempt + 1), 250);
}
