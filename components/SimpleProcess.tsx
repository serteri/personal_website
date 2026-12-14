import EditorialHeader from "./EditorialHeader";

const steps = [
    { n: "01", title: "Discovery & Design", text: "A short call to map your goals, customers and content. Then we design the key pages for your sign-off." },
    { n: "02", title: "Build & Test", text: "We build it, you review a live preview, and we test on real phones and browsers before anything goes public." },
    { n: "03", title: "Launch & Support", text: "We go live, check everything works, and stay on for updates, fixes and ongoing support." },
];

export default function SimpleProcess() {
    return (
        <div className="mx-auto max-w-6xl">
            <EditorialHeader index="03" eyebrow="How it works" title="Three steps, no surprises" />
            <ol className="mt-14 grid md:mt-20 md:grid-cols-3 md:gap-x-10">
                {steps.map((s) => (
                    <li key={s.n} className="border-t border-neutral-300 py-8 md:py-10">
                        <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{s.n}</span>
                        <h3 className="mt-6 text-2xl font-semibold tracking-tight text-neutral-950">{s.title}</h3>
                        <p className="mt-4 leading-relaxed text-neutral-600">{s.text}</p>
                    </li>
                ))}
            </ol>
            <p className="mt-2 max-w-2xl font-mono text-xs leading-relaxed text-neutral-500">
                Typical timelines from kickoff: websites 1–2 weeks, AI receptionist about 1 week, MVPs and custom software 3–5 weeks. Confirmed in writing after scoping.
            </p>
        </div>
    );
}
