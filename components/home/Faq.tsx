import { eyebrow, focusOnLight, h2, section, wrap } from './ui';

// Native <details>: no script needed, and the answers are in the page for search engines and find-in-page.
const faqs = [
    ['How much does it cost?', 'Every project is quoted to your needs. After a short discovery call we send a proposal with a clear breakdown of costs. The AI receptionist has fixed pricing, starting with a $99 AUD 30-day pilot.'],
    ['How long does a project take?', 'From kickoff: websites typically take 1–2 weeks, an AI receptionist about a week, and MVPs or custom software 3–5 weeks. We confirm the timeline in writing after the scoping call.'],
    ['Who owns the website and code?', 'Once final payment is settled, you own 100% of the custom website design, source code, and domain. Third-party services (like hosting, domains, or voice/AI API subscriptions) remain in your own accounts.'],
    ['How do payments work, and who will I be working with?', 'You work directly with the Brisbane-based studio, with no offshore handoff. Projects are split into clear milestones, typically a 50% deposit to start and 50% before launch.'],
    ['Can you redesign my existing website without losing my domain or Google rankings?', 'Yes. Your domain and email stay exactly where they are, and we set up clean 301 redirects from old pages to new ones so search rankings carry over. The new site is built and tested separately, then switched over with little or no downtime.'],
    ['Do you support the site after launch?', 'Yes. We offer monthly support plans covering updates, security checks, backups and content changes, so the site stays fast and current.'],
];

export default function Faq() {
    return (
        <section id="faq" className={`${section} scroll-mt-20 border-t border-slate-200 bg-slate-50`}>
            <div className={`${wrap} grid gap-8 lg:grid-cols-[1fr_2fr]`}>
                <div>
                    <p className={`${eyebrow} text-blue-700`}>FAQ</p>
                    <h2 className={`${h2} mt-2 text-navy`}>Common questions</h2>
                </div>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5">
                    {faqs.map(([q, a]) => (
                        <details key={q} className="group">
                            <summary className={`flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-navy [&::-webkit-details-marker]:hidden ${focusOnLight}`}>
                                <h3 className="text-base">{q}</h3>
                                <span aria-hidden="true" className="text-xl leading-none text-blue-700 group-open:rotate-45">
                                    +
                                </span>
                            </summary>
                            <p className="pb-4 text-sm leading-relaxed text-slate-600">{a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
