'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AUDIT_URL_KEY } from '@/lib/auditClient';
import { focusOnLight, primaryButton } from './ui';

// The address is handed to /website-audit through sessionStorage, never the URL, so analytics cannot record it.
// The input has no name attribute for the same reason: a submit without JavaScript sends nothing.
export default function HeroAuditForm() {
    const router = useRouter();
    const [url, setUrl] = useState('');

    return (
        <form
            action="/website-audit"
            onSubmit={(e) => {
                e.preventDefault();
                try {
                    sessionStorage.setItem(AUDIT_URL_KEY, url.trim());
                } catch {
                    // Storage blocked: the audit page just starts with an empty box.
                }
                router.push('/website-audit');
            }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8"
        >
            <h2 className="text-xl font-semibold tracking-tight text-navy">Free website audit</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Mobile speed, search basics, accessibility and how easily customers can contact you, with practical fixes. No email address needed to see results.
            </p>
            <label htmlFor="hero-audit-url" className="mt-5 block text-sm font-semibold text-navy">
                Your website address
            </label>
            <input
                id="hero-audit-url"
                type="text"
                inputMode="url"
                autoComplete="url"
                autoCapitalize="none"
                spellCheck={false}
                required
                maxLength={300}
                placeholder="yourbusiness.com.au"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className={`mt-2 min-h-[48px] w-full rounded-lg border border-slate-400 px-4 text-base text-ink placeholder:text-slate-500 ${focusOnLight}`}
            />
            <button type="submit" className={`${primaryButton} ${focusOnLight} mt-3 w-full`}>
                Get My Free Website Audit
            </button>
        </form>
    );
}
