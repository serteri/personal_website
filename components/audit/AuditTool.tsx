'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { track } from '@/lib/analytics';
import { AUDIT_URL_KEY } from '@/lib/auditClient';
import { urlError } from '@/lib/auditValidation';
import FieldError from './FieldError';
import type { AuditReport } from '@/lib/audit/types';
import AuditResults from './AuditResults';

type Turnstile = {
    render(el: HTMLElement, opts: Record<string, unknown>): string;
    reset(id?: string): void;
};
declare global {
    interface Window {
        turnstile?: Turnstile;
    }
}

type State =
    | { step: 'idle' }
    | { step: 'running' }
    | { step: 'done'; id: string; report: AuditReport }
    | { step: 'error'; title: string; message: string };

const POLL_MS = 3000;
const GIVE_UP_MS = 150_000;
type Problem = { title: string; message: string };

const FAILED: Problem = { title: 'The audit could not be completed', message: 'Please try again, or book a call and we will look with you.' };
const OFFLINE: Problem = { title: 'We could not connect', message: 'Check your internet connection, then try again. Your address is still filled in.' };
const SLOW: Problem = { title: 'The audit took too long', message: 'The website may be slow to respond. Please try again in a few minutes.' };
// Headings for the reasons the server gives. Its own message goes underneath.
const TITLES: Record<string, string> = {
    bot_check: 'The security check did not pass',
    rate_limit: 'Daily limit reached',
    capacity: 'The free audit is busy today',
    unavailable: 'The audit is unavailable',
};
const WIDGET_PROBLEM = 'The security check could not load. Check your connection or content blocker, then try again.';

const input = 'mt-1 min-h-[48px] w-full rounded-lg border border-slate-400 bg-white px-4 aria-[invalid=true]:border-2 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600';

