import { isIP } from 'node:net';

export class InvalidTarget extends Error {}

const PRIVATE_SUFFIXES = ['.localhost', '.local', '.internal', '.lan', '.home.arpa', '.intranet', '.corp'];

/**
 * Turns what a visitor typed into the address that will be audited. Query and fragment are dropped so tokens are
 * never stored. Throws InvalidTarget with a message that is safe to show.
 */
export function normalizeTarget(input: string): URL {
    const raw = input.trim();
    if (!raw || raw.length > 300 || /[\s\\]/.test(raw)) throw new InvalidTarget('Enter a website address such as yourbusiness.com.au.');
    let url: URL;
    try {
        url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
        throw new InvalidTarget('That does not look like a website address.');
    }
    checkUrl(url);
    // A business website has a domain name. Refusing bare IP addresses here also avoids queuing private ones.
    if (isIP(url.hostname.replace(/^\[|\]$/g, ''))) throw new InvalidTarget('Enter the website’s domain name, not an IP address.');
    url.search = '';
    url.hash = '';
    return url;
}

/** The rules every address must pass, including each redirect destination. */
export function checkUrl(url: URL): void {
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new InvalidTarget('Only http and https addresses can be audited.');
    if (url.username || url.password) throw new InvalidTarget('Remove the username or password from the address.');
    // URL() leaves the port empty when it is the default for the scheme.
    if (url.port && url.port !== '80' && url.port !== '443') throw new InvalidTarget('Only the standard web ports can be audited.');
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (isIP(host)) return; // the address itself is checked before connecting
    if (host === 'localhost' || !host.includes('.') || PRIVATE_SUFFIXES.some((s) => host.endsWith(s))) {
        throw new InvalidTarget('Only public websites can be audited.');
    }
}
