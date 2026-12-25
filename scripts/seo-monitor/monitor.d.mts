// Types for the parts of monitor.mjs that lib/audit reuses.
export function parseHtml(html: string): { title: string; description: string; robots: string; canonical: string; h1: string[]; hrefs: string[]; contentHash: string };
export function disallowRules(robotsTxt: string, agent?: string): string[];
export function blocked(pathname: string, rules: string[]): boolean;
