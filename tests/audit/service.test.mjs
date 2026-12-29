import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CONSENT_TEXT, getAudit, startAudit, submitLead } from '../../lib/audit/service.ts';
import { band, categoryStatus, headline } from '../../lib/audit/summary.ts';

function setup(over = {}) {
    const runs = new Map();
    const counts = new Map();
    const leads = [];
    const jobs = [];
    let now = new Date('2026-12-27T00:00:00Z');
    let n = 0;
    const store = {
        findCached: async (k, since) => [...runs.values()].find((r) => r.urlKey === k && r.status === 'complete' && r.createdAt >= since)?.id ?? null,
        findActive: async (k) => [...runs.values()].find((r) => r.urlKey === k && r.status === 'running') ?? null,
        create: async (k) => {
            const active = await store.findActive(k);
            if (active) return { id: active.id, created: false };
            const id = `run${String(++n).padStart(19, '0')}`;
            runs.set(id, { id, urlKey: k, status: 'running', report: null, createdAt: now });
            return { id, created: true };
        },
        finish: async (id, status, report) => Object.assign(runs.get(id), { status, report }),
        get: async (id) => runs.get(id) ?? null,
        hit: async (key, day, limit) => {
            const c = counts.get(`${key}|${day}`) ?? 0;
            if (c >= limit) return false;
            counts.set(`${key}|${day}`, c + 1);
            return true;
        },
        addLead: async (l) => leads.push(l),
        cleanup: async () => {},
    };
    const deps = {
        store, limits: { perIpDaily: 3, globalDaily: 4, cacheHours: 24 },
        verifyBot: async (t) => t === 'good', hashIp: (ip) => `h${ip.length}${ip}`,
        run: async (u) => ({ url: u.href, partial: false }),
        schedule: (w) => jobs.push(w), now: () => now, notify: async () => {},
        ...over,
    };
    return { deps, runs, leads, jobs, later: (ms) => (now = new Date(now.getTime() + ms)), start: (url, ip = '1.1.1.1', token = 'good') => startAudit({ url, ip, token }, deps) };
}

test('rejects invalid addresses and failed bot checks before doing any work', async () => {
    const t = setup();
    assert.equal((await t.start('http://localhost')).status, 400);
    assert.equal((await t.start(42)).status, 400);
    assert.equal((await t.start('example.com', '1.1.1.1', 'bad')).status, 403);
    assert.equal((await t.start('example.com', '1.1.1.1', '')).status, 403);
    assert.equal(t.runs.size, 0);
});

test('runs once, de-duplicates while running and then serves the cache', async () => {
    const t = setup();
    const first = await t.start('example.com/?utm=1');
    const second = await t.start('https://example.com/');
    assert.equal(second.body.id, first.body.id);
    assert.equal(t.jobs.length, 1);
    assert.deepEqual((await getAudit(first.body.id, t.deps)).body, { status: 'running' });
    await t.jobs[0]();
    assert.equal((await getAudit(first.body.id, t.deps)).body.status, 'complete');
    assert.deepEqual((await t.start('example.com')).body, { id: first.body.id, cached: true });
    t.later(25 * 3_600_000);
    assert.notEqual((await t.start('example.com')).body.id, first.body.id);
});

test('enforces per-visitor and global daily limits', async () => {
    const t = setup();
    for (const i of [1, 2, 3]) assert.equal((await t.start(`a${i}.com`)).status, 202);
    assert.equal((await t.start('a4.com')).status, 429);
    assert.equal((await t.start('b1.com', '2.2.2.2')).status, 202);
    assert.match((await t.start('b2.com', '2.2.2.2')).body.error, /capacity/);
    t.later(24 * 3_600_000);
    assert.equal((await t.start('a4.com')).status, 202);
});

test('failed and abandoned runs end as failed, without internal detail', async () => {
    const t = setup({ run: async () => { throw new Error('secret internal detail'); } });
    const { body } = await t.start('example.com');
    const log = console.error;
    console.error = () => {};
    await t.jobs[0]();
    console.error = log;
    assert.deepEqual((await getAudit(body.id, t.deps)).body, { status: 'failed' });

    const stuck = setup();
    const s = await stuck.start('example.com');
    stuck.later(151_000);
    assert.deepEqual((await getAudit(s.body.id, stuck.deps)).body, { status: 'failed' });
    assert.equal((await getAudit('../etc', stuck.deps)).status, 404);
});

test('contact requests need consent, a choice and a finished audit', async () => {
    const t = setup();
    const { body } = await t.start('example.com');
    await t.jobs[0]();
    const ok = { id: body.id, name: 'Sam\r\nBcc: x', email: 'Sam@Example.com', consent: true, wantsReport: true };
    const send = (over, ip = '3.3.3.3') => submitLead({ ...ok, ...over }, ip, t.deps);
    assert.equal((await send({ consent: 'yes' })).status, 400);
    assert.equal((await send({ email: 'a@b.com, c@d.com' })).status, 400);
    assert.equal((await send({ wantsReport: false })).status, 400);
    assert.equal((await send({ id: 'nope' })).status, 404);
    assert.equal((await send({ company: 'bot' })).status, 200);
    assert.equal(t.leads.length, 0);
    assert.equal((await send({})).status, 200);
    assert.equal(t.leads[0].email, 'sam@example.com');
    assert.ok(!/[\r\n]/.test(t.leads[0].name));
    assert.equal(t.leads[0].consentText, CONSENT_TEXT);
    assert.ok(t.leads[0].website.startsWith('http'), 'the audited address is kept on the request');
    assert.ok(!/[?#]/.test(t.leads[0].website), 'no query or fragment is stored');
    await send({});
    await send({});
    assert.equal((await send({})).status, 429);
});

test('a failed admin email still confirms the saved request', async () => {
    const t = setup({ notify: async () => { throw new Error('resend down'); } });
    const { body } = await t.start('example.com');
    await t.jobs[0]();
    const log = console.error;
    console.error = () => {};
    const r = await submitLead({ id: body.id, name: 'Sam', email: 's@e.com', consent: true, wantsAdvice: true }, '1.2.3.4', t.deps);
    console.error = log;
    assert.equal(r.status, 200);
    assert.equal(t.leads.length, 1);
});

test('the form shows the consent wording that is stored', () => {
    const form = readFileSync(new URL('../../components/audit/LeadForm.tsx', import.meta.url), 'utf8');
    assert.ok(form.includes(CONSENT_TEXT));
});

test('a category is never shown as clear when it was not checked', () => {
    const base = { findings: [], notChecked: [], scores: [], metrics: [], pagesChecked: 1 };
    assert.equal(categoryStatus(base, 'performance').state, 'not_checked');
    assert.equal(categoryStatus(base, 'seo').state, 'clear');
    assert.equal(categoryStatus({ ...base, pagesChecked: 0 }, 'seo').state, 'not_checked');
    assert.equal(categoryStatus({ ...base, notChecked: [{ category: 'mobile', check: 'Horizontal overflow' }] }, 'mobile').state, 'partly');
    assert.equal(categoryStatus({ ...base, notChecked: [{ category: 'conversion', check: 'Contact and enquiry options' }] }, 'conversion').state, 'not_checked');
    assert.equal(headline({ ...base, pagesChecked: 0 }), 'We could not check this page.');
    assert.equal(headline({ ...base, findings: [{ severity: 'high' }] }), '1 issue needs attention first.');
    assert.match(headline({ ...base, partial: true, findings: [{ severity: 'medium' }] }), /in the completed checks/);
    assert.deepEqual([band(49), band(50), band(89), band(90)], ['Poor', 'Needs work', 'Needs work', 'Good']);
});
