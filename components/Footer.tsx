import Image from 'next/image';
import { LOGO } from '@/lib/brand';
import Link from 'next/link';
import { services } from '@/lib/services';
import { tradeLandings } from '@/lib/tradeLandings';

const columns = [
    {
        title: 'Services',
        links: [
            // Homepage order: web, AI receptionist, software, then the two supporting services
            ...services.slice(0, 1).map((s) => ({ name: s.title, href: `/services/${s.slug}` })),
            { name: 'AI Voice & Receptionist', href: '/ai-receptionist' },
            ...(process.env.WEBSITE_AUDIT_ENABLED?.trim() === 'true' ? [{ name: 'Free Website Audit', href: '/website-audit' }] : []),
            ...services.slice(1).map((s) => ({ name: s.title, href: `/services/${s.slug}` })),
        ],
    },
    {
        title: 'Brisbane trades',
        links: tradeLandings.map((t) => ({ name: `For Brisbane ${t.trade.charAt(0).toUpperCase()}${t.trade.slice(1)}`, href: `/${t.slug}` })),
    },
    {
        title: 'Company',
        links: [
            { name: 'Our Work', href: '/#work' },
            { name: 'Guides', href: '/guides' },
            { name: 'About Serter Iyigunlu', href: '/about' },
            { name: 'Contact', href: '/contact' },
            { name: 'Book a call', href: '/booking' },
        ],
    },
];

const link = 'inline-flex min-h-[32px] items-center hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600';

const Footer = () => (
    <footer className="border-t border-slate-200 bg-white px-4 py-10 text-sm text-slate-600 sm:px-6">
        <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
                <div className="col-span-2 sm:col-span-1">
                    <Image {...LOGO} unoptimized className="h-7 w-auto max-w-full" />
                    <p className="mt-2">Albion, Brisbane QLD</p>
                    <p>
                        <a href="tel:+61432672696" className={link}>0432 672 696</a>
                    </p>
                    <p>
                        <a href="mailto:serter@altiqdesign.com" className={link}>serter@altiqdesign.com</a>
                    </p>
                </div>
                {columns.map((c) => (
                    <div key={c.title}>
                        <h2 className="font-semibold text-ink">{c.title}</h2>
                        <ul className="mt-2">
                            {c.links.map((l) => (
                                <li key={l.href}>
                                    <Link href={l.href} className={link}>{l.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 border-t border-slate-200 pt-4">
                <p>© {new Date().getFullYear()} Serter Iyigunlu. All rights reserved.</p>
                <Link href="/privacy-policy" className={link}>Privacy Policy</Link>
                {/* Full page load on purpose: keeps the dashboard out of this page's analytics history */}
                <a href="/dashboard" className={link}>Client Login</a>
            </div>
        </div>
    </footer>
);

export default Footer;
