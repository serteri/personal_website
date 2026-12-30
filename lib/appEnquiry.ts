// Shared by the app rescue enquiry form and /api/contact, so both accept the same answers.
import { z } from 'zod';

export const APP_TECHNOLOGIES = ['React', 'Next.js', 'TypeScript', 'Vercel', 'PostgreSQL', 'Neon', 'Stripe', 'API integrations', 'Other or not sure'] as const;

export const APP_STATUSES = ['Prototype, not launched yet', 'Live with real users', 'Partly built or unfinished', 'Broken or offline', 'Not sure'] as const;

// Obvious credential shapes. This catches common paste mistakes; it is not a secret scanner.
const SECRET_PATTERNS = [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /\b(sk|rk)_(live|test)_[A-Za-z0-9]{8,}/,
    /\bwhsec_[A-Za-z0-9]{8,}/,
    /\bsk-[A-Za-z0-9_-]{20,}/,
    /\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis):\/\/[^\s:@/]+:[^\s@]+@/i,
    /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
    /\bpassword\s*[:=]\s*\S+/i,
];

export const looksLikeSecret = (text: string) => SECRET_PATTERNS.some((p) => p.test(text));

export const SECRET_MESSAGE = 'That looks like it contains a password or key. Please remove it. We never need credentials in this form.';

const answer = (min: number, max: number, message: string) =>
    z.string().trim().min(min, message).max(max, `Please keep this under ${max} characters.`).refine((v) => !looksLikeSecret(v), SECRET_MESSAGE);

export const appDetailsSchema = z.object({
    technologies: z.array(z.enum(APP_TECHNOLOGIES)).min(1, 'Choose at least one, or “Other or not sure”.'),
    builtWith: z.string().trim().max(120).refine((v) => !looksLikeSecret(v), SECRET_MESSAGE).optional(),
    status: z.enum(APP_STATUSES, { message: 'Choose the closest status.' }),
    problem: answer(10, 900, 'Please describe the problem in a sentence or two.'),
    outcome: answer(5, 500, 'Please say what you want to be able to do.'),
});

export type AppDetails = z.infer<typeof appDetailsSchema>;

export function appMessage(d: AppDetails): string {
    return [
        'AI App Rescue enquiry',
        `Technology: ${d.technologies.join(', ')}`,
        ...(d.builtWith ? [`Built with: ${d.builtWith}`] : []),
        `Current status: ${d.status}`,
        `Main problem:\n${d.problem}`,
        `Desired outcome:\n${d.outcome}`,
    ].join('\n');
}
