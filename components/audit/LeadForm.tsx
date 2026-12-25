'use client';

import { useState } from 'react';
import Link from 'next/link';
import { track } from '@/lib/analytics';

const input = 'mt-1 min-h-[48px] w-full rounded-lg border border-slate-400 bg-white px-4 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600';

export default function LeadForm({ id }: { id: string }) {
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
    const [error, setError] = useState('');

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setStatus('sending');
        setError('');
        const f = new FormData(e.currentTarget);
        const on = (k: string) => f.get(k) === 'on';
        try {
            const res = await fetch('/api/audit/lead', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    id, name: f.get('name'), email: f.get('email'), phone: f.get('phone'), company: f.get('company'),
                    wantsReport: on('wantsReport'), wantsAdvice: on('wantsAdvice'), wantsConsultation: on('wantsConsultation'), consent: on('consent'),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error);
            track('audit_report_requested');
            setStatus('sent');
        } catch (err) {
            setError((err as Error).message || 'We could not send that. Please use the contact page.');
            setStatus('idle');
        }
    }

    if (status === 'sent') {
        return <p role="status" className="rounded-2xl border border-green-200 bg-green-50 p-5 text-green-900">Thanks. We have your request and will be in touch by email.</p>;
    }

    const box = 'flex min-h-[32px] items-center gap-3 text-sm text-slate-700';
    return (
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold tracking-tight text-navy">Ask us to follow up (optional)</h2>
            <p className="mt-1 text-sm text-slate-600">Your results are all above. Use this only if you would like us to get in touch.</p>
            <fieldset className="mt-3">
                <legend className="text-sm font-semibold text-navy">I would like</legend>
                <label className={box}><input type="checkbox" name="wantsReport" className="h-5 w-5" /> A detailed audit report</label>
                <label className={box}><input type="checkbox" name="wantsAdvice" className="h-5 w-5" /> Personalised recommendations</label>
                <label className={box}><input type="checkbox" name="wantsConsultation" className="h-5 w-5" /> A free consultation</label>
            </fieldset>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-navy">Name<input name="name" required maxLength={100} autoComplete="name" className={input} /></label>
                <label className="text-sm font-semibold text-navy">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className={input} /></label>
                <label className="text-sm font-semibold text-navy">Phone (optional)<input name="phone" type="tel" maxLength={30} autoComplete="tel" className={input} /></label>
            </div>
            <div className="hidden" aria-hidden="true">
                <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <label className="mt-3 flex items-start gap-3 text-sm text-slate-700">
                <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0" />
                <span>
                    I agree that Altiq Design may contact me about this website audit. This does not subscribe me to marketing emails. See our{' '}
                    <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.
                </span>
            </label>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={status === 'sending'} className="mt-4 inline-flex min-h-[48px] items-center rounded-lg border border-slate-300 px-6 font-semibold text-ink hover:border-blue-600 hover:text-blue-700 disabled:opacity-60">
                {status === 'sending' ? 'Sending…' : 'Send request'}
            </button>
        </form>
    );
}
