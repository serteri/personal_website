import Rise from "./Rise";
import SectionHeader from "./SectionHeader";

const steps = [
    { n: "01", title: "Discovery & Design", text: "A short call to map your goals, customers and content. Then we design the key pages for your sign-off." },
    { n: "02", title: "Build & Test", text: "We build it, you review a live preview, and we test on real phones and browsers before anything goes public." },
    { n: "03", title: "Launch & Support", text: "We go live, check everything works, and stay on for updates, fixes and ongoing support." },
];

export default function SimpleProcess() {
    return (
        <div className="mx-auto max-w-6xl">
            <Rise>
                <SectionHeader eyebrow="How it works" title="Three steps, no surprises" />
            </Rise>
            <ol className="grid gap-6 md:grid-cols-3">
                {steps.map((s, i) => (
                    <Rise as="li" key={s.n} delay={i * 0.08}>
                        <div className="h-full rounded-3xl border border-slate-200 bg-white p-8">
                            <span className="font-mono text-sm font-semibold text-blue-600">{s.n}</span>
                            <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-900">{s.title}</h3>
                            <p className="mt-3 leading-relaxed text-slate-600">{s.text}</p>
                        </div>
                    </Rise>
                ))}
            </ol>
            <p className="mt-6 text-sm text-slate-500">
                Typical timelines from kickoff: websites 1–2 weeks, AI receptionist about 1 week, MVPs and custom software 3–5 weeks. Confirmed in writing after scoping.
            </p>
        </div>
    );
}
