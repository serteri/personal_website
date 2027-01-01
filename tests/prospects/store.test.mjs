// Runs only against a scratch database: PROSPECTS_TEST_DATABASE_URL=postgresql://…@localhost/…
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, beforeEach, test } from 'node:test';
import { PrismaClient } from '@prisma/client';
import { importSchema, offerFingerprint } from '../../lib/prospects/core.ts';
import { applyDecision, importResearch, ImportConflict, outreachStatus } from '../../lib/prospects/store.ts';

const url = process.env.PROSPECTS_TEST_DATABASE_URL;
// These tests empty the tables, so they refuse anything that is not on this machine.
const skip = !url || !['localhost', '127.0.0.1'].includes(new URL(url).hostname);
const db = skip ? null : new PrismaClient({ datasources: { db: { url } } });

const fixture = JSON.parse(readFileSync(new URL('./fixtures/run.json', import.meta.url)));
const payload = (runId, edit = () => {}) => {
    const p = structuredClone(fixture);
    p.run.runId = runId;
    edit(p.prospects[0], p);
    return importSchema.parse(p);
};
const later = (p) => (p.researchedAt = '2027-01-02T05:00:00+10:00');
const first = () => db.prospect.findUnique({ where: { domain: 'example-aircon.test' } });
const approve = async () => {
    const p = await first();
    return applyDecision(db, p.id, { action: 'approve', consentBasis: 'EXPRESS', notes: 'Asked us to email.', fingerprint: offerFingerprint(p) });
};

beforeEach(async () => {
    if (skip) return;
    await db.prospect.deleteMany();
    await db.researchRun.deleteMany();
    await db.suppression.deleteMany();
});
after(() => db?.$disconnect());

test('imports once; replays and concurrent repeats create nothing', { skip }, async () => {
    const [a, b] = await Promise.all([importResearch(db, payload('run-1')), importResearch(db, payload('run-1'))]);
    assert.deepEqual([a.replayed, b.replayed].sort(), [false, true]);
    assert.equal(await db.prospect.count(), 2);
    const p = await first();
    assert.deepEqual([p.eligibility, p.stage, p.gmailStatus], ['HOLD', 'DRAFT_PREPARED', 'SAVED']);
    await assert.rejects(importResearch(db, payload('run-1', (x) => (x.phone = '1'))), ImportConflict);
});

test('the same company under another address form is not duplicated', { skip }, async () => {
    await importResearch(db, payload('run-1'));
    await importResearch(db, payload('run-2', (p) => ((p.website = 'http://example-aircon.test/home'), (p.companyName = 'Example Aircon'), later(p))));
    await importResearch(db, payload('run-3', (p) => (delete p.website, later(p))));
    assert.equal(await db.prospect.count(), 2);
});

test('approval survives identical research and is withdrawn when the offer changes', { skip }, async () => {
    await importResearch(db, payload('run-1'));
    assert.equal(await approve(), null);
    await importResearch(db, payload('run-2', later));
    let p = await first();
    assert.deepEqual([p.eligibility, p.stage, p.consentBasis], ['APPROVED', 'APPROVED_FOR_SENDING', 'EXPRESS']);
    await importResearch(db, payload('run-3', (x) => (later(x), (x.draft.recipient = 'boss@example-aircon.test'))));
    p = await first();
    assert.deepEqual([p.eligibility, p.stage, p.reviewNotes], ['HOLD', 'AWAITING_REVIEW', 'Asked us to email.']);
});

test('the owner stage is kept, and older research does not replace newer', { skip }, async () => {
    await importResearch(db, payload('run-1'));
    await applyDecision(db, (await first()).id, { action: 'stage', stage: 'MEETING_BOOKED', notes: '' });
    await importResearch(db, payload('run-2', (p) => (later(p), delete p.draft)));
    await importResearch(db, payload('run-3', (p) => (p.assessment.category = 'D')));
    const p = await first();
    assert.deepEqual([p.stage, p.category, p.draftSubject], ['MEETING_BOOKED', 'A', 'After-hours calls']);
});

test('Do Not Contact blocks drafts, even for the same business under a new domain', { skip }, async () => {
    await importResearch(db, payload('run-1'));
    await applyDecision(db, (await first()).id, { action: 'dnc', notes: 'Asked to stop.' });
    assert.ok((await outreachStatus(db)).suppressed.includes('email:info@example-aircon.test'));

    const result = await importResearch(db, payload('run-2', (p) => (later(p), (p.draft.body = 'NEW BODY altiq'))));
    assert.equal(result.items[0].outcome, 'suppressed');
    assert.equal(result.items[0].draftStored, false);
    assert.doesNotMatch((await first()).draftBody, /NEW BODY/);

    // Same name, new website and new address: nothing but the name links it to the suppressed business.
    const other = (p) => ((p.website = 'https://new-domain.test'), (p.email = p.draft.recipient = 'hello@new-domain.test'), later(p));
    await importResearch(db, payload('run-3', other));
    const moved = await db.prospect.findUnique({ where: { domain: 'new-domain.test' } });
    assert.deepEqual([moved.doNotContact, moved.draftBody, moved.stage], [true, null, 'DO_NOT_CONTACT']);

    assert.match(await applyDecision(db, moved.id, { action: 'stage', stage: 'CONTACTED', notes: '' }), /Do Not Contact/);
});

test('approval is refused if the research changed after the page was loaded', { skip }, async () => {
    await importResearch(db, payload('run-1'));
    const old = offerFingerprint(await first());
    await importResearch(db, payload('run-2', (p) => (later(p), (p.assessment.proposedSolution = 'Something else'))));
    const error = await applyDecision(db, (await first()).id, { action: 'approve', consentBasis: 'EXPRESS', notes: 'n', fingerprint: old });
    assert.match(error, /changed while you were reviewing/);
});
