import type { Metadata } from 'next';

export const SITE = 'https://www.altiqdesign.com';
export const OG_IMAGE = { url: '/og', width: 1200, height: 630, alt: 'Altiq Design: web design, software and AI solutions in Brisbane' };

// Title, description, canonical and social tags from one place, so social previews always match the page.
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
    const full = title.includes('Altiq Design') ? title : `${title} | Altiq Design`;
    return {
        title: { absolute: full },
        description,
        alternates: { canonical: path },
        openGraph: { title: full, description, url: path, siteName: 'Altiq Design', locale: 'en_AU', type: 'website', images: [OG_IMAGE] },
        twitter: { card: 'summary_large_image', title: full, description, images: [OG_IMAGE.url] },
    };
}

// "<" escaped so the JSON can never close the script tag
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
