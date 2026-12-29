// Fixed-window rate limits shared by every server instance. The counter store is injected so this
// file can be tested without a database; lib/limits.ts binds it to Postgres.
import { createHmac } from 'node:crypto';

export interface Rule {
    name: string;
    max: number;
    seconds: number; // must divide a day, so a window never crosses midnight UTC
    alert?: boolean; // warn the owner at 80%; never set on a rule whose subject is personal data
}

export interface Entry {
    key: string;
    window: string;
    max: number;
}

export interface Store {
    /** All or nothing: takes one place in every entry, or in none. `full` is the index that had no room. */
    take(entries: Entry[]): Promise<{ counts: number[] } | { full: number }>;
    give(entries: Entry[]): Promise<void>;
}

export interface Alert {
    name: string;
    subject: string;
    count: number;
    max: number;
    window: string;
}

export interface Quota {
    ok: boolean;
    blocked?: string; // name of the full rule
    retryAfter: number; // seconds until that window ends
    counts: number[];
    /** Hands the places back, for an action that did not happen. Safe to call twice. */
    release(): Promise<void>;
}

export const DAY = 86_400;
export const ALERT_AT = 0.8;
export const SITE = 'all';

/** A limit set by an environment variable: a whole number of 1 or more, otherwise the default. */
export const configured = (value: string | undefined, fallback: number) => (Number.isInteger(Number(value)) && Number(value) >= 1 ? Number(value) : fallback);

// Begins with the UTC date, so the daily cleanup removes yesterday's windows and keeps today's.
export function windowStart(now: number, seconds: number): string {
    const iso = new Date(now - (now % (seconds * 1000))).toISOString();
    return seconds >= DAY ? iso.slice(0, 10) : iso.slice(0, 16);
}

// Used only if the counter store fails: a per-instance limit is weaker, but better than none,
// and a database fault must not take the chat or the forms down with it.
export function memoryStore(): Store {
    const seen = new Map<string, number>();
    const id = (e: Entry) => `${e.key}|${e.window}`;
    return {
        async take(entries) {
            const full = entries.findIndex((e) => (seen.get(id(e)) ?? 0) >= e.max);
            if (full >= 0) return { full };
            if (seen.size > 5000) seen.clear();
            return { counts: entries.map((e) => seen.set(id(e), (seen.get(id(e)) ?? 0) + 1).get(id(e))!) };
        },
        async give(entries) {
            for (const e of entries) seen.set(id(e), Math.max(0, (seen.get(id(e)) ?? 0) - 1));
        },
    };
}

export function createLimit(
    store: Store,
    salt: string,
    options: { now?: () => number; onAlert?: (alert: Alert, failed: () => Promise<void>) => void } = {}
) {
    const now = options.now ?? Date.now;
    const fallback = memoryStore();
    const failed = (error: unknown) => console.error('Rate limit store failed:', { error: error instanceof Error ? error.name : 'unknown' });
    // Addresses and emails are only ever stored as a keyed hash.
    const hash = (subject: string) => createHmac('sha256', salt).update(subject).digest('hex').slice(0, 32);

    /** Sends one alert per window once a watched counter reaches 80%. Never throws. */
    async function watch(name: string, subject: string, count: number, max: number, window: string) {
        if (!options.onAlert || count < Math.ceil(max * ALERT_AT)) return;
        const marker = [{ key: `rl:alerted:${name}:${hash(subject)}`, window, max: 1 }];
        try {
            if ('full' in (await store.take(marker))) return;
            options.onAlert({ name, subject, count, max, window }, () => store.give(marker).catch(failed));
        } catch (error) {
            failed(error);
        }
    }

    /** Takes one place under every rule at once, or under none. */
    async function limit(...uses: [Rule, string?][]): Promise<Quota> {
        const at = now();
        const entries = uses.map(([rule, subject = SITE]) => ({ key: `rl:${rule.name}:${hash(subject)}`, window: windowStart(at, rule.seconds), max: rule.max }));
        let used = store;
        let result;
        try {
            result = await store.take(entries);
        } catch (error) {
            failed(error);
            used = fallback;
            result = await fallback.take(entries);
        }
        if ('full' in result) {
            const [rule] = uses[result.full];
            console.warn('Rate limit reached:', { rule: rule.name });
            return { ok: false, blocked: rule.name, retryAfter: Math.ceil((rule.seconds * 1000 - (at % (rule.seconds * 1000))) / 1000), counts: [], release: async () => {} };
        }
        const { counts } = result;
        for (const [i, [rule, subject = SITE]] of uses.entries()) {
            if (rule.alert) await watch(rule.name, subject, counts[i], rule.max, entries[i].window);
        }
        let held = true;
        return {
            ok: true,
            retryAfter: 0,
            counts,
            async release() {
                if (!held) return;
                held = false;
                await used.give(entries).catch(failed);
            },
        };
    }

    return Object.assign(limit, { watch });
}
