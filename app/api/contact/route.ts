import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { clientIp } from '@/lib/rateLimit';
import { escapeHtml, sendMail } from '@/lib/demoInvites';
import { ownerEmail } from '@/lib/bookingEmail';
import { limit, LIMITS } from '@/lib/limits';
import { appDetailsSchema, appMessage } from '@/lib/appEnquiry';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);

const contactSchema = z.object({
    name: z.string().trim().min(2, 'Please enter your name.').max(100),
    email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
    business: optional(120),
    phone: z
        .string()
        .trim()
        .regex(/^(\+?[\d\s()-]{6,30})?$/, 'Please enter a valid phone number.')
        .optional()
        .transform((v) => v || undefined),
    message: z.string().trim().min(10, 'Please write at least a sentence or two.').max(2000).optional(),
    app: appDetailsSchema.optional(), // the AI App Rescue enquiry, instead of a free-text message
    website: z.string().max(200).optional(), // honeypot: real people never fill this
}).refine((v) => v.app || v.message, { message: 'Please write at least a sentence or two.' });

const oneLine = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    // Honeypot: pretend success, send nothing.
    if (typeof body?.website === 'string' && body.website.trim() !== '') return NextResponse.json({ message: 'Message sent.' });

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ message: parsed.error.issues[0]?.message ?? 'Please check the form and try again.' }, { status: 400 });
    }
    const quota = await limit([LIMITS.contact.ip, clientIp(req)], [LIMITS.contact.all]);
    if (!quota.ok) {
        const message = quota.blocked === LIMITS.contact.all.name ? 'We cannot accept more messages today. Please email or call us instead.' : 'Too many messages. Please try again in a few minutes.';
        return NextResponse.json({ message }, { status: 429 });
    }
    const { name, email, business, phone, app } = parsed.data;
    const message = app ? appMessage(app) : parsed.data.message!;

    // Keep a copy in the database (best effort) so a mail outage never loses a lead.
    const [firstName, ...rest] = name.split(/\s+/);
    const saved = await prisma.contact
        .create({ data: { firstName, lastName: rest.join(' ') || '-', email, countryCode: '', phone: phone ?? '', message: business ? `[${business}] ${message}` : message } })
        .then(() => true)
        .catch((error) => {
            console.error('Contact save failed:', error);
            return false;
        });

    const rows = [
        ['Name', name],
        ['Email', email],
        ...(business ? [['Business', business]] : []),
        ...(phone ? [['Phone', phone]] : []),
    ];
    const emailed = await sendMail({
        to: ownerEmail(),
        subject: oneLine(`${app ? 'New app rescue enquiry' : 'New website enquiry'} from ${name}`),
        replyTo: email,
        html: `<p>New message from the ${app ? 'AI App Rescue enquiry' : 'website contact'} form.</p>
<table>${rows.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#64748b">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`).join('')}</table>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });

    if (!emailed && !saved) {
        await quota.release();
        return NextResponse.json({ message: 'We couldn’t send your message right now. Please email us directly or book a call.' }, { status: 502 });
    }
    return NextResponse.json({ message: 'Message sent.' });
}
