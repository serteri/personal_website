// Pure rules for Sales Prospects: payload validation, identity, suppression and outreach eligibility.
import { createHash } from 'node:crypto';
import { z } from 'zod';

export const SERVICES = {
    'conversion-websites': 'Web Design & Website Development',
    'mvp-saas-engineering': 'Custom Software & Web Apps',
    'document-workflow-automation': 'Document & Workflow Automation',
    'ai-app-rescue': 'AI-App Rescue & Hardening',
    'ai-receptionist': 'AI Receptionist & Chat',
} as const;
export type ServiceId = keyof typeof SERVICES;
const serviceIds = Object.keys(SERVICES) as [ServiceId, ...ServiceId[]];

import { CONSENT_BASES, type Stage } from './labels.ts';
export { CONSENT_BASES, ELIGIBILITY, STAGES, type Stage } from './labels.ts';
export const GMAIL_STATUSES = ['NOT_CREATED', 'SAVED', 'FAILED', 'DELETED', 'SENT', 'UNKNOWN'] as const;

/* ---------- import payload ---------- */

const text = (max: number) => z.string().trim().min(1).max(max);
const opt = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);
// Rendered as links in the admin panel, so only http(s).
const webUrl = z.string().trim().max(2000).regex(/^https?:\/\/[^\s]+$/i, 'must be an http(s) URL');
const optUrl = webUrl.nullish().transform((v) => v || null);
const email = z.string().trim().toLowerCase().max(254).email();
const optEmail = email.nullish().transform((v) => v || null);
const when = z.iso.datetime({ offset: true });

const assessmentSchema = z.strictObject({
    category: z.enum(['A', 'B', 'C', 'D']),
    opportunityScore: z.number().int().min(0).max(100).nullish(),
    evidenceStrength: z.enum(['weak', 'moderate', 'strong']).nullish(),
    buyingIntent: z.enum(['none', 'low', 'medium', 'high']).nullish(),
    bestFitService: z.enum(serviceIds).nullish(),
    services: z
        .array(z.strictObject({ service: z.enum(serviceIds), fit: z.enum(['none', 'weak', 'possible', 'strong']), notes: opt(1000) }))
        .max(5)
        .default([]),
    observations: z.array(z.strictObject({ text: text(1000), sourceUrl: optUrl, quote: opt(1000) })).max(30).default([]),
    assumptions: z.array(text(500)).max(30).default([]),
    proposedSolution: opt(3000),
    nextAction: opt(500),
});

const evidenceSchema = z.strictObject({
    emailSourceUrl: optUrl,
    recipientRole: opt(200),
    offerRelevance: opt(1000),
    restrictions: z.strictObject({ found: z.boolean().nullable(), detail: opt(1000) }).nullish(),
    existingRelationship: opt(1000),
    expressConsent: opt(1000),
    inferredConsentBasis: opt(1500),
});

const draftSchema = z.strictObject({
    recipient: optEmail,
    subject: text(300),
    body: text(10000),
    quality: z.strictObject({ passed: z.boolean(), notes: opt(1500) }).nullish(),
    gmailStatus: z.enum(GMAIL_STATUSES).default('UNKNOWN'),
    gmailDraftId: opt(200),
    updatedAt: when.nullish(),
});

export const prospectSchema = z.strictObject({
    companyName: text(200),
    website: optUrl,
    industry: opt(100),
    location: opt(200),
    contact: z.strictObject({ name: opt(120), role: opt(120) }).nullish(),
    email: optEmail,
    phone: opt(40),
    researchedAt: when,
    discoverySource: opt(300),
    assessment: assessmentSchema.nullish(),
    outreachEvidence: evidenceSchema.nullish(),
    draft: draftSchema.nullish(),
});

export const importSchema = z.strictObject({
    schemaVersion: z.literal(1),
    run: z.strictObject({
        runId: z.string().trim().regex(/^[A-Za-z0-9._:-]{3,100}$/, 'letters, numbers and . _ : - only'),
        completedAt: when,
        model: opt(100),
        modelCostUsd: z.number().min(0).max(10000).nullish(),
        searchCostUsd: z.number().min(0).max(10000).nullish(),
    }),
    prospects: z.array(prospectSchema).max(100),
});
export type ImportPayload = z.infer<typeof importSchema>;
export type ProspectInput = z.infer<typeof prospectSchema>;