export default function AuditTool({ siteKey, intro }: { siteKey: string; intro: React.ReactNode }) {
    const [url, setUrl] = useState('');
    const [token, setToken] = useState('');
    const [state, setState] = useState<State>({ step: 'idle' });
    const [seconds, setSeconds] = useState(0);
    const [urlProblem, setUrlProblem] = useState('');
    const [checkProblem, setCheckProblem] = useState('');
    const [widgetBroken, setWidgetBroken] = useState(false);
    const field = useRef<HTMLInputElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const widget = useRef<string | undefined>(undefined);
    const active = useRef(true);
    const resultHeading = useRef<HTMLDivElement>(null);

    useEffect(() => {
        active.current = true;
        try {
            const saved = sessionStorage.getItem(AUDIT_URL_KEY);
            if (saved) setUrl(saved);
            sessionStorage.removeItem(AUDIT_URL_KEY);
        } catch {
            /* storage blocked */
        }
        return () => {
            active.current = false;
        };
    }, []);

    const renderWidget = useCallback(() => {
        if (!siteKey || !box.current || !window.turnstile || box.current.childElementCount) return;
        widget.current = window.turnstile.render(box.current, {
            sitekey: siteKey,
            action: 'website_audit', // checked by the server (lib/audit/turnstile.ts)
            callback: (t: string) => {
                setToken(t);
                setCheckProblem('');
                setWidgetBroken(false);
            },
            'expired-callback': () => setToken(''),
            'error-callback': () => {
                setToken('');
                setWidgetBroken(true);
            },
        });
    }, [siteKey]);

    useEffect(renderWidget, [renderWidget]);

    useEffect(() => {
        if (state.step !== 'running') return;
        setSeconds(0);
        const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(timer);
    }, [state.step]);

    useEffect(() => {
        if (state.step === 'done') resultHeading.current?.focus();
    }, [state.step]);

    const fail = (problem: Problem) => {
        track('website_audit_failed');
        setState({ step: 'error', ...problem });
    };

    // A token works once, so every attempt ends with a fresh check, whatever happened.
    const newCheck = () => {
        setToken('');
        window.turnstile?.reset(widget.current);
    };

    function retryCheck() {
        setWidgetBroken(false);
        setCheckProblem('');
        if (!window.turnstile) return window.location.reload(); // the script itself never arrived
        if (widget.current === undefined) renderWidget();
        else newCheck();
    }

    function editAgain() {
        field.current?.focus();
        field.current?.scrollIntoView({ block: 'center' });
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        const invalid = urlError(url);
        setUrlProblem(invalid);
        if (invalid) return field.current?.focus();
        if (!token) return setCheckProblem('Complete the “I am human” check above, then try again.');
        setCheckProblem('');
        setState({ step: 'running' });
        track('website_audit_started');
        try {
            const res = await fetch('/api/audit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, token }) });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.id) {
                if (data.code === 'invalid_url') {
                    setUrlProblem(data.error);
                    setState({ step: 'idle' });
                    return field.current?.focus();
                }
                return fail(data.error ? { title: TITLES[data.code] ?? FAILED.title, message: data.error } : FAILED);
            }

            const started = Date.now();
            let errors = 0;
            while (active.current && Date.now() - started < GIVE_UP_MS) {
                const poll = await fetch(`/api/audit/${data.id}`, { cache: 'no-store' }).catch(() => null);
                const body = poll?.ok ? await poll.json().catch(() => null) : null;
                if (body?.report) {
                    track('website_audit_completed', { result: body.status === 'partial' ? 'partial' : 'complete' });
                    return setState({ step: 'done', id: data.id, report: body.report });
                }
                if (body?.status === 'failed') return fail(FAILED);
                errors = body ? 0 : errors + 1;
                if (errors >= 5) return fail(OFFLINE);
                await new Promise((r) => setTimeout(r, POLL_MS));
            }
            if (active.current) fail(SLOW);
        } catch {
            fail(OFFLINE);
        } finally {
            if (active.current) newCheck();
        }
    }

    const running = state.step === 'running';

    return (
        <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderWidget} onError={() => setWidgetBroken(true)} />
            <section className="bg-navy bg-[radial-gradient(60%_90%_at_80%_0%,rgba(37,99,235,0.45),transparent_70%)] px-4 py-10 text-white sm:px-6 md:py-14">
                <div className="mx-auto max-w-3xl">
                    {intro}
                    <form onSubmit={submit} noValidate className="mt-6 rounded-2xl bg-white p-4 text-ink shadow-2xl shadow-blue-900/40 sm:p-6">
                        <label htmlFor="audit-url" className="block text-sm font-semibold text-navy">
                            Your website address
                        </label>
                        <input id="audit-url" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} ref={field} aria-required="true" aria-invalid={Boolean(urlProblem)} aria-describedby="audit-url-error" maxLength={300} placeholder="yourbusiness.com.au" value={url} onChange={(e) => { setUrl(e.target.value); setUrlProblem(''); }} className={input} />
                        <FieldError id="audit-url-error" message={urlProblem} />
                        <div ref={box} className="mt-3 empty:hidden" />
                        <FieldError id="audit-check-error" message={widgetBroken ? WIDGET_PROBLEM : checkProblem} />
                        {widgetBroken && (
                            <button type="button" onClick={retryCheck} className="mt-2 min-h-[44px] rounded-lg border border-slate-400 px-4 text-sm font-semibold text-navy">
                                Retry the security check
                            </button>
                        )}
                        {!siteKey && <p className="mt-3 text-sm text-red-700">The audit is not available right now.</p>}
                        <button type="submit" disabled={running || !siteKey} className="mt-3 inline-flex min-h-[52px] w-full items-center justify-center rounded-xl bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60">
                            {running ? 'Auditing…' : 'Get My Free Website Audit'}
                        </button>
                    </form>

                    <div role="status" aria-live="polite">
                        {running && (
                            <div className="mt-4 rounded-xl bg-white p-4">
                                <progress className="h-2 w-full" aria-label="Audit in progress" />
                                <p className="mt-2 text-sm text-slate-600">
                                    {seconds < 10 ? 'Fetching your page and checking its links.' : seconds < 45 ? 'Waiting for Google’s mobile speed test.' : 'Still working. Slow sites can take up to two minutes.'}
                                </p>
                            </div>
                        )}
                        {state.step === 'error' && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                                <p className="font-bold">{state.title}</p>
                                <p className="mt-1">{state.message}</p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {state.step === 'done' && (
                <div ref={resultHeading} tabIndex={-1} className="mx-auto max-w-4xl scroll-mt-20 px-4 pt-8 focus:outline-none sm:px-6">
                    <AuditResults id={state.id} report={state.report} onRetry={editAgain} />
                </div>
            )}
        </>
    );
}
