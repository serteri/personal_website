// The OpenClaw integration key: its own secret, good for these two endpoints and nothing else.
import { createHmac, timingSafeEqual } from 'node:crypto';

export type KeyCheck = 'ok' | 'unauthorized' | 'unconfigured';

export function checkIntegrationKey(header: string | null, configured = process.env.OPENCLAW_INGEST_KEY): KeyCheck {
    const key = configured?.trim();
    // A short key would be guessable: treat it as not configured.
    if (!key || key.length < 32) return 'unconfigured';
    const given = /^Bearer (.+)$/.exec(header ?? '')?.[1]?.trim();
    if (!given) return 'unauthorized';
    const mac = (v: string) => createHmac('sha256', 'openclaw').update(v).digest();
    return timingSafeEqual(mac(given), mac(key)) ? 'ok' : 'unauthorized';
}
