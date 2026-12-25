// An illustrative job summary. Every detail is fictional and the card says so.
export interface JobSummary {
    urgency: 'Urgent' | 'Soon' | 'Routine';
    title: string; // "Burst pipe • Newstead 4006"
    caller: string; // fictional name
    fields: { label: string; value: string }[];
    next: string;
}

const badge = { Urgent: 'bg-red-600 text-white', Soon: 'bg-amber-300 text-neutral-950', Routine: 'bg-neutral-200 text-neutral-800' };

export default function JobSummaryCard({ summary }: { summary: JobSummary }) {
    return (
        <figure className="flex h-full flex-col rounded-lg border border-neutral-300 bg-white p-5 text-neutral-950">
            <p className="text-sm font-semibold leading-snug">
                <span className={`mr-2 rounded px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide ${badge[summary.urgency]}`}>{summary.urgency}</span>
                {summary.title}
            </p>
            <dl className="mt-4 space-y-2 text-sm">
                {[{ label: 'Caller', value: summary.caller }, ...summary.fields, { label: 'Callback', value: '04XX XXX XXX' }].map((f) => (
                    <div key={f.label} className="flex justify-between gap-4 border-t border-neutral-100 pt-2">
                        <dt className="shrink-0 text-neutral-500">{f.label}</dt>
                        <dd className="min-w-0 text-right font-medium">{f.value}</dd>
                    </div>
                ))}
            </dl>
            <p className="mt-4 text-sm text-neutral-700"><span className="font-semibold">Next step:</span> {summary.next}</p>
            <figcaption className="mt-auto pt-4 text-[11px] text-neutral-500">Illustrative example with fictional details</figcaption>
        </figure>
    );
}
