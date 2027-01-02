// Database side of Sales Prospects. Takes the Prisma client as an argument so tests can run it on a scratch database.
import { createHash } from 'node:crypto';
import type { Prisma, PrismaClient, Prospect } from '@prisma/client';
import {
    approvalBlocker,
    domainOf,
    draftChecks,
    nameKeyOf,
    offerFingerprint,
    recipientOf,
    researchStage,
    STAGES,
    suppressionKeys,
    type ImportPayload,
    type ProspectInput,
    type Stage,
} from './core.ts';

type Tx = Prisma.TransactionClient;
const AUTO_STAGES = ['RESEARCHED', 'QUALIFIED', 'DRAFT_PREPARED', 'AWAITING_REVIEW'];

// Imports and owner decisions take the same lock, so neither can act on a row the other is changing.
const lock = (tx: Tx) => tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('altiq-prospects'))`;

export class ImportConflict extends Error {}

export type ImportItem = {
    companyName: string;
    prospectId: string;
    outcome: 'created' | 'updated' | 'stale' | 'suppressed';
    category: string | null;
    draftStored: boolean;
    gmailStatus: string;
    eligibility: string;
    doNotContact: boolean;
    warnings: string[];
};
export type ImportResult = { runId: string; replayed: boolean; items: ImportItem[] };

// Domain first; name only when one side has no domain; then the exact email address.
async function findExisting(tx: Tx, domain: string | null, nameKey: string, emails: string[]): Promise<Prospect | null> {
    if (domain) {
        const hit = await tx.prospect.findUnique({ where: { domain } });
        if (hit) return hit;
    }
    const byName = await tx.prospect.findFirst({ where: { nameKey, ...(domain ? { domain: null } : {}) }, orderBy: { createdAt: 'asc' } });
    if (byName) return byName;
    return emails.length ? tx.prospect.findFirst({ where: { email: { in: emails } }, orderBy: { createdAt: 'asc' } }) : null;
}

// Only values the research actually supplied, so a thinner later run never blanks what is known.
const known = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined)) as Partial<T>;

async function importOne(tx: Tx, input: ProspectInput, runId: string): Promise<ImportItem> {
    const domain = domainOf(input.website);
    const nameKey = nameKeyOf(input.companyName);
    const emails = [input.email, input.draft?.recipient].filter((e): e is string => Boolean(e));
    const existing = await findExisting(tx, domain, nameKey, emails);
    const keys = suppressionKeys({
        domain: domain ?? existing?.domain ?? null,
        nameKey,
        emails: [...emails, existing?.email, existing?.draftRecipient],
    });
    const suppressed = Boolean(existing?.doNotContact) || (await tx.suppression.count({ where: { key: { in: keys } } })) > 0;
    const stale = Boolean(existing && new Date(input.researchedAt) < existing.researchedAt);
    const warnings: string[] = [];
    const a = input.assessment;
    const d = suppressed ? null : input.draft;

    if (suppressed && input.draft) warnings.push('Do Not Contact: draft discarded. Delete any Gmail draft created for this business.');
    if (a && new Set(a.services.map((s) => s.service)).size < 5) warnings.push('Not all five services were assessed.');
    const category = a?.category ?? existing?.category ?? null;
    if (d && category !== 'A' && category !== 'B') warnings.push('Draft supplied for a business that is not Category A or B.');
    const draftIssues = d ? draftChecks(d.subject, d.body) : [];
    warnings.push(...draftIssues);

    const data = {
        ...known({
            website: input.website,
            industry: input.industry,
            location: input.location,
            contactName: input.contact?.name,
            contactRole: input.contact?.role,
            email: input.email,
            phone: input.phone,
            discoverySource: input.discoverySource,
            outreachEvidence: input.outreachEvidence as Prisma.InputJsonValue | undefined,
        }),
        ...(a
            ? {
                  category: a.category,
                  assessment: a as unknown as Prisma.InputJsonValue,
                  ...known({
                      opportunityScore: a.opportunityScore,
                      evidenceStrength: a.evidenceStrength,
                      buyingIntent: a.buyingIntent,
                      bestFitService: a.bestFitService,
                      proposedSolution: a.proposedSolution,
                      nextAction: a.nextAction,
                  }),
              }
            : {}),
        ...(d
            ? {
                  draftRecipient: d.recipient ?? input.email,
                  draftSubject: d.subject,
                  draftBody: d.body,
                  draftQuality: { runner: d.quality ?? null, issues: draftIssues },
                  gmailStatus: d.gmailStatus,
                  gmailDraftId: d.gmailDraftId,
                  draftUpdatedAt: new Date(d.updatedAt ?? input.researchedAt),
              }
            : {}),
    };

    let row: Prospect;
    let outcome: ImportItem['outcome'];
    if (!existing) {
        row = await tx.prospect.create({
            data: { ...data, domain, nameKey, companyName: input.companyName, researchedAt: new Date(input.researchedAt) },
        });
        outcome = 'created';
    } else if (suppressed || stale) {
        row = existing;
        outcome = suppressed ? 'suppressed' : 'stale';
    } else {
        row = await tx.prospect.update({
            where: { id: existing.id },
            data: { ...data, domain: existing.domain ?? domain, researchedAt: new Date(input.researchedAt) },
        });
        outcome = 'updated';
    }

    // Enforce owner decisions on the result. The import can only tighten them.
    const owner: Prisma.ProspectUpdateInput = {};
    if (suppressed) {
        outcome = 'suppressed';
        Object.assign(owner, { doNotContact: true, doNotContactAt: row.doNotContactAt ?? new Date(), stage: 'DO_NOT_CONTACT', eligibility: 'HOLD', approvedFingerprint: null });
    } else {
        const changed = row.eligibility === 'APPROVED' && row.approvedFingerprint !== offerFingerprint(row);
        if (changed) {
            Object.assign(owner, { eligibility: 'HOLD', approvedFingerprint: null });
            if (row.stage === 'APPROVED_FOR_SENDING') owner.stage = 'AWAITING_REVIEW';
            warnings.push('Recipient or offer changed after approval: back on HOLD for a new review.');
        } else if (!row.stageSetByOwner && AUTO_STAGES.includes(row.stage)) {
            owner.stage = researchStage(row);
        }
    }
    if (Object.keys(owner).length) row = await tx.prospect.update({ where: { id: row.id }, data: owner });

    await tx.prospectEvent.create({
        data: {
            prospectId: row.id,
            runId,
            type: 'research',
            summary: `Research ${outcome}${warnings.length ? `: ${warnings.join(' ')}` : ''}`,
            // History keeps what this run found, including runs too old to replace the current record.
            data: { researchedAt: input.researchedAt, assessment: a ?? null, evidence: input.outreachEvidence ?? null, draftSubject: d?.subject ?? null },
        },
    });

    return {
        companyName: row.companyName,
        prospectId: row.id,
        outcome,
        category: row.category,
        draftStored: Boolean(d) && (outcome === 'created' || outcome === 'updated'),
        gmailStatus: row.gmailStatus,
        eligibility: row.eligibility,
        doNotContact: row.doNotContact,
        warnings,
    };
}

export async function importResearch(db: PrismaClient, payload: ImportPayload): Promise<ImportResult> {
    const { run } = payload;
    const payloadHash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    return db.$transaction(
        async (tx) => {
            await lock(tx);
            const seen = await tx.researchRun.findUnique({ where: { runId: run.runId } });
            if (seen) {
                if (seen.payloadHash !== payloadHash) throw new ImportConflict(`Run ${run.runId} was already imported with different content.`);
                return { ...(seen.result as unknown as ImportResult), replayed: true };
            }
            const items: ImportItem[] = [];
            for (const p of payload.prospects) items.push(await importOne(tx, p, run.runId));
            const result: ImportResult = { runId: run.runId, replayed: false, items };
            await tx.researchRun.create({
                data: {
                    runId: run.runId,
                    payloadHash,
                    model: run.model,
                    modelCostUsd: run.modelCostUsd,
                    searchCostUsd: run.searchCostUsd,
                    completedAt: new Date(run.completedAt),
                    result: result as unknown as Prisma.InputJsonValue,
                },
            });
            return result;
        },
        { maxWait: 10_000, timeout: 50_000 }
    );
}

/** What OpenClaw must check before preparing any draft. */
export async function outreachStatus(db: PrismaClient) {
    const [suppressions, prospects] = await Promise.all([
        db.suppression.findMany({ select: { key: true } }),
        db.prospect.findMany({
            select: { id: true, companyName: true, domain: true, eligibility: true, stage: true, doNotContact: true, gmailStatus: true },
            orderBy: { companyName: 'asc' },
        }),
    ]);
    return { suppressed: suppressions.map((s) => s.key), prospects };
}

export type Decision =
    | { action: 'approve'; consentBasis: string; notes: string; fingerprint: string }
    | { action: 'reject' | 'hold' | 'dnc' | 'lift_dnc'; notes: string }
    | { action: 'stage'; stage: Stage; notes: string };

/** Applies an owner decision. Returns an error message, or null on success. */
export async function applyDecision(db: PrismaClient, id: string, decision: Decision): Promise<string | null> {
    return db.$transaction(async (tx) => {
        await lock(tx);
        const p = await tx.prospect.findUnique({ where: { id } });
        if (!p) return 'Prospect not found.';
        const notes = decision.notes.trim();
        const data: Prisma.ProspectUpdateInput = {};
        let summary: string;
        const toDnc = decision.action === 'dnc' || (decision.action === 'stage' && decision.stage === 'DO_NOT_CONTACT');

        if (toDnc) {
            const keys = suppressionKeys({ domain: p.domain, nameKey: p.nameKey, emails: [p.email, p.draftRecipient] });
            await tx.suppression.createMany({ data: keys.map((key) => ({ key, prospectId: id })), skipDuplicates: true });
            Object.assign(data, { doNotContact: true, doNotContactAt: new Date(), stage: 'DO_NOT_CONTACT', stageSetByOwner: true, eligibility: 'HOLD', approvedFingerprint: null });
            summary = 'Marked Do Not Contact';
        } else if (decision.action === 'lift_dnc') {
            if (!p.doNotContact) return 'This business is not marked Do Not Contact.';
            if (!notes) return 'Say why the Do Not Contact mark is being removed.';
            await tx.suppression.deleteMany({ where: { prospectId: id } });
            Object.assign(data, { doNotContact: false, doNotContactAt: null, stage: 'RESEARCHED', stageSetByOwner: false, eligibility: 'HOLD' });
            summary = 'Removed Do Not Contact';
        } else if (p.doNotContact) {
            return 'This business is marked Do Not Contact. Remove that mark first.';
        } else if (decision.action === 'approve') {
            const blocker = approvalBlocker(p, decision.consentBasis, notes);
            if (blocker) return blocker;
            if (decision.fingerprint !== offerFingerprint(p)) return 'The research changed while you were reviewing. Reload and check it again.';
            Object.assign(data, { eligibility: 'APPROVED', consentBasis: decision.consentBasis, approvedFingerprint: decision.fingerprint });
            if (AUTO_STAGES.includes(p.stage)) Object.assign(data, { stage: 'APPROVED_FOR_SENDING', stageSetByOwner: true });
            summary = `Approved (${decision.consentBasis}) for ${recipientOf(p)}`;
        } else if (decision.action === 'reject' || decision.action === 'hold') {
            Object.assign(data, { eligibility: decision.action === 'reject' ? 'REJECTED' : 'HOLD', approvedFingerprint: null });
            if (p.stage === 'APPROVED_FOR_SENDING') data.stage = 'AWAITING_REVIEW';
            summary = decision.action === 'reject' ? 'Outreach rejected' : 'Kept on HOLD';
        } else if (decision.action !== 'stage') {
            return 'Unsupported action.';
        } else {
            if (decision.stage === 'APPROVED_FOR_SENDING' && p.eligibility !== 'APPROVED') return 'Approve outreach eligibility first.';
            Object.assign(data, { stage: decision.stage, stageSetByOwner: true });
            summary = `Stage set to ${STAGES[decision.stage]}`;
        }

        if (decision.action !== 'stage' || toDnc) Object.assign(data, { reviewNotes: notes || p.reviewNotes, reviewedAt: new Date() });
        await tx.prospect.update({ where: { id }, data });
        await tx.prospectEvent.create({
            data: { prospectId: id, type: decision.action === 'stage' ? 'stage' : 'review', summary, data: { notes } },
        });
        return null;
    });
}
