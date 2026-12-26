import { band } from '@/lib/audit/summary';

const COLOURS = { Good: '#15803d', 'Needs work': '#b45309', Poor: '#b91c1c' } as const;

// Draws a score Google returned. It is never rendered without one.
export default function ScoreRing({ label, score }: { label: string; score: number }) {
    const rating = band(score);
    const length = 2 * Math.PI * 42;
    return (
        <li className="flex flex-col items-center text-center">
            <div role="img" aria-label={`${label}: ${score} out of 100, ${rating}`} className="relative h-24 w-24 sm:h-28 sm:w-28">
                <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="9" />
                    <circle cx="50" cy="50" r="42" fill="none" stroke={COLOURS[rating]} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(score / 100) * length} ${length}`} />
                </svg>
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-navy">{score}</span>
            </div>
            <span className="mt-2 text-sm font-semibold text-navy">{label}</span>
            <span className="text-xs font-semibold" style={{ color: COLOURS[rating] }}>{rating}</span>
        </li>
    );
}
