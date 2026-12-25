import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import BookingClient from './BookingClient';
import { isValidDateStr, isValidSlot, isWithinWindow } from '@/lib/slots';

export const metadata: Metadata = pageMetadata({
    title: 'Book a Free 20-Minute Call',
    description:
        'Book a free 20-minute call with Altiq Design about web design, custom software, automation or an AI receptionist for your Brisbane business.',
    path: '/booking',
});


// Optional deep link from the website's AI receptionist: /booking?date=YYYY-MM-DD&time=HH:MM
function parseDeepLink(date?: string, time?: string) {
    if (!date || !time || !isValidDateStr(date) || !isValidSlot(time)) return {};
    if (!isWithinWindow(date)) return {};
    // Weekend dates are passed through on purpose: the client explains we're closed and jumps to the next weekday.
    return { initialDate: date, initialTime: time };
}

export default async function BookingPage({
    searchParams,
}: {
    searchParams: Promise<{ date?: string; time?: string }>;
}) {
    const { date, time } = await searchParams;
    const link = parseDeepLink(date, time);

    return (
        <main className="min-h-screen bg-stone-50 px-4 pb-20 pt-10 sm:pt-14">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-6 text-center text-3xl font-bold tracking-tight text-neutral-900">Book a call with Altiq Design</h1>
                <BookingClient {...link} />
            </div>
        </main>
    );
}
