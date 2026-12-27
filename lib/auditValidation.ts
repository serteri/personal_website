// Friendly checks before anything is sent. The server repeats its own, stricter checks: these only explain mistakes early.
export function urlError(value: string): string {
    const raw = value.trim();
    if (!raw) return 'Enter your website address, such as yourbusiness.com.au.';
    if (/\s/.test(raw)) return 'A website address cannot contain spaces.';
    let url: URL;
    try {
        url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
        return 'That does not look like a website address. Try yourbusiness.com.au.';
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'The address should start with https:// or just the domain name.';
    if (url.username || url.password) return 'That looks like an email address or a login. Enter only the website, such as yourbusiness.com.au.';
    const host = url.hostname.replace(/\.$/, '');
    if (/^[\d.]+$/.test(host) || host.startsWith('[')) return 'Enter the website’s domain name, not an IP address.';
    if (!host.includes('.')) return 'Add the ending of the address, such as .com.au or .com.';
    return '';
}

export type LeadErrors = Partial<Record<'wants' | 'name' | 'email' | 'phone' | 'consent', string>>;

export function leadErrors(f: { wants: boolean; name: string; email: string; phone: string; consent: boolean }): LeadErrors {
    const e: LeadErrors = {};
    if (!f.wants) e.wants = 'Choose at least one thing you would like.';
    if (!f.name.trim()) e.name = 'Enter your name.';
    if (!f.email.trim()) e.email = 'Enter your email address.';
    else if (!/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(f.email.trim())) e.email = 'Enter a full email address, such as you@business.com.au.';
    if (f.phone.trim() && !/^[+()\d\s-]{6,}$/.test(f.phone.trim())) e.phone = 'Use digits only, at least six, or leave this empty.';
    if (!f.consent) e.consent = 'Tick this box so we are allowed to contact you.';
    return e;
}
