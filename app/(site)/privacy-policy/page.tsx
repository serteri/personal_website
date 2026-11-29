import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Privacy Policy',
    description:
        'How Altiq Design (Brisbane, Queensland) collects, uses and protects personal information across our website, booking system, AI Receptionist and billing.',
    alternates: { canonical: '/privacy-policy' },
    openGraph: {
        title: 'Privacy Policy | Altiq Design',
        description: 'How Altiq Design handles personal information.',
        url: '/privacy-policy',
        siteName: 'Altiq Design',
        locale: 'en_AU',
        type: 'website',
    },
};

const EMAIL = 'serter@altiqdesign.com';
const UPDATED = '29 November 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mt-10">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">{children}</div>
        </section>
    );
}

const ul = 'list-disc space-y-1.5 pl-5';

export default function PrivacyPolicyPage() {
    return (
        <main className="bg-white px-4 py-16 sm:py-20">
            <article className="mx-auto max-w-3xl">
                <p className="text-sm font-semibold text-blue-600">Legal</p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Privacy Policy</h1>
                <p className="mt-3 text-sm text-slate-500">Last updated: {UPDATED}</p>

                <p className="mt-8 text-[15px] leading-relaxed text-slate-700">
                    Altiq Design (&ldquo;Altiq&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a web and software studio based in Albion, Brisbane, Queensland, Australia. This policy explains what personal
                    information we collect through altiqdesign.com and our services, why we collect it, who we share it with and how you can access or correct it. We handle personal
                    information in accordance with the <em>Privacy Act 1988</em> (Cth) and the Australian Privacy Principles.
                </p>

                <Section title="1. What we collect and why">
                    <p>We collect only what we need to respond to you, deliver our services and run the business.</p>
                    <ul className={ul}>
                        <li>
                            <strong>Contact form.</strong> Name, email address, optional business name and phone number, and your message. Used to reply to your enquiry.
                        </li>
                        <li>
                            <strong>Bookings.</strong> Name, email, phone, your chosen appointment time and any notes you add. Used to schedule and confirm your call, add it to our calendar and
                            send confirmation, cancellation and rescheduling emails with a private manage link.
                        </li>
                        <li>
                            <strong>AI Receptionist demo and service.</strong> If you try the live voice demo we process your voice through your browser microphone during the call. For
                            customers of the AI Receptionist, we process calls made to the customer&apos;s business: caller audio, call transcripts and recordings (where enabled), and the
                            details the caller provides (such as name, phone number, suburb, the job and its urgency), which we turn into a call summary for the business. Demo invite links
                            also store the contact details of the person invited.
                        </li>
                        <li>
                            <strong>Chat features.</strong> Messages you type into our chat demos or embedded chat widgets, and any contact details you choose to share in them.
                        </li>
                        <li>
                            <strong>Billing.</strong> If you subscribe, our payment provider (Stripe) collects your payment details. We receive your name, email, plan and subscription status.
                            We do not see or store your full card number.
                        </li>
                        <li>
                            <strong>Client accounts.</strong> Your email address, business name, plan, call usage and call history, so you can log in with an emailed one-time link and view your
                            dashboard.
                        </li>
                        <li>
                            <strong>Website usage.</strong> Standard technical data such as pages visited, device and browser type and approximate location, collected through cookies and
                            analytics (see section 5).
                        </li>
                    </ul>
                </Section>

                <Section title="2. How we use personal information">
                    <ul className={ul}>
                        <li>To respond to enquiries and provide, support and improve our services.</li>
                        <li>To schedule, confirm and manage appointments.</li>
                        <li>To handle and summarise calls for AI Receptionist customers and to send them those summaries.</li>
                        <li>To process payments, manage subscriptions and keep records for tax and accounting.</li>
                        <li>To keep our systems secure and prevent spam and abuse (for example, rate limiting and spam traps on our forms).</li>
                        <li>To comply with our legal obligations.</li>
                    </ul>
                    <p>We do not sell personal information, and we do not use it for third-party advertising.</p>
                </Section>

                <Section title="3. Who we share it with">
                    <p>We use trusted service providers to run Altiq. They only receive the information needed to perform their service:</p>
                    <ul className={ul}>
                        <li><strong>Hosting and database:</strong> our website host and managed PostgreSQL database provider.</li>
                        <li><strong>Email:</strong> Resend, to send confirmations, login links and notifications.</li>
                        <li><strong>Calendar:</strong> Google Calendar, where bookings are added to our calendar.</li>
                        <li><strong>Payments:</strong> Stripe, for billing and the customer billing portal.</li>
                        <li><strong>Voice AI:</strong> Retell AI, which runs the voice agent and handles call audio and transcripts.</li>
                        <li><strong>AI language models:</strong> providers such as Anthropic and OpenAI, which generate responses in our chat features.</li>
                        <li><strong>Analytics:</strong> Google Analytics.</li>
                    </ul>
                    <p>
                        We may also disclose information where required or authorised by law. If we ever sell or restructure the business, personal information may be transferred as part of
                        that process, subject to this policy.
                    </p>
                </Section>

                <Section title="4. Overseas disclosure">
                    <p>
                        Many of these providers operate internationally, so personal information may be stored or processed outside Australia, including in the United States and other
                        countries. We take reasonable steps to choose providers with appropriate security and privacy practices, but we cannot control the laws that apply to them.
                    </p>
                </Section>

                <Section title="5. Cookies and analytics">
                    <p>We use a small number of cookies and similar technologies:</p>
                    <ul className={ul}>
                        <li><strong>Essential cookies</strong> keep you signed in to the client dashboard (a secure, HTTP-only session cookie) and protect our forms.</li>
                        <li><strong>Analytics cookies</strong> from Google Analytics help us understand how the site is used so we can improve it.</li>
                    </ul>
                    <p>
                        You can block or delete cookies in your browser settings, or use Google&apos;s opt-out tools for analytics. Some features, such as logging in, will not work without
                        essential cookies.
                    </p>
                </Section>

                <Section title="6. Call recordings and AI">
                    <p>
                        Our voice agent is an AI, not a person, and it identifies itself as one if asked. Calls handled by the AI Receptionist may be recorded and transcribed so we can
                        generate summaries and keep a call history for the business that owns the number. Businesses that use the service are responsible for letting their own callers know
                        that calls may be recorded and handled by an AI assistant. Please don&apos;t share sensitive information (such as payment card numbers or health details) with the
                        voice agent or chat features.
                    </p>
                </Section>

                <Section title="7. How long we keep information">
                    <p>
                        We keep personal information only for as long as we need it for the purposes above or to meet legal and accounting requirements. When it is no longer needed, we
                        delete it or de-identify it. Cancelled bookings are retained in a cancelled state for our records.
                    </p>
                </Section>

                <Section title="8. Security">
                    <p>
                        We use reasonable technical and organisational measures to protect personal information, including encrypted connections, access controls, hashed login tokens and
                        rate limiting. No online system is completely secure, so we cannot guarantee absolute security.
                    </p>
                </Section>

                <Section title="9. Your rights: access, correction and complaints">
                    <p>
                        You can ask us for access to the personal information we hold about you, ask us to correct it, or ask us to delete it where we are able to. To make a request, or
                        to ask any question about this policy, email{' '}
                        <a className="font-semibold text-blue-600 hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>. We may need to verify your identity first and will respond within a
                        reasonable time.
                    </p>
                    <p>
                        If you are not satisfied with how we handle your information, please contact us so we can try to resolve it. You can also complain to the Office of the Australian
                        Information Commissioner (OAIC) at{' '}
                        <a className="font-semibold text-blue-600 hover:underline" href="https://www.oaic.gov.au" target="_blank" rel="noopener noreferrer">oaic.gov.au</a>.
                    </p>
                </Section>

                <Section title="10. Changes to this policy">
                    <p>We may update this policy from time to time. The &ldquo;last updated&rdquo; date above shows when it last changed, and the current version is always on this page.</p>
                </Section>

                <Section title="11. Contact us">
                    <p>
                        Altiq Design, Albion, Brisbane QLD, Australia
                        <br />
                        Email: <a className="font-semibold text-blue-600 hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                        <br />
                        Or use our <Link className="font-semibold text-blue-600 hover:underline" href="/contact">contact form</Link>.
                    </p>
                </Section>
            </article>
        </main>
    );
}
