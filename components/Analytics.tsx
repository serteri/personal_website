'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { GA_ID, isPrivatePath, track } from '@/lib/analytics';

// Strips the private demo-invite token before GA ever reads the page URL.
const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
(function () {
  var u = new URL(window.location.href);
  var cfg = {};
  if (u.searchParams.has('invite')) {
    u.searchParams.delete('invite');
    cfg.page_location = u.toString();
  }
  gtag('config', '${GA_ID}', cfg);
})();
`;

export default function Analytics() {
    const pathname = usePathname();
    const isPrivate = isPrivatePath(pathname);

    // Also covers client-side navigation from a public page into a private one.
    if (typeof window !== 'undefined') {
        (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = isPrivate;
    }

    // One delegated listener covers every booking and phone link, so no link can be double-wired.
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const a = (e.target as Element | null)?.closest?.('a[href]');
            const href = a?.getAttribute('href');
            if (!href) return;
            const page = window.location.pathname;
            if (href.startsWith('tel:')) track('phone_click', { page_path: page });
            else if (href === '/booking' || href.startsWith('/booking?')) track('booking_cta_click', { page_path: page });
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, []);

    if (isPrivate) return null;
    return (
        <>
            <Script id="ga-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
            <Script id="ga-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        </>
    );
}
