

import "../globals.css";
import Navbar from "@/components/Navbar";
import React from "react";
import { Providers } from "@/components/Provider";
import { authOptions } from "@/lib/auth";
import { getServerSession } from 'next-auth/next';
import { Toaster } from 'react-hot-toast';
import Footer from "@/components/Footer";
import type { Metadata } from 'next';
import Analytics from '@/components/Analytics';
import { PRIVACY_GUARD } from '@/lib/analytics';
import { OG_IMAGE, SITE, jsonLd } from '@/lib/seo';

const SITE_TITLE = 'Brisbane Web Design, Software & AI Solutions | Altiq Design';
const SITE_DESCRIPTION =
    'Brisbane web design, custom software, business automation and AI receptionists that help local businesses win more enquiries and cut admin.';

export const metadata: Metadata = {
    metadataBase: new URL(SITE),
    title: {
        template: '%s | Altiq Design', // appended to every page title
        default: SITE_TITLE,
    },
    description: SITE_DESCRIPTION,
    // Each page sets its own canonical via `alternates`; none here so pages never canonicalise to the homepage.
    openGraph: {
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        url: SITE,
        siteName: 'Altiq Design',
        locale: 'en_AU',
        type: 'website',
        images: [OG_IMAGE],
    },
    twitter: {
        card: 'summary_large_image',
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        images: [OG_IMAGE.url],
    },
};

const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Altiq Design',
    url: SITE,
    telephone: '+61432672696',
    email: 'serter@altiqdesign.com',
    description: SITE_DESCRIPTION,
    areaServed: 'Brisbane, QLD, Australia',
    address: { '@type': 'PostalAddress', addressLocality: 'Brisbane', addressRegion: 'QLD', addressCountry: 'AU' },
};
const localBusinessJson = jsonLd(localBusinessJsonLd);

async function safeGetSession() {
    try {
        return await getServerSession(authOptions);
    } catch (e) {
        console.error("[safeGetSession] getServerSession failed", e);
        return null; // hatada boş session ile devam
    }
}

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // This runs on the server.
    const session = await safeGetSession();

    return (
        <html lang="en">
            <head>
                {/* Must stay first: keeps private tokens away from analytics */}
                <script dangerouslySetInnerHTML={{ __html: PRIVACY_GUARD }} />
                {/* MANUEL OLARAK EKLEYECEĞİNİZ SATIR */}
                <link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="any" />
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: localBusinessJson }} />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body >
                <Navbar />
                <div className="pt-20">
                    <Toaster
                        position="top-center"
                        toastOptions={{
                            success: { className: 'bg-green-500 text-white' },
                            error: { className: 'bg-red-500 text-white' },
                        }}
                    />
                    <Providers session={session}>{children}</Providers>

                </div>
                <Footer />
                <Analytics />
            </body>
        </html>
    );
}
