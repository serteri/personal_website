import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import TradeLandingPage from '@/components/TradeLandingPage';
import { getTradeLanding } from '@/lib/tradeLandings';

const t = getTradeLanding('ai-receptionist-brisbane-air-conditioning')!;

export const metadata: Metadata = {
    ...pageMetadata({ title: t.title, description: t.description, path: '/' + t.slug }),
    keywords: t.keywords,
};

export default function Page() {
    return <TradeLandingPage t={t} />;
}
