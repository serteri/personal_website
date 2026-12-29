// Request handling rules: validation, bot check, cache, de-duplication, limits and leads. Storage and network are
// passed in (lib/audit/store.ts has the real ones).
import { normalizeTarget, InvalidTarget } from './url.ts';
import type { AuditReport } from './types.ts';

export type RunStatus = 'running' | 'complete' | 'partial' | 'failed';
export interface Run {
    id: string;
    status: RunStatus;
    report: AuditReport | null;
    createdAt: Date;
}
export interface Lead {
    runId: string;
    website: string;
    name: string;
    email: string;
    phone: string | null;
    wantsReport: boolean;
    wantsAdvice: boolean;
    wantsConsultation: boolean;
    consentText: string;
}

export interface AuditStore {
    findCached(urlKey: string, since: Date): Promise<string | null>;
    findActive(urlKey: string): Promise<Run | null>;
    /** created is false when another request is already auditing this address. */
    create(urlKey: string): Promise<{ id: string; created: boolean }>;
    finish(id: string, status: RunStatus, report: AuditReport | null): Promise<void>;
    get(id: string): Promise<Run | null>;
    /** Atomically counts one use; false when the day's limit is already used up. */
    hit(key: string, day: string, limit: number): Promise<boolean>;
    addLead(lead: Lead): Promise<void>;
    cleanup(now: Date): Promise<void>;
}

export interface Limits {
    perIpDaily: number;
    globalDaily: number;
    cacheHours: number;
}

export interface Deps {
    store: AuditStore;
    limits: Limits;
    verifyBot(token: string, ip: string): Promise<boolean>;
    hashIp(ip: string): string;
    run(target: URL): Promise<AuditReport>;
    schedule(work: () => Promise<void>): void;
    now(): Date;
}

export type Reply = { status: number; body: Record<string, unknown> };
const reply = (status: number, body: Record<string, unknown>): Reply => ({ status, body });
const STALE_MS = 150_000; // longer than the route may run

const day = (d: Date) => d.toISOString().slice(0, 10);

export async function startAudit(input: { url: unknown; token: unknown; ip: string }, deps: Deps): Promise<Reply> {
    let target: URL;
    try {
        target = normalizeTarget(typeof input.url === 'string' ? input.url : '');
    } catch (error) {
        return reply(400, { code: 'invalid_url', error: error instanceof InvalidTarget ? error.message : 'That address cannot be audited.' });
    }
    const token = typeof input.token === 'string' ? input.token.slice(0, 4096) : '';
    if (!(await deps.verifyBot(token, input.ip))) return reply(403, { code: 'bot_check', error: 'Complete the “I am human” check again, then retry.' });

    const now = deps.now();
    const urlKey = target.href;
    const cached = await deps.store.findCached(urlKey, new Date(now.getTime() - deps.limits.cacheHours * 3_600_000));
    if (cached) return reply(200, { id: cached, cached: true });
    const active = await deps.store.findActive(urlKey);
    if (active) {
        if (now.getTime() - active.createdAt.getTime() < STALE_MS) return reply(202, { id: active.id });
        await deps.store.finish(active.id, 'failed', null);
    }
    if (!(await deps.store.hit(`ip:${deps.hashIp(input.ip)}`, day(now), deps.limits.perIpDaily))) {
        return reply(429, { code: 'rate_limit', error: 'You have reached today’s audit limit. Please try again tomorrow, or book a call and we will look with you.' });
    }
    if (!(await deps.store.hit('global', day(now), deps.limits.globalDaily))) {
        return reply(429, { code: 'capacity', error: 'The free audit is at today’s capacity. Please try again tomorrow.' });
    }

    const { id, created } = await deps.store.create(urlKey);
    if (created) {
        deps.schedule(async () => {
            try {
                const report = await deps.run(target);
                await deps.store.finish(id, report.partial ? 'partial' : 'complete', report);
            } catch (error) {
                console.error('Audit failed:', { id, error: error instanceof Error ? error.name : 'unknown' });
                await deps.store.finish(id, 'failed', null).catch(() => {});
            }
            await deps.store.cleanup(deps.now()).catch(() => {});
        });
    }
    return reply(202, { id });
}

export async function getAudit(id: string, deps: Pick<Deps, 'store' | 'now'>): Promise<Reply> {
    if (!/^[A-Za-z0-9_-]{22}$/.test(id)) return reply(404, { error: 'Audit not found.' });
    const run = await deps.store.get(id);
    if (!run) return reply(404, { error: 'Audit not found.' });
    if (run.status === 'running') {
        if (deps.now().getTime() - run.createdAt.getTime() < STALE_MS) return reply(200, { status: 'running' });
        await deps.store.finish(id, 'failed', null);
        return reply(200, { status: 'failed' });
    }
    return reply(200, run.report ? { status: run.status, report: run.report } : { status: 'failed' });
}

export const CONSENT_TEXT = 'I agree that Altiq Design may contact me about this website audit, and keep the audited website address with my request until I ask for it to be deleted. This does not subscribe me to marketing emails.';

export async function submitLead(
    body: Record<string, unknown>,
    ip: string,
    deps: Pick<Deps, 'store' | 'hashIp' | 'now'> & { notify(lead: Lead, url: string): Promise<void> }
): Promise<Reply> {
    const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max) : '');
    if (text(body.company, 100)) return reply(200, { ok: true }); // hidden field: only bots fill it
    const name = text(body.name, 100);
    const email = text(body.email, 200).toLowerCase();
    const phone = text(body.phone, 30);
    const wants = { wantsReport: body.wantsReport === true, wantsAdvice: body.wantsAdvice === true, wantsConsultation: body.wantsConsultation === true };
    if (!name || !/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(email)) return reply(400, { error: 'Enter your name and a valid email address.' });
    if (phone && !/^[+()\d\s-]{6,}$/.test(phone)) return reply(400, { error: 'Check the phone number.' });
    if (!Object.values(wants).some(Boolean)) return reply(400, { error: 'Choose what you would like.' });
    if (body.consent !== true) return reply(400, { error: 'Tick the box to let us contact you.' });

    const run = typeof body.id === 'string' ? await deps.store.get(body.id) : null;
    if (!run?.report) return reply(404, { error: 'That audit is no longer available. Run it again.' });
    const today = day(deps.now());
    if (!(await deps.store.hit(`lead:${deps.hashIp(ip)}`, today, 3)) || !(await deps.store.hit('lead:global', today, 30))) {
        return reply(429, { error: 'Too many requests today. Please use the contact page instead.' });
    }
    // Never store anything after a "?" or "#": a redirect can add private values to the audited address.
    const website = run.report.url.split(/[?#]/)[0];
    const lead: Lead = { runId: run.id, website, name, email, phone: phone || null, ...wants, consentText: CONSENT_TEXT };
    await deps.store.addLead(lead);
    // The request is saved, so a mail failure must not be reported to the visitor as a lost request.
    // The reason is a short code such as http_403 or resend_key_missing, never the lead's details.
    await deps.notify(lead, run.report.url).catch((error) => console.error('Audit lead alert failed:', { runId: run.id, reason: error instanceof Error ? error.message : 'unknown' }));
    return reply(200, { ok: true });
}
