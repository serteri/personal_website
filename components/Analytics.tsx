'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { GA_ID, analyticsBlocked, track } from '@/lib/analytics';

// The referrer is cut to its origin if it could carry a token (token URLs never load GA at all).
const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
(function () {
  var cfg = {};
  if (/[?&]invite=|\\/(book\\/manage|admin|dashboard|embed)(\\/|$|\\?)/.test(document.referrer)) {
    cfg.page_referrer = location.origin + '/';
  }
  gtag('config', '${GA_ID}', cfg);
})();
`;

export default function Analytics() {
    usePathname(); // re-render on navigation so a blocked document never mounts the GA scripts

    // One delegated listener covers every booking, phone and email link, so no link can be double-wired.
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const a = (e.target as Element | null)?.closest?.('a[href]');
            const href = a?.getAttribute('href');
            if (!href) return;
            const page = window.location.pathname;
            if (href.startsWith('tel:')) track('phone_click', { page_path: page });
            else if (href.startsWith('mailto:')) track('email_click', { page_path: page }); // never the address
            else if (href === '/booking' || href.startsWith('/booking?')) track('booking_cta_click', { page_path: page });
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, []);

    if (typeof window !== 'undefined' && analyticsBlocked()) return null;
    return (
        <>
            <Script id="ga-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
            <Script id="ga-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        </>
    );
}
