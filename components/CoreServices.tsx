import Link from "next/link";
import EditorialHeader from "./EditorialHeader";

const services = [
    {
        title: "Web Design & Website Development",
        text: "Custom, fast, mobile-first websites designed to turn visitors into enquiries and bookings.",
        href: "/services/conversion-websites",
        cta: "See website services",
    },
    {
        title: "AI Voice & Receptionist",
        text: "24/7 AI phone and chat receptionists for local service businesses. Hear one answer a call, live.",
        href: "/ai-receptionist",
        cta: "Try the live demo",
    },
    {
        title: "Custom Software & Web Apps",
        text: "Tailored web applications, internal tools and MVPs, built to be reliable from day one.",
        href: "/services/mvp-saas-engineering",
        cta: "See software services",
    },
];

export default function CoreServices() {
    return (
        <section id="services" className="bg-stone-50 px-4 py-24 scroll-mt-20 md:py-36">
            <div className="mx-auto max-w-6xl">
                <EditorialHeader index="02" eyebrow="What we do" title="Three things, done properly" />
                <ul className="mt-14 grid md:mt-20 md:grid-cols-3 md:gap-x-10">
                    {services.map((s, i) => (
                        <li key={s.title}>
                            <Link
                                href={s.href}
                                className="group flex h-full flex-col border-t border-neutral-300 py-8 transition-colors duration-150 hover:border-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 md:py-10"
                            >
                                <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{String(i + 1).padStart(2, "0")}</span>
                                <h3 className="mt-6 text-balance text-2xl font-semibold leading-tight tracking-tight text-neutral-950">{s.title}</h3>
                                <p className="mt-4 flex-1 leading-relaxed text-neutral-600">{s.text}</p>
                                <span className="mt-8 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-neutral-950">
                                    {s.cta}
                                    <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
