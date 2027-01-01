import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkIntegrationKey } from '../../lib/prospects/auth.ts';
import { approvalBlocker, domainOf, draftChecks, importSchema, nameKeyOf, offerFingerprint } from '../../lib/prospects/core.ts';

const fixture = () => JSON.parse(readFileSync(new URL('./fixtures/run.json', import.meta.url)));
const bad = (edit) => {
    const p = fixture();
    edit(p);
    return !importSchema.safeParse(p).success;
};

test('the integration key fails closed', () => {
    const key = 'k'.repeat(40);
    assert.equal(checkIntegrationKey(`Bearer ${key}`, undefined), 'unconfigured');
    assert.equal(checkIntegrationKey('Bearer short', 'short'), 'unconfigured');
    assert.equal(checkIntegrationKey(null, key), 'unauthorized');
    assert.equal(checkIntegrationKey(key, key), 'unauthorized');
    assert.equal(checkIntegrationKey(`Bearer ${key}x`, key), 'unauthorized');
    assert.equal(checkIntegrationKey(`Bearer ${key}`, key), 'ok');
});

test('validation rejects unknown fields, unsafe links and bad values', () => {
    assert.ok(importSchema.safeParse(fixture()).success);
    assert.ok(bad((p) => (p.prospects[0].dateOfBirth = '1980-01-01')));
    assert.ok(bad((p) => (p.prospects[0].website = 'javascript:alert(1)')));
    assert.ok(bad((p) => (p.prospects[0].assessment.observations[0].sourceUrl = 'data:text/html,x')));
    assert.ok(bad((p) => (p.prospects[0].email = 'not-an-email')));
    assert.ok(bad((p) => (p.prospects[0].assessment.category = 'E')));
    assert.ok(bad((p) => (p.run.runId = '../x')));
    // The import cannot carry owner decisions at all.
    assert.ok(bad((p) => (p.prospects[0].eligibility = 'APPROVED')));
    assert.ok(bad((p) => (p.prospects[0].stage = 'WON')));
});

test('identity ignores www, legal suffixes and shared hosts', () => {
    assert.equal(domainOf('https://WWW.Example.com.au/contact'), 'example.com.au');
    assert.equal(domainOf('https://facebook.com/somebusiness'), null);
    assert.equal(nameKeyOf('QA Signs Pty Ltd'), nameKeyOf('qa-signs'));
});

test('approval needs a real basis, and any offer change alters the fingerprint', () => {
    const p = { doNotContact: false, email: 'a@b.test', draftRecipient: null, bestFitService: 'x', proposedSolution: 's', draftSubject: 't', draftBody: 'b', outreachEvidence: { emailSourceUrl: 'https://b.test', restrictions: { found: null } } };
    assert.match(approvalBlocker(p, 'INFERRED', 'note'), /no published/);
    assert.match(approvalBlocker(p, 'PUBLIC_ADDRESS', 'note'), /consent basis/);
    assert.match(approvalBlocker(p, 'EXPRESS', ' '), /note/);
    assert.equal(approvalBlocker(p, 'EXPRESS', 'asked by phone'), null);
    assert.match(approvalBlocker({ ...p, doNotContact: true }, 'EXPRESS', 'n'), /Do Not Contact/);
    for (const change of [{ draftRecipient: 'c@b.test' }, { proposedSolution: 'other' }, { draftBody: 'other' }]) {
        assert.notEqual(offerFingerprint({ ...p, ...change }), offerFingerprint(p));
    }
    assert.equal(offerFingerprint({ ...p, draftBody: 'b  ' }), offerFingerprint(p));
});

test('draft checks flag missing identification, opt-out and placeholders', () => {
    assert.deepEqual(draftChecks('Hi', 'Altiq Design altiqdesign.com. Reply no thanks.'), []);
    assert.equal(draftChecks('Hi', 'See [PASTE_DEMO_LINK]').length, 4);
});
