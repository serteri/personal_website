// robots.txt path rules with * and a trailing $, matched without regular expressions: the file is written by the
// audited site, and a pattern such as /*a*a*a*b must not be able to stall the server.
export const MAX_RULES = 500;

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

export const blocked = (path: string, rules: string[]) => rules.slice(0, MAX_RULES).some((r) => r.length <= 500 && matches(path.slice(0, 2000), r));
