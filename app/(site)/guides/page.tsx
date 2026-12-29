import Link from 'next/link';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Guides for Brisbane Trades and Small Businesses', description: 'Practical guides on after-hours calls, emergency triage and AI receptionist costs for Brisbane trades and small businesses.', path: '/guides' });

export default function Page() {
    return (
        <main className="bg-white px-4 py-16 text-neutral-950 md:py-24">
            <div className="mx-auto max-w-3xl">
                <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">Guides</h1>
                <ul className="mt-10">
                    {guides.map((g) => (
                        <li key={g.slug} className="border-t border-neutral-300 py-6">
                            <h2 className="text-xl font-semibold tracking-tight">
                                <Link href={`/guides/${g.slug}`} className="underline-offset-4 hover:underline">{g.title}</Link>
                            </h2>
                            <p className="mt-2 leading-relaxed text-neutral-600">{g.description}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
