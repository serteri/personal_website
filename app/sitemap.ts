import { MetadataRoute } from 'next';
import { caseStudies } from '@/lib/caseStudies';
import { guides } from '@/lib/guides';
import { services } from '@/lib/services';
import { tradeLandings } from '@/lib/tradeLandings';

const SITE = 'https://www.altiqdesign.com';

// Public pages only: no /book/manage/*, /admin, /dashboard, /embed or invite-token URLs.
export default function sitemap(): MetadataRoute.Sitemap {
    const pages: [string, number][] = [
        ['', 1],
        ['/ai-receptionist', 0.9],
        ['/what-we-do', 0.8],
        ['/booking', 0.8],
        ['/guides', 0.6],
        ...(process.env.WEBSITE_AUDIT_ENABLED?.trim() === 'true' ? [['/website-audit', 0.8] as [string, number]] : []),
        ['/about', 0.6],
        ['/contact', 0.6],
        ['/privacy-policy', 0.3],
    ];
    return [
        ...pages.map(([path, priority]) => ({ url: `${SITE}${path}`, priority })),
        ...tradeLandings.map((t) => ({ url: `${SITE}/${t.slug}`, priority: 0.8 })),
        ...guides.map((g) => ({ url: `${SITE}/guides/${g.slug}`, priority: 0.7, lastModified: g.updated })),
        ...services.map((s) => ({ url: `${SITE}/services/${s.slug}`, priority: 0.8 })),
        ...caseStudies.map((c) => ({ url: `${SITE}/case-studies/${c.slug}`, priority: 0.7 })),
    ];
}
