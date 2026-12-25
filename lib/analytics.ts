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

export const INVITE_STORAGE_KEY = 'altiq_invite';

// Runs as the first script in <head>, before GA or the app can read the address bar.
// 1. A document that starts on a private URL never loads GA, even after client-side navigation away.
// 2. A demo invite token is moved from the URL into sessionStorage (this tab only).
// 3. GA's opt-out flag is a getter, so it is checked against the live URL every time GA wants to send.
export const PRIVACY_GUARD = `(function () {
  var prefixes = ${JSON.stringify(PRIVATE_PREFIXES)};
  function isPrivate(p) {
    return prefixes.some(function (x) { return p === x || p.indexOf(x + '/') === 0; });
  }
  var blocked = isPrivate(location.pathname);
  try {
    var u = new URL(location.href);
    var token = u.searchParams.get('invite');
    if (token !== null) {
      sessionStorage.setItem('${INVITE_STORAGE_KEY}', token);
      u.searchParams.delete('invite');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
  } catch (e) {
    blocked = true;
  }
  window.__altiqNoAnalytics = blocked;
  Object.defineProperty(window, 'ga-disable-${GA_ID}', {
    configurable: false,
    get: function () {
      return blocked || isPrivate(location.pathname) || /[?&]invite=/.test(location.search);
    },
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