/* ---------- identity ---------- */

// Hosts many unrelated businesses share: a page there does not identify a company.
const SHARED_HOSTS = ['facebook.com', 'instagram.com', 'linkedin.com', 'linktr.ee', 'google.com', 'g.page', 'yellowpages.com.au', 'yelp.com', 'hipages.com.au'];

export function domainOf(website: string | null): string | null {
    if (!website) return null;
    try {
        const host = new URL(website).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
        if (SHARED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return null;
        return host || null;
    } catch {
        return null;
    }
}

export const nameKeyOf = (name: string) =>
    name
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/\b(pty|ltd|limited)\b/g, ' ')
        .replace(/[^a-z0-9]+/g, '') || name.trim().toLowerCase();

export function suppressionKeys(p: { domain: string | null; nameKey: string; emails: (string | null | undefined)[] }): string[] {
    return [
        ...new Set([
            `name:${p.nameKey}`,
            ...(p.domain ? [`domain:${p.domain}`] : []),
            ...p.emails.filter((e): e is string => Boolean(e)).map((e) => `email:${e.toLowerCase()}`),
        ]),
    ];
}

/* ---------- eligibility ---------- */

export type Evidence = z.infer<typeof evidenceSchema>;

export type OfferFields = {
    email: string | null;
    draftRecipient: string | null;
    bestFitService: string | null;
    proposedSolution: string | null;
    draftSubject: string | null;
    draftBody: string | null;
    outreachEvidence: unknown;
};

const squash = (v: string | null | undefined) => (v ?? '').replace(/\s+/g, ' ').trim();
export const recipientOf = (p: Pick<OfferFields, 'email' | 'draftRecipient'>) => p.draftRecipient ?? p.email;

/** What an approval covers. Any change to it sends the prospect back to HOLD. */
export function offerFingerprint(p: OfferFields): string {
    const ev = (p.outreachEvidence ?? null) as Evidence | null;
    const parts = [recipientOf(p)?.toLowerCase(), p.bestFitService, p.proposedSolution, p.draftSubject, p.draftBody, ev?.emailSourceUrl, String(ev?.restrictions?.found ?? '')];
    return createHash('sha256').update(JSON.stringify(parts.map(squash))).digest('hex');
}

/** Why the owner cannot approve yet; null when approval is allowed. */
export function approvalBlocker(p: OfferFields & { doNotContact: boolean }, consentBasis: string, notes: string): string | null {
    const ev = (p.outreachEvidence ?? null) as Evidence | null;
    if (p.doNotContact) return 'This business is marked Do Not Contact.';
    if (!recipientOf(p)) return 'There is no recipient email address.';
    if (!(consentBasis in CONSENT_BASES)) return 'Choose the actual consent basis.';
    if (!notes.trim()) return 'Add a note saying what the consent basis rests on.';
    if (consentBasis === 'INFERRED') {
        if (!ev?.emailSourceUrl) return 'Inferred consent needs the exact page where the address is published.';
        if (ev.restrictions?.found !== false) return 'Inferred consent needs a completed check showing no published "no unsolicited messages" notice.';
    }
    return null;
}

/** Deterministic checks on a draft, independent of the model's own verdict. */
export function draftChecks(subject: string, body: string): string[] {
    const issues: string[] = [];
    if (!/altiq/i.test(body)) issues.push('Sender (Altiq Design) is not identified.');
    if (!/altiqdesign\.com/i.test(body)) issues.push('altiqdesign.com is missing.');
    if (!/(no thanks|unsubscribe|opt[ -]?out|won'?t (contact|email|message)|not contact you)/i.test(body)) issues.push('No opt-out line.');
    if (/\[[A-Z_ ]{3,}\]|\{\{[^}]*\}\}/.test(`${subject}\n${body}`)) issues.push('Contains an unfilled placeholder.');
    return issues;
}

// Stages the import may move a prospect between while the owner has not set one.
export function researchStage(p: { category: string | null; draftBody: string | null }): Stage {
    if (p.draftBody) return 'DRAFT_PREPARED';
    return p.category === 'A' || p.category === 'B' ? 'QUALIFIED' : 'RESEARCHED';
}
