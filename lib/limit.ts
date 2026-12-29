// Fixed-window rate limits shared by every server instance. The counter store is injected so this
// file can be tested without a database; lib/limits.ts binds it to Postgres.
import { createHmac } from 'node:crypto';

export interface Rule {
    name: string;
    max: number;
    seconds: number; // must divide a day, so a window never crosses midnight UTC
}

/** Atomically takes one place in the window. false means it is already full. */
export type Hit = (key: string, window: string, max: number) => Promise<boolean>;

export const DAY = 86_400;

// Begins with the UTC date, so the daily cleanup removes yesterday's windows and keeps today's.
export function windowStart(now: number, seconds: number): string {
    const iso = new Date(now - (now % (seconds * 1000))).toISOString();
    return seconds >= DAY ? iso.slice(0, 10) : iso.slice(0, 16);
}

export function createLimit(hit: Hit, salt: string, now: () => number = Date.now) {
    // Used only if the counter store fails: a per-instance limit is weaker, but better than none,
    // and a database fault must not take the chat or the forms down with it.
    const memory = new Map<string, { window: string; count: number }>();
    const fallback: Hit = async (key, window, max) => {
        const seen = memory.get(key);
        const count = seen?.window === window ? seen.count : 0;
        if (count >= max) return false;
        if (memory.size > 5000) memory.clear();
        memory.set(key, { window, count: count + 1 });
        return true;
    };

    /** 0 if allowed; otherwise the number of seconds until the full window ends. */
    return async function limit(subject: string, ...rules: Rule[]): Promise<number> {
        // Addresses and emails are only ever stored as a keyed hash.
        const who = createHmac('sha256', salt).update(subject).digest('hex').slice(0, 32);
        for (const rule of rules) {
            const at = now();
            const key = `rl:${rule.name}:${who}`;
            const window = windowStart(at, rule.seconds);
            let allowed: boolean;
            try {
                allowed = await hit(key, window, rule.max);
            } catch (error) {
                console.error('Rate limit store failed:', { rule: rule.name, error: error instanceof Error ? error.name : 'unknown' });
                allowed = await fallback(key, window, rule.max);
            }
            if (!allowed) {
                console.warn('Rate limit reached:', { rule: rule.name });
                return Math.ceil((rule.seconds * 1000 - (at % (rule.seconds * 1000))) / 1000);
            }
        }
        return 0;
    };
}
