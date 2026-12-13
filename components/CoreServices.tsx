import Link from "next/link";
import { Code2, Globe, PhoneCall, type LucideIcon } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Rise from "./Rise";

const services: { title: string; text: string; href: string; cta: string; icon: LucideIcon; primary?: boolean }[] = [
    {
        title: "Web Design & Website Development",
        text: "Custom, fast, mobile-first websites designed to turn visitors into enquiries and bookings.",
        href: "/services/conversion-websites",
        cta: "See website services",
        icon: Globe,
        primary: true,
    },
    {
        title: "AI Voice & Receptionist",
        text: "24/7 AI phone and chat receptionists for local service businesses. Hear one answer a call, live.",
        href: "/ai-receptionist",
        cta: "Try the live demo",
        icon: PhoneCall,
    },
    {
        title: "Custom Software & Web Apps",
        text: "Tailored web applications, internal tools and MVPs, built to be reliable from day one.",
        href: "/services/mvp-saas-engineering",
        cta: "See software services",
        icon: Code2,
    },
];

export default function CoreServices() {
    return (
        <section id="services" className="bg-slate-50 px-4 py-24 scroll-mt-20 md:py-32">
            <div className="mx-auto max-w-6xl">
                <Rise>
                    <SectionHeader eyebrow="What we do" title="Three things, done properly" />
                </Rise>
                <ul className="grid gap-6 md:grid-cols-3">
                    {services.map(({ title, text, href, cta, icon: Icon, primary }, i) => (
                        <Rise as="li" key={title} delay={i * 0.08}>
                            <Link
                                href={href}
                                className={`group flex h-full flex-col rounded-3xl border bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md ${
                                    primary ? "border-blue-200 ring-1 ring-blue-100" : "border-slate-200"
                                }`}
                            >
                                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${primary ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                                    <Icon className="h-6 w-6" aria-hidden="true" />
                                </span>
                                <h3 className="mt-6 text-xl font-bold tracking-tight text-slate-900">{title}</h3>
                                <p className="mt-3 flex-1 leading-relaxed text-slate-600">{text}</p>
                                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                                    {cta}
                                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                </span>
                            </Link>
                        </Rise>
                    ))}
                </ul>
            </div>
        </section>
    );
}
