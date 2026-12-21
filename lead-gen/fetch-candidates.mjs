#!/usr/bin/env node
// fetch-candidates.mjs
// Finds Brisbane local businesses with good reviews but a slow mobile website,
// and writes them to candidates.csv for the `brisbane-web-audit` skill.
//
// Usage:  node lead-gen/fetch-candidates.mjs   (key from env or lead-gen/.env)
// Needs:  Node 18+ (built-in fetch). Zero dependencies.
// APIs:   "Places API (New)" and "PageSpeed Insights API" enabled for the key.

import { readFileSync, existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));

// Minimal .env loader (KEY=VALUE, # comments, optional quotes). Real env vars win.
function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    let val = m[2];
    if (/^(["']).*\1$/.test(val)) val = val.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = val;
  }
}
loadEnvFile(join(HERE, '.env'));
loadEnvFile(resolve(HERE, '..', '.env')); // workspace root

const API_KEY = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_API_KEY;
if (!API_KEY) {
  console.error('Error: no API key found. Set GOOGLE_MAPS_API_KEY (or GOOGLE_API_KEY) in the environment');
  console.error('or in lead-gen/.env (or the workspace root .env) as GOOGLE_MAPS_API_KEY=your-key');
  process.exit(1);
}

const OUT_FILE = join(HERE, 'candidates.csv');

const TARGETS = [
  { query: 'plumber Brendale QLD', category: 'plumber' },
  { query: 'builder Geebung QLD', category: 'builder' },
  { query: 'electrician Stafford QLD', category: 'electrician' },
];

const FIELD_MASK = [
  'places.displayName',
  'places.formattedAddress',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.rating',
  'places.userRatingCount',
].join(',');

const BLOCKED_DOMAINS = [
  'facebook.com',
  'instagram.com',
  'linkedin.com',
  'hipages.com.au',
  'yellowpages.com.au',
  'truelocal.com.au',
];

const MIN_RATING = 4.2;
const MIN_REVIEWS = 25;
const MAX_REVIEWS = 250;
const SCORE_CUTOFF = 60; // keep ERR or score < 60

// ---------- helpers ----------

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

function isBlockedDomain(url) {
  const host = hostOf(url);
  if (!host) return true;
  return BLOCKED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

// Normalised key for de-duplication: host + path, no scheme/www/query/hash/trailing slash.
function normalizeUrl(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const path = u.pathname.replace(/\/+$/, '');
    return `${host}${path}`;
  } catch {
    return null;
  }
}

function csvEscape(value) {
  const s = value == null ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function searchPlaces({ query }) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 15 }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Places API ${res.status} for "${query}": ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  return data.places ?? [];
}

async function mobileScore(url) {
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('strategy', 'mobile');
  endpoint.searchParams.set('category', 'performance');
  endpoint.searchParams.set('key', API_KEY);
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return 'ERR';
    const data = await res.json();
    const raw = data?.lighthouseResult?.categories?.performance?.score;
    if (typeof raw !== 'number') return 'ERR';
    return Math.round(raw * 100);
  } catch {
    return 'ERR';
  }
}

// ---------- main ----------

async function main() {
  const seen = new Set();
  const candidates = [];

  for (const target of TARGETS) {
    console.log(`Searching: ${target.query}`);
    let places;
    try {
      places = await searchPlaces(target);
    } catch (err) {
      console.error(`  ${err.message}`);
      continue;
    }
    console.log(`  ${places.length} results`);

    for (const p of places) {
      const url = p.websiteUri;
      const rating = p.rating;
      const reviews = p.userRatingCount;
      const name = p.displayName?.text ?? '';

      if (!url || isBlockedDomain(url)) continue;
      if (typeof rating !== 'number' || rating < MIN_RATING) continue;
      if (typeof reviews !== 'number' || reviews < MIN_REVIEWS || reviews > MAX_REVIEWS) continue;

      const key = normalizeUrl(url);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      candidates.push({
        name,
        url,
        category: target.category,
        rating,
        reviews,
        phone: p.nationalPhoneNumber ?? '',
        address: p.formattedAddress ?? '',
        score: null,
      });
    }
  }

  console.log(`\n${candidates.length} businesses passed filters. Running PageSpeed (mobile)...`);

  // Sequential: PageSpeed is slow and rate-limited; this keeps it polite and predictable.
  for (const c of candidates) {
    c.score = await mobileScore(c.url);
    console.log(`  ${String(c.score).padStart(3)}  ${c.name}  ${c.url}`);
  }

  const kept = candidates
    .filter((c) => c.score === 'ERR' || c.score < SCORE_CUTOFF)
    .sort((a, b) => {
      if (a.score === 'ERR' && b.score !== 'ERR') return -1;
      if (b.score === 'ERR' && a.score !== 'ERR') return 1;
      if (a.score === 'ERR' && b.score === 'ERR') return 0;
      return a.score - b.score;
    });

  const header = 'name,url,category,pagespeed_score,notes';
  const rows = kept.map((c) => {
    const notes = `Rating ${c.rating} (${c.reviews} reviews) | Tel: ${c.phone} | ${c.address}`;
    return [c.name, c.url, c.category, c.score, notes].map(csvEscape).join(',');
  });

  await writeFile(OUT_FILE, [header, ...rows].join('\n') + '\n', 'utf8');
  console.log(`\nWrote ${kept.length} candidates to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
