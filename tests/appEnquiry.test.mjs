import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appDetailsSchema, appMessage, looksLikeSecret } from '../lib/appEnquiry.ts';

const valid = { technologies: ['Next.js', 'Stripe'], status: 'Live with real users', problem: 'Users can see the wrong records.', outcome: 'Each user sees only their own.' };

test('accepts a complete enquiry and lists every answer in the message', () => {
    const d = appDetailsSchema.parse({ ...valid, builtWith: 'Lovable' });
    const m = appMessage(d);
    for (const part of ['Next.js, Stripe', 'Lovable', 'Live with real users', valid.problem, valid.outcome]) assert.ok(m.includes(part), part);
});

test('rejects missing or unknown answers', () => {
    for (const bad of [{ ...valid, technologies: [] }, { ...valid, technologies: ['COBOL'] }, { ...valid, status: '' }, { ...valid, problem: 'short' }, { ...valid, outcome: 'x'.repeat(501) }]) {
        assert.equal(appDetailsSchema.safeParse(bad).success, false);
    }
});

test('refuses text that looks like a credential', () => {
    // Invented values, assembled at run time so no scanner mistakes them for real keys.
    const samples = ['sk_' + 'live_' + 'a'.repeat(20), 'whsec_' + 'b'.repeat(20), 'postgres' + '://admin:hunter2@db.example.test/app', 'password: hunter2', 'AKIA' + 'ABCDEFGHIJKLMNOP'];
    for (const s of samples) {
        assert.equal(looksLikeSecret(`It fails with ${s} set`), true, s);
        assert.equal(appDetailsSchema.safeParse({ ...valid, problem: `It fails with ${s} set` }).success, false, s);
    }
});

test('allows ordinary descriptions that mention keys and passwords', () => {
    for (const s of ['Password reset does not work', 'The API key page is blank', 'Stripe webhooks fail after checkout']) assert.equal(looksLikeSecret(s), false, s);
});
