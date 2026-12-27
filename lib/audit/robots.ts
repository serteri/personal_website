// robots.txt as RFC 9309 describes it: the group for our crawler (or "*"), where the longest matching Allow or
// Disallow wins and Allow wins a tie. Patterns are matched without regular expressions: the file is written by the
// audited site, and a pattern such as /*a*a*a*b must not be able to stall the server.
export const MAX_RULES = 500;

export interface Rule {
    allow: boolean;
    pattern: string;
}

export function parseRobots(text: string, agent: string): Rule[] {
    const own: Rule[] = [];
    const any: Rule[] = [];
    let named = false;
    let groupOwn = false;
    let groupAny = false;
    let inAgents = false;
    for (const line of text.split(/\r?\n|\r/)) {
        const clean = line.split('#', 1)[0];
        const colon = clean.indexOf(':');
        if (colon < 0) continue;
        const key = clean.slice(0, colon).trim().toLowerCase();
        const value = clean.slice(colon + 1).trim();
        if (key === 'user-agent') {
            if (!inAgents) groupOwn = groupAny = false;
            inAgents = true;
            if (value === '*') groupAny = true;
            else if (value.toLowerCase() === agent.toLowerCase()) groupOwn = named = true;
        } else if (key === 'allow' || key === 'disallow') {
            inAgents = false;
            if (!value) continue;
            const rule = { allow: key === 'allow', pattern: value };
            if (groupOwn && own.length < MAX_RULES) own.push(rule);
            if (groupAny && any.length < MAX_RULES) any.push(rule);
        }
    }
    return named ? own : any;
}

export function matches(path: string, rule: string): boolean {
    const anchored = rule.endsWith('$');
    const parts = (anchored ? rule.slice(0, -1) : rule).split('*');
    if (!path.startsWith(parts[0])) return false;
    let at = parts[0].length;
    for (let i = 1; i < parts.length; i++) {
        if (anchored && i === parts.length - 1) return path.length - parts[i].length >= at && path.endsWith(parts[i]);
        const found = path.indexOf(parts[i], at);
        if (found < 0) return false;
        at = found + parts[i].length;
    }
    return !anchored || at === path.length;
}

export function blocked(path: string, rules: Rule[]): boolean {
    const short = path.slice(0, 2000);
    let best: Rule | null = null;
    for (const rule of rules.slice(0, MAX_RULES)) {
        if (rule.pattern.length > 500 || !matches(short, rule.pattern)) continue;
        if (!best || rule.pattern.length > best.pattern.length || (rule.pattern.length === best.pattern.length && rule.allow)) best = rule;
    }
    return best !== null && !best.allow;
}
