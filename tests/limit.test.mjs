import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLimit, DAY, windowStart } from '../lib/limit.ts';

const store = () => {
    const rows = new Map();
    const hit = async (key, window, max) => {
        const k = `${key}|${window}`;
        if ((rows.get(k) ?? 0) >= max) return false;
        rows.set(k, (rows.get(k) ?? 0) + 1);
        return true;
    };
    return { rows, hit };
};
const T = Date.parse('2026-12-29T10:07:30Z');
const rule = { name: 'x.ip', max: 2, seconds: 600 };

test('windows start with the UTC date, so daily cleanup keeps today', () => {
    assert.equal(windowStart(T, 600), '2026-12-29T10:00');
    assert.equal(windowStart(T, DAY), '2026-12-29');
    assert.ok(windowStart(T, 60) >= '2026-12-29' && '2026-12-28T23:59' < '2026-12-29');
});

test('limits each subject, reports the wait, and resets in the next window', async () => {
    let now = T;
    const s = store();
    const limit = createLimit(s.hit, 'salt', () => now);
    assert.equal(await limit('1.2.3.4', rule), 0);
    assert.equal(await limit('1.2.3.4', rule), 0);
    assert.equal(await limit('1.2.3.4', rule), 150); // 10:07:30 -> 10:10:00
    assert.equal(await limit('5.6.7.8', rule), 0);
    now += 150_000;
    assert.equal(await limit('1.2.3.4', rule), 0);
});

test('stores no address or email, and two instances share one count', async () => {
    const s = store();
    const a = createLimit(s.hit, 'salt', () => T), b = createLimit(s.hit, 'salt', () => T);
    await a('person@example.com', rule);
    await b('person@example.com', rule);
    assert.ok((await a('person@example.com', rule)) > 0);
    assert.ok(![...s.rows.keys()].some((k) => k.includes('person') || k.includes('example')));
});

test('a full rule stops the later rules from being counted', async () => {
    const s = store();
    const limit = createLimit(s.hit, 'salt', () => T);
    const first = { name: 'a', max: 1, seconds: 60 }, second = { name: 'b', max: 5, seconds: DAY };
    await limit('u', first, second);
    assert.ok((await limit('u', first, second)) > 0);
    assert.equal([...s.rows].find(([k]) => k.startsWith('rl:b:'))[1], 1);
});

test('still limits, per instance, when the store is down', async (t) => {
    t.mock.method(console, 'error', () => {});
    t.mock.method(console, 'warn', () => {});
    const limit = createLimit(async () => { throw new Error('down'); }, 'salt', () => T);
    assert.equal(await limit('u', rule), 0);
    assert.equal(await limit('u', rule), 0);
    assert.ok((await limit('u', rule)) > 0);
});
