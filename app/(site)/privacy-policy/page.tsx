import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = pageMetadata({
    title: 'Privacy Policy',
    description:
        'How Altiq Design collects, uses and protects personal information, including AI use in our receptionist, chat, booking and billing tools.',
    path: '/privacy-policy',
});

const EMAIL = 'serter@altiqdesign.com';
const UPDATED = '25 December 2026';

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
    return (
        <section id={id} className="mt-10 scroll-mt-24">
            <h2 className="text-xl font-bold tracking-tight text-neutral-900">{title}</h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-neutral-700">{children}</div>
        </section>
    );
}

const ul = 'list-disc space-y-1.5 pl-5';
const h3 = 'pt-2 text-base font-semibold text-neutral-900';

export default function PrivacyPolicyPage() {
    return (
        <main className="bg-white px-4 py-16 sm:py-20">
            <article className="mx-auto max-w-3xl">
                <p className="text-sm font-semibold text-blue-600">Legal</p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Privacy Policy</h1>
                <p className="mt-3 text-sm text-neutral-500">Last updated: {UPDATED}</p>

                <p className="mt-8 text-[15px] leading-relaxed text-neutral-700">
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
                        {process.env.WEBSITE_AUDIT_ENABLED?.trim() === 'true' && (
                            <li>
                                <strong>Website audit.</strong> The website address you submit (without anything after a &ldquo;?&rdquo;) and the results, kept for 30 days (if you also ask us to contact you, see below for what we keep longer). We send that address
                                to Google PageSpeed Insights, use Cloudflare Turnstile to block automated abuse, and keep a scrambled form of your IP address for up to two days to limit use.
                                If you ask us to contact you, we keep your name, email, optional phone number, the website address that was audited (without anything after a &ldquo;?&rdquo;) and your consent until you ask us to delete them, even after the audit results are deleted. This does not subscribe you to marketing.
                            </li>
                        )}
                        <li>
                            <strong>Bookings.</strong> Name, email, phone, your chosen appointment time and any notes you add. Used to schedule and confirm your call, add it to our calendar and
                            send confirmation, cancellation and rescheduling emails with a private manage link.
                        </li>
                        <li>
                            <strong>AI Receptionist (voice).</strong> If you try our live voice demo, we process your voice through your browser microphone during the call. For customers of the
                            AI Receptionist, we process calls made to the customer&apos;s business: the caller&apos;s voice, phone number, call time and length, and the details the caller chooses to
                            give (such as name, suburb, what the job or enquiry is and how urgent it is). Our database keeps the caller&apos;s number, call length, an AI-generated call
                            summary and an urgent-call flag. Call audio and transcripts are handled by Retell AI (see section 6). Demo invite links also store the contact details of the person
                            invited.
                        </li>
                        <li>
                            <strong>Chat features.</strong> Messages you type into our chat demos or into a chat widget on a customer&apos;s website. For customer chat widgets we also save any
                            details you give (name, phone, email, suburb, your issue and preferred time), the urgency level the AI assigns, and the conversation transcript.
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
                        <li>To answer and triage calls and chats for AI Receptionist customers, and to make summaries of them available to that customer (for example in their dashboard or by email).</li>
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
                        <li><strong>Voice AI:</strong> Retell AI, which runs the voice agent (speech recognition, language model and synthetic voice) and handles call audio, transcripts and call analysis.</li>
                        <li><strong>AI language models:</strong> Anthropic (our primary provider) and OpenAI (used as an alternative provider), which generate responses and extract enquiry details in our chat features.</li>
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
                        <li><strong>Demo link cookie.</strong> If you open a personal demo link, a short-lived cookie (HTTP-only, sent only to our own API) keeps that link active. It holds the invitation code and is removed when your browser session ends.</li>
                        <li><strong>Analytics cookies</strong> from Google Analytics help us understand how the site is used so we can improve it.</li>
                    </ul>
                    <p>
                        You can block or delete cookies in your browser settings, or use Google&apos;s opt-out tools for analytics. Some features, such as logging in, will not work without
                        essential cookies.
                    </p>
                </Section>

                <Section id="ai" title="6. Artificial Intelligence & Automated Decision-Making (APP 1.7–1.9)">
                    <p>
                        We use AI and automated systems in some of our products. This section explains, in plain terms, what personal information they use, which decisions they make on
                        their own, and which decisions they only help a person to make. In every case below a person at Altiq Design, or at the business using our product, remains
                        responsible for the outcome.
                    </p>

                    <h3 className={h3}>6.1 Where we use AI</h3>
                    <ul className={ul}>
                        <li>
                            <strong>AI voice receptionist (Retell AI).</strong> When a call is forwarded to an AI Receptionist, an AI voice agent answers, asks questions, and decides how to
                            respond to the caller in real time. After the call, AI analysis writes a short call summary and flags whether the call looks like an emergency. The summary,
                            emergency flag, caller number and call length are saved to the business&apos;s dashboard, and may be emailed to the business with any caller details the agent collected. Our public voice demo works the same way, using a fictional business.
                            Call audio and transcripts are processed by Retell AI and may be recorded and retained by Retell according to how the agent is configured.
                        </li>
                        <li>
                            <strong>AI chat assistants (Anthropic, OpenAI).</strong> On our website demo and on chat widgets we build for customers&apos; websites, an AI language model reads
                            what you type and writes the replies. On customer widgets it also pulls out your contact details and the reason for your enquiry, assigns an urgency level
                            (emergency, urgent, soon or routine), saves the enquiry and emails the business a job summary showing that urgency. The chat demo on our own site may show an
                            AI-written summary (urgency, issue, next step) and does not save your conversation.
                        </li>
                        <li>
                            <strong>Business profile import (admin tool).</strong> We may use an AI model to read a customer&apos;s own website text so we can set up their chat assistant.
                            This is used by our team only and is not applied to website visitors.
                        </li>
                    </ul>

                    <h3 className={h3}>6.2 Kinds of personal information used by AI and automated tools</h3>
                    <ul className={ul}>
                        <li>Voice and call audio, and transcripts of what is said on a call or typed in a chat.</li>
                        <li>Phone number (including caller ID), name and email address, if you give them.</li>
                        <li>Suburb or location, and the preferred day or time you ask for.</li>
                        <li>
                            The reason for your call or enquiry and how urgent it is. Depending on the business, this can include health or service-related information, such as a toothache
                            or a gas, water or electrical fault. Please share only what you need to.
                        </li>
                        <li>Call details such as the time and length of a call, and the plan and usage of the business account that receives it.</li>
                        <li>Technical information such as your IP address, used for spam protection and rate limiting. To count requests we keep only a scrambled form of it, and on some forms of your email address, for up to two days.</li>
                    </ul>

                    <h3 className={h3}>6.3 Decisions made solely by automated systems</h3>
                    <p>These are rule-based systems, not AI judgement. They do not use a person&apos;s personal characteristics, only account, usage and request data:</p>
                    <ul className={ul}>
                        <li>
                            <strong>Pilot cap.</strong> When a customer&apos;s 30-day pilot has used all its included minutes or passed its end date, our system automatically stops the AI
                            Receptionist answering that customer&apos;s calls and plays an &ldquo;unavailable&rdquo; message to callers until the customer upgrades.
                        </li>
                        <li><strong>Usage billing.</strong> Call minutes above a plan&apos;s allowance are measured automatically and reported to Stripe so overage can be billed.</li>
                        <li><strong>Booking availability.</strong> Our booking page automatically shows only open appointment times and rejects a time that is already taken or inside business closures.</li>
                        <li><strong>Demo access limits.</strong> Demo links allow a set number of calls and expire automatically, and we send only one new demo link per email address in 24 hours.</li>
                        <li><strong>Spam and abuse protection.</strong> Requests that trigger our spam traps or exceed rate limits are blocked or silently discarded.</li>
                    </ul>

                    <h3 className={h3}>6.4 Decisions substantially assisted by AI</h3>
                    <p>
                        In these cases AI does a task that is closely tied to a decision, and a person makes or can review the final decision (for example whether, when and how to call you back,
                        quote, or book a visit):
                    </p>
                    <ul className={ul}>
                        <li><strong>Triage and priority.</strong> The AI judges whether a call or chat is an emergency, urgent, soon or routine, which affects how quickly the business may respond.</li>
                        <li><strong>Summaries.</strong> The AI decides which details to record and writes the summary the business relies on when it contacts you.</li>
                        <li>
                            <strong>Service-area and hours rules.</strong> Using rules set by the business, the AI may tell you a job is outside the business&apos;s service area or hours, or say
                            the team will check, and it may take a booking request or, where the business has set this up, offer available times. The business can still follow up with you.
                        </li>
                        <li><strong>Call and chat responses.</strong> The AI chooses what to say and ask, based on the business&apos;s instructions.</li>
                    </ul>
                    <p>We do not use AI to make decisions about credit, employment, insurance or government benefits, and we do not use AI to build advertising profiles.</p>

                    <h3 className={h3}>6.5 Safeguards and human review</h3>
                    <ul className={ul}>
                        <li>Our chat assistants are instructed to say they are AI if asked, and our voice and chat demos label the assistant as AI.</li>
                        <li>Our chat assistants are instructed to direct you to call 000 for a life-threatening emergency and not to give medical, legal or other professional advice.</li>
                        <li>AI replies can be wrong. A person reviews urgency flags and summaries when they act on them, and you can ask to speak to a person instead.</li>
                        <li>
                            <strong>Asking for human review.</strong> If you disagree with how an AI tool handled your call or chat, or you want a person to look at it, email{' '}
                            <a className="font-semibold text-blue-600 hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> or use our{' '}
                            <Link className="font-semibold text-blue-600 hover:underline" href="/contact">contact form</Link>. A person will review it and reply. If the call or chat was with a business
                            that uses our AI Receptionist, you can also contact that business directly; they are responsible for how they use the service with their own customers.
                        </li>
                    </ul>

                    <h3 className={h3}>6.6 AI service providers</h3>
                    <p>
                        These providers process personal information for us to run the AI features above: <strong>Retell AI</strong> (voice agent, call audio, transcripts and call analysis),{' '}
                        <strong>Anthropic</strong> and <strong>OpenAI</strong> (language models for chat), together with the speech and model providers they use. Many are based overseas, including
                        in the United States (see section 4). Calls may be recorded and handled by an AI assistant, and businesses that use our service are responsible for telling their
                        own callers. Please don&apos;t share payment card numbers or other sensitive details with the voice agent or chat features.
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
                        reasonable time. You can also use the same address to ask for human review of an AI-assisted outcome (see section 6.5).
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
