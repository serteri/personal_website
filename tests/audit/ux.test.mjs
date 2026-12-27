import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leadErrors, urlError } from '../../lib/auditValidation.ts';
import { headline } from '../../lib/audit/summary.ts';
import { normalizeTarget } from '../../lib/audit/url.ts';

test('every address the server accepts is accepted by the form', () => {
    for (const ok of ['yourbusiness.com.au', ' https://www.x.com/a?b=1 ', 'http://x.com/@handle', 'x.com:443', 'münchen.de', 'x.com.']) {
        assert.doesNotThrow(() => normalizeTarget(ok), ok);
        assert.equal(urlError(ok), '', ok);
    }
});

test('each mistake gets its own message', () => {
    const messages = ['', 'my site.com', 'me@business.com.au', 'localhost', '192.168.0.1', 'ftp://x.com', 'https://'].map(urlError);
    assert.ok(messages.every(Boolean));
    assert.equal(new Set(messages).size, messages.length);
});

test('lead form errors', () => {
    assert.deepEqual(Object.keys(leadErrors({ wants: false, name: ' ', email: 'a@b', phone: '12', consent: false })), ['wants', 'name', 'email', 'phone', 'consent']);
    assert.deepEqual(leadErrors({ wants: true, name: 'A', email: 'a@b.com', phone: '', consent: true }), {});
});

test('the headline does not overstate an incomplete audit', () => {
    const report = { findings: [{ id: 'x', severity: 'medium' }], notChecked: [{ check: 'c' }], partial: false, pagesChecked: 1 };
    assert.match(headline(report), /^No urgent issues found in the completed checks\./);
    assert.match(headline({ ...report, notChecked: [] }), /^No urgent issues found\. /);
    assert.equal(headline({ ...report, findings: [{ id: 'unreachable', severity: 'high' }] }), 'We could not reach this website.');
});
