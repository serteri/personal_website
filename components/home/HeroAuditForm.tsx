'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Accessibility, ArrowRight, Gauge, Globe, HeartPulse, Search } from 'lucide-react';
import { AUDIT_URL_KEY } from '@/lib/auditClient';
import { urlError } from '@/lib/auditValidation';
import FieldError from '@/components/audit/FieldError';
import HeroPanel from './HeroPanel';
import { focusOnLight } from './ui';

// What is checked, deliberately without numbers: there is no score until a site has been measured.
const CHECKS = [
    [Gauge, 'Performance'],
    [Search, 'SEO'],
    [Accessibility, 'Accessibility'],
    [HeartPulse, 'Website Health'],
] as const;

// The address is handed to /website-audit through sessionStorage, never the URL, so analytics cannot record it.
// The input has no name attribute for the same reason: a submit without JavaScript sends nothing.
export default function HeroAuditForm() {
    const router = useRouter();
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const field = useRef<HTMLInputElement>(null);

    return (
        <HeroPanel>
            <form
                action="/website-audit"
                noValidate
                className="flex flex-col"
                onSubmit={(e) => {
                    e.preventDefault();
                    const problem = urlError(url);
                    setError(problem);
                    if (problem) return field.current?.focus();
                    try {
                        sessionStorage.setItem(AUDIT_URL_KEY, url.trim());
                    } catch {
                        // Storage blocked: the audit page just starts with an empty box.
                    }
                    router.push('/website-audit');
                }}
            >
                <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-[1.75rem]">Free website audit</h2>
                <p className="mt-1 hidden text-sm text-slate-600 sm:block sm:text-base">See what is holding your website back, with practical fixes.</p>
                <ul className="order-last mt-4 grid grid-cols-2 gap-2 sm:order-none sm:grid-cols-4">
                    {CHECKS.map(([Icon, label]) => (
                        <li key={label} className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-navy sm:flex-col sm:gap-1.5 sm:px-1 sm:py-3 sm:text-center">
                            <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-blue-600 sm:h-6 sm:w-6" />
                            {label}
                        </li>
                    ))}
                </ul>
                <label htmlFor="hero-audit-url" className="mt-3 block sm:mt-5 text-sm font-semibold text-navy">
                    Your website address
                </label>
                <div className="relative mt-2">
                    <Globe aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    <input
                        id="hero-audit-url"
                        type="text"
                        inputMode="url"
                        autoComplete="url"
                        autoCapitalize="none"
                        spellCheck={false}
                        ref={field}
                        aria-required="true"
                        aria-invalid={Boolean(error)}
                        aria-describedby="hero-audit-url-error"
                        maxLength={300}
                        placeholder="yourbusiness.com.au"
                        value={url}
                        onChange={(e) => {
                            setUrl(e.target.value);
                            setError('');
                        }}
                        className={`min-h-[56px] w-full rounded-xl border-2 border-slate-300 bg-slate-50 pl-12 pr-4 text-base text-ink placeholder:text-slate-500 focus:border-blue-600 focus:bg-white aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50 ${focusOnLight}`}
                    />
                </div>
                <FieldError id="hero-audit-url-error" message={error} />
                <button type="submit" className={`mt-3 inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-base font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 sm:text-lg ${focusOnLight}`}>
                    Get My Free Website Audit <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </button>
                <p className="mt-3 text-center text-xs text-slate-600">No email needed to see your results.</p>
            </form>
        </HeroPanel>
    );
}
