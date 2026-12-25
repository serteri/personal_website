import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alertAdmin, buildSummaryAlert } from '../lib/callSummaryAlert.ts';
import { sendCallSummaryEmail } from '../lib/callSummaryEmail.ts';

const alert = { callId: 'call_1', reason: 'http_422', retryable: false, at: new Date('2026-01-02T03:04:05Z') };
const call = {
    callId: 'call_1', to: 'owner@example.test', businessName: 'Test Plumbing', callerNumber: '+61400000000', durationSeconds: 5,
    summary: 'Burst pipe', isEmergency: false, analysis: { caller_name: 'Sam' }, dashboardUrl: 'https://example.test',
};

function fakes({ ok = true } = {}) {
    const rows = new Set();
    const sent = [];
    return {
        rows,
        sent,
        deps: {
            claim: async (id) => !rows.has(id) && Boolean(rows.add(id)),
            release: async (id) => void rows.delete(id),
            send: async (message, key) => (sent.push({ ...message, key }), { ok, reason: ok ? undefined : 'http_503' }),
        },
    };
}

// Runs the real summary flow and collects what it reports.
async function reports(overrides) {
    const seen = [];
    const outcome = await sendCallSummaryEmail(call, {
        isVerified: async () => true,
        claim: async () => 'claimed',
        finish: async () => {},
        send: async () => ({ ok: true }),
        report: (reason, retryable) => seen.push([reason, retryable]),
        ...overrides,
    });
    return { outcome, seen };
}
const boom = async () => {
    throw new Error('db down for owner@example.test');
};

test('the alert carries the call id, reason and time, and nothing personal', () => {
    const { subject, html } = buildSummaryAlert(alert);
    for (const part of ['call_1', 'http_422', '2026-01-02T03:04:05.000Z']) assert.ok(html.includes(part), part);
    assert.doesNotMatch(subject + html, /Sam|Burst|61400|example\.test|Plumbing/);
    assert.doesNotMatch(buildSummaryAlert({ ...alert, reason: 'bad <owner@example.test>' }).html, /<owner|@/);
});

test('concurrent and repeated failures of one call raise one alert', async () => {
    const f = fakes();
    const outcomes = await Promise.all([1, 2, 3].map(() => alertAdmin(alert, 'admin@example.test', f.deps)));
    outcomes.push(await alertAdmin({ ...alert, at: new Date() }, 'admin@example.test', f.deps));
    assert.equal(outcomes.filter((o) => o === 'sent').length, 1);
    assert.equal(f.sent.length, 1);
    assert.equal(f.sent[0].key, 'call-summary-alert/call_1');
});

test('a failed alert is released, and alerting never throws', async (t) => {
    t.mock.method(console, 'error', () => {});
    const f = fakes({ ok: false });
    assert.equal(await alertAdmin(alert, 'admin@example.test', f.deps), 'failed');
    assert.equal(f.rows.size, 0);
    assert.equal(await alertAdmin(alert, 'admin@example.test', { ...f.deps, send: boom }), 'failed');
    assert.equal(await alertAdmin(alert, undefined, f.deps), 'unconfigured');
});

test('the alert still goes out when its record cannot be written', async () => {
    const f = fakes();
    assert.equal(await alertAdmin(alert, 'admin@example.test', { ...f.deps, claim: boom }), 'sent');
});

test('only summaries that should have gone out are reported', async (t) => {
    t.mock.method(console, 'error', () => {});
    assert.deepEqual((await reports({})).seen, []);
    assert.deepEqual((await reports({ claim: async () => 'duplicate', isVerified: async () => false })).seen, []);
    assert.deepEqual((await reports({ isVerified: async () => false })).seen, [['email_not_verified', false]]);
    assert.deepEqual((await reports({ send: async () => ({ ok: false, retryable: true, reason: 'http_500' }) })).seen, [['http_500', true]]);
    assert.deepEqual((await reports({ claim: boom })).seen, [['delivery_record_error', false]]);
    assert.deepEqual((await reports({ finish: boom })).seen, []); // accepted by the provider, only the record failed
});

test('a report that throws does not change the outcome', async (t) => {
    t.mock.method(console, 'error', () => {});
    const { outcome } = await reports({
        send: async () => ({ ok: false, retryable: true, reason: 'http_500' }),
        report: () => {
            throw new Error('nope');
        },
    });
    assert.equal(outcome, 'retry');
});
