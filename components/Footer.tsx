import React from 'react';
import Link from 'next/link';
import { services } from '@/lib/services';
import { tradeLandings } from '@/lib/tradeLandings';

// Linkleri daha kolay yönetmek için bir veri yapısı oluşturalım
const footerLinks = {
    // Homepage order: web, AI receptionist, software, then the two supporting services
    whatWeDo: [
        ...services.slice(0, 1).map((sv) => ({ name: sv.title, href: `/services/${sv.slug}` })),
        { name: 'AI Voice & Receptionist', href: '/ai-receptionist' },
        ...services.slice(1).map((sv) => ({ name: sv.title, href: `/services/${sv.slug}` })),
    ],
    trades: [
        ...tradeLandings.map((t) => ({ name: `For Brisbane ${t.trade.charAt(0).toUpperCase()}${t.trade.slice(1)}`, href: `/${t.slug}` })),
    ],
    about: [
        { name: 'Serter Iyigunlu', href: '/about' },
        { name: 'Case Studies', href: '/#work' },
    ]
};

const Footer = () => {
    return (
        <footer className="bg-white border-t border-slate-200/80 text-slate-600 py-16 px-6 md:px-12">
            <div className="container mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">
                    
                    {/* Sütun 1: What We Do */}
                    <div className="lg:col-span-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-4">WHAT WE DO</h3>
                        <ul className="space-y-3">
                            {footerLinks.whatWeDo.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="hover:text-blue-600 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Brisbane trades (SEO landing pages) */}
                    <div className="lg:col-span-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-4">BRISBANE TRADES</h3>
                        <ul className="space-y-3">
                            {footerLinks.trades.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="hover:text-blue-600 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Sütun 2: About */}
                    <div className="lg:col-span-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-4">ABOUT</h3>
                        <ul className="space-y-3">
                            {footerLinks.about.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="hover:text-blue-600 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Sütun 3: Contact Us */}
                    <div className="lg:col-span-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-4">CONTACT US</h3>
                        <ul className="space-y-3">
                            <li><Link href="/contact" className="hover:text-blue-600 transition-colors">Send an enquiry</Link></li>
                            <li><Link href="/booking" className="hover:text-blue-600 transition-colors">Book a call</Link></li>
                            <li><a href="mailto:serter@altiqdesign.com" className="hover:text-blue-600 transition-colors">serter@altiqdesign.com</a></li>
                            <li><a href="tel:+61432672696" className="hover:text-blue-600 transition-colors">0432 672 696</a></li>
                            <li>Albion, Brisbane QLD</li>
                        </ul>
                    </div>
                    
                    {/* Sütun 4: Copyright ve Diğerleri */}
                    <div className="lg:col-span-2 lg:border-l lg:border-slate-200/80 lg:pl-12">
                         <ul className="space-y-3">
                            <li><Link href="/privacy-policy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
                            {/* Full page load on purpose: keeps the dashboard out of this page's analytics history */}
                            <li><a href="/dashboard" className="hover:text-blue-600 transition-colors">Client Login</a></li>
                            <li className="pt-4">© {new Date().getFullYear()} All Rights Reserved by Serter Iyigunlu.</li>

                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;