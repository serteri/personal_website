import assert from 'node:assert/strict';
import { test } from 'node:test';
import { configured, createLimit, DAY, memoryStore, windowStart } from '../lib/limit.ts';

const T = Date.parse('2026-12-29T10:07:30Z');
const ip = { name: 'x.ip', max: 2, seconds: 600 };
const quiet = (t) => ['error', 'warn'].forEach((m) => t.mock.method(console, m, () => {}));
const spy = () => {
    const store = memoryStore();
    const keys = [];
    return { keys, store: { ...store, take: (e) => (keys.push(...e.map((x) => x.key)), store.take(e)) } };
};

test('windows start with the UTC date, so daily cleanup keeps today', () => {
    assert.equal(windowStart(T, 600), '2026-12-29T10:00');
    assert.equal(windowStart(T, 180), '2026-12-29T10:06');
    assert.equal(windowStart(T, DAY), '2026-12-29');
});

test('limits each subject, reports the wait, and resets in the next window', async (t) => {
    quiet(t);
    let now = T;
    const limit = createLimit(memoryStore(), 'salt', { now: () => now });
    assert.ok((await limit([ip, 'a'])).ok);
    assert.ok((await limit([ip, 'a'])).ok);
    const full = await limit([ip, 'a']);
    assert.deepEqual([full.ok, full.blocked, full.retryAfter], [false, 'x.ip', 150]);
    assert.ok((await limit([ip, 'b'])).ok);
    now += 150_000;
    assert.ok((await limit([ip, 'a'])).ok);
});

test('all or nothing: a request refused by one rule uses up no other', async (t) => {
    quiet(t);
    const limit = createLimit(memoryStore(), 'salt', { now: () => T });
    const site = { name: 'x.all', max: 1, seconds: DAY };
    assert.ok((await limit([ip, 'a'], [site])).ok);
    for (let i = 0; i < 5; i++) assert.equal((await limit([ip, 'b'], [site])).blocked, 'x.all');
    assert.ok((await limit([ip, 'b'])).ok);
    assert.ok((await limit([ip, 'b'])).ok);
});

test('release hands a place back once only', async (t) => {
    quiet(t);
    const limit = createLimit(memoryStore(), 'salt', { now: () => T });
    const first = await limit([ip, 'a']);
    await limit([ip, 'a']);
    await first.release();
    await first.release();
    assert.ok((await limit([ip, 'a'])).ok);
    assert.ok(!(await limit([ip, 'a'])).ok);
});

test('stores no address or email, and two instances share one count', async (t) => {
    quiet(t);
    const s = spy();
    const a = createLimit(s.store, 'salt', { now: () => T }), b = createLimit(s.store, 'salt', { now: () => T });
    await a([ip, 'person@example.com']);
    await b([ip, 'person@example.com']);
    assert.ok(!(await a([ip, 'person@example.com'])).ok);
    assert.ok(!s.keys.some((k) => k.includes('person') || k.includes('example')));
});

test('alerts once at 80%, and again only if sending failed', async (t) => {
    quiet(t);
    const sent = [];
    let failed;
    const limit = createLimit(memoryStore(), 'salt', { now: () => T, onAlert: (alert, f) => (sent.push(alert.count), (failed = f)) });
    const site = { name: 'x.all', max: 10, seconds: DAY, alert: true };
    for (let i = 0; i < 7; i++) await limit([site]);
    assert.deepEqual(sent, []);
    await limit([site]);
    await limit([site]);
    assert.deepEqual(sent, [8]);
    await failed();
    await limit([site]);
    assert.deepEqual(sent, [8, 10]);
});

test('still limits, per instance, when the store is down', async (t) => {
    quiet(t);
    const down = async () => { throw new Error('down'); };
    const limit = createLimit({ take: down, give: down }, 'salt', { now: () => T });
    const first = await limit([ip, 'a']);
    assert.ok(first.ok);
    assert.ok((await limit([ip, 'a'])).ok);
    assert.ok(!(await limit([ip, 'a'])).ok);
    await first.release(); // goes to the same fallback store
    assert.ok((await limit([ip, 'a'])).ok);
});

test('a configured limit must be a whole number of at least 1', () => {
    assert.equal(configured('25', 10), 25);
    for (const bad of [undefined, '', '0', '-3', '2.5', 'ten']) assert.equal(configured(bad, 10), 10);
});
