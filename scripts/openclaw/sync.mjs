#!/usr/bin/env node
// Sends a finished research run to the admin panel. No dependencies (Node 18+).
//   node sync.mjs --status               suppression list and review status (run BEFORE drafting)
//   node sync.mjs results.json           import a run (docs/sales-prospects.md)
//   node sync.mjs results.json --check   validate the file's shape locally, send nothing
// Env: ALTIQ_URL (default https://www.altiqdesign.com), OPENCLAW_INGEST_KEY.
// Exit 0 = synchronised; 1 = failed. The results file is never modified, so a failed run can be re-sent.
import { readFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const done = (ok, data) => {
    console.log(JSON.stringify({ ok, ...data }, null, 2));
    process.exit(ok ? 0 : 1);
};

const base = (process.env.ALTIQ_URL || 'https://www.altiqdesign.com').replace(/\/$/, '');
const file = args.find((a) => !a.startsWith('--'));
let body;
if (file) {
    try {
        body = await readFile(file, 'utf8');
        const p = JSON.parse(body);
        if (p.schemaVersion !== 1 || !p.run?.runId || !Array.isArray(p.prospects)) throw new Error('needs schemaVersion 1, run.runId and prospects[]');
    } catch (error) {
        done(false, { error: `Cannot use ${file}: ${error.message}` });
    }
    if (args.includes('--check')) done(true, { checked: file });
} else if (!args.includes('--status')) {
    done(false, { error: 'Usage: sync.mjs <results.json> [--check] | --status' });
}

const key = process.env.OPENCLAW_INGEST_KEY;
if (!key) done(false, { error: 'OPENCLAW_INGEST_KEY is not set.' });
const url = new URL(file ? '/api/integrations/openclaw/research' : '/api/integrations/openclaw/status', `${base}/`);
if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) done(false, { error: 'Refusing to send the key without HTTPS.' });

let last = 'unknown error';
for (let attempt = 1; attempt <= 3; attempt++) {
    try {
        const res = await fetch(url, {
            method: file ? 'POST' : 'GET',
            headers: { Authorization: `Bearer ${key}`, ...(file && { 'Content-Type': 'application/json' }) },
            body,
            redirect: 'error', // a redirect would mean ALTIQ_URL is wrong
            signal: AbortSignal.timeout(70_000),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) done(true, data);
        last = `HTTP ${res.status}: ${data.error || 'no message'}`;
        if (res.status < 500) done(false, { error: last, details: data.details });
    } catch (error) {
        last = error.message;
    }
    // Safe to repeat: the server imports each runId once.
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 5000));
}
done(false, { error: last });
