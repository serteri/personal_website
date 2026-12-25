import { eyebrow, h2, section, wrap } from './ui';

const steps = [
    { title: 'Discovery & Design', text: 'A short call to map your goals, customers and content. Then we design the key pages for your sign-off.' },
    { title: 'Build & Test', text: 'We build it, you review a live preview, and we test on real phones and browsers before anything goes public.' },
    { title: 'Launch & Support', text: 'We go live, check everything works, and stay on for updates, fixes and ongoing support.' },
];

export default function Process() {
    return (
        <section id="process" className={`${section} scroll-mt-20 bg-white`}>
            <div className={wrap}>
                <p className={`${eyebrow} text-blue-700`}>How it works</p>
                <h2 className={`${h2} mt-2 text-navy`}>From first call to working solution</h2>
                <ol className="mt-8 grid gap-6 md:grid-cols-3">
                    {steps.map((s, i) => (
                        <li key={s.title} className="flex gap-4 border-t-2 border-navy pt-5">
                            <span aria-hidden="true" className="text-lg font-semibold text-blue-700">
                                {i + 1}
                            </span>
                            <div>
                                <h3 className="text-lg font-semibold text-navy">{s.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <p className="mt-6 max-w-3xl text-sm text-slate-600">
                    Typical timelines from kickoff: websites 1–2 weeks, AI receptionist about 1 week, MVPs and custom software 3–5 weeks. Confirmed in writing after scoping.
                </p>
            </div>
        </section>
    );
}
