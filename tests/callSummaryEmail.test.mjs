import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCallSummaryEmail, sendCallSummaryEmail } from '../lib/callSummaryEmail.ts';

const input = {
    callId: 'call_1', to: 'owner@example.test', businessName: 'Test Plumbing', callerNumber: '+61400000000', durationSeconds: 95,
    summary: 'Burst pipe under the sink.', isEmergency: true, dashboardUrl: 'https://example.test/dashboard',
    analysis: { caller_name: 'Sam <b>', suburb: 'Newstead', job_description: 'Burst pipe' },
};

// In-memory stand-ins with the same rules as the real ones: one holder per call, only failures are retried.
function fakes({ verified = true, results = [{ ok: true, providerId: 'm1' }] } = {}) {
    const rows = new Map();
    const sent = [];
    return {
        rows,
        sent,
        deps: {
            isVerified: async () => verified,
            claim: async (id) => {
                const row = rows.get(id);
                if (row && row.status !== 'failed') return 'duplicate';
                rows.set(id, { status: 'sending' });
                return 'claimed';
            },
            finish: async (id, status, detail) => void rows.set(id, { status, ...detail }),
            send: async (message, key) => {
                sent.push({ ...message, key });
                return results[Math.min(sent.length - 1, results.length - 1)];
            },
        },
    };
}

test('sends caller details to the client once and records it', async () => {
    const f = fakes();
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'sent');
    const [m] = f.sent;
    assert.equal(m.to, 'owner@example.test');
    assert.equal(m.key, 'call-summary/call_1');
    for (const part of ['Urgent', '+61400000000', 'Newstead', 'Burst pipe under the sink.']) assert.ok(m.html.includes(part), part);
    assert.ok(m.html.includes('Sam &lt;b&gt;'));
    assert.ok(!m.subject.includes('Sam') && !m.subject.includes('+61'));
    assert.equal(f.rows.get('call_1').status, 'sent');
});

test('repeated and concurrent webhooks do not send twice', async () => {
    const f = fakes();
    const outcomes = await Promise.all([1, 2, 3].map(() => sendCallSummaryEmail(input, f.deps)));
    outcomes.push(await sendCallSummaryEmail(input, f.deps));
    assert.equal(outcomes.filter((o) => o === 'sent').length, 1);
    assert.equal(f.sent.length, 1);
});

test('a missing summary and missing details still produce a usable email', async () => {
    const { html } = buildCallSummaryEmail({ ...input, summary: null, analysis: {}, isEmergency: false });
    assert.ok(html.includes('No summary was generated'));
    assert.ok(html.includes('+61400000000'));
    assert.ok(!html.includes('Suburb') && !html.includes('Urgency') && !html.includes('null'));
});

test('an unverified address gets nothing', async () => {
    const f = fakes({ verified: false });
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'skipped');
    assert.equal(f.sent.length, 0);
    assert.equal(f.rows.get('call_1').reason, 'email_not_verified');
});

test('a temporary failure asks for redelivery and then succeeds', async () => {
    const f = fakes({ results: [{ ok: false, retryable: true, reason: 'http_500' }, { ok: true }] });
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'retry');
    assert.equal(f.rows.get('call_1').status, 'failed');
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'sent');
});

test('a permanent failure is recorded without asking for redelivery', async () => {
    const f = fakes({ results: [{ ok: false, retryable: false, reason: 'http_422' }] });
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'failed');
    assert.equal(f.rows.get('call_1').reason, 'http_422');
});

test('nothing is sent when the delivery table is unavailable, and logs carry no personal data', async (t) => {
    const logged = t.mock.method(console, 'error', () => {});
    const f = fakes();
    f.deps.claim = async () => {
        throw new Error('relation does not exist; to=owner@example.test');
    };
    assert.equal(await sendCallSummaryEmail(input, f.deps), 'failed');
    assert.equal(f.sent.length, 0);
    assert.doesNotMatch(JSON.stringify(logged.mock.calls.map((c) => c.arguments)), /example\.test|61400|Burst|Sam/);
});
