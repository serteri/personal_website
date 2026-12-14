import Image from "next/image";
import Link from "next/link";
import EditorialHeader from "./EditorialHeader";
import BuildPreview, { type PreviewId } from "./BuildPreviews";

type Build = {
    id: PreviewId;
    image?: string; // real screenshot in /public/projects (1280x800); otherwise the markup preview
    name: string;
    category: string;
    outcome: string; // one line, no invented metrics
    href: string;
    host: string;
    linkLabel: string;
    external: boolean;
    caseStudy?: string; // slug of /case-studies/[slug]
    span: string; // desktop column span (12-col grid)
};

// Asymmetric on desktop (7/5 then 7/5: real screenshots get the wide slots), single column on phones. FlightAgent leads.
const builds: Build[] = [
    {
        id: "flight",
        image: "/projects/flightagent.png",
        name: "FlightAgent",
        category: "SaaS",
        outcome: "Flight disruption alerts and EU261 compensation guidance in one place.",
        href: "https://flightagent.io",
        host: "flightagent.io",
        linkLabel: "Visit site",
        external: true,
        caseStudy: "flightagent",
        span: "lg:col-span-7",
    },
    {
        id: "visa",
        image: "/projects/logivisa.png",
        name: "LogiVisa",
        category: "Web App",
        outcome: "Occupation search, points calculation and visa comparison.",
        href: "https://logivisa.com",
        host: "logivisa.com",
        linkLabel: "Visit site",
        external: true,
        caseStudy: "logivisa",
        span: "lg:col-span-5",
    },
    {
        id: "shield",
        image: "/projects/providershield.png",
        name: "ProviderShield",
        category: "SaaS",
        outcome: "Flags missing details in participant documentation before they become compliance risk.",
        href: "https://providershield.com.au",
        host: "providershield.com.au",
        linkLabel: "Visit site",
        external: true,
        caseStudy: "provider-shield",
        span: "lg:col-span-7",
    },
    {
        id: "voice",
        name: "Altiq AI Voice Receptionist",
        category: "AI Voice",
        outcome: "Answers every call, captures the job and emails you an instant summary.",
        href: "/ai-receptionist",
        host: "altiqdesign.com",
        linkLabel: "Try the live demo",
        external: false,
        span: "lg:col-span-5",
    },
];

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400";
const link = `inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-white transition-colors duration-150 hover:text-neutral-300 ${focus}`;

function Arrow({ children = "→" }: { children?: string }) {
    return (
        <span aria-hidden="true" className="inline-block transition-transform duration-150 group-hover/link:translate-x-0.5 motion-reduce:transition-none">
            {children}
        </span>
    );
}

function Visual({ b }: { b: Build }) {
    const lift =
        "transition-[transform,border-color] duration-200 ease-out group-hover:-translate-y-1 group-hover:border-white/30 motion-reduce:transform-none motion-reduce:transition-none";
    if (b.image) {
        return (
            <div className={`overflow-hidden rounded-lg border border-white/15 bg-neutral-900 ${lift}`}>
                <div className="flex h-8 items-center gap-1.5 border-b border-white/10 px-3" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="ml-3 truncate font-mono text-[10px] text-neutral-500">{b.host}</span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <Image
                        src={b.image}
                        alt={`${b.name} website screenshot`}
                        fill
                        sizes="(min-width: 1152px) 660px, (min-width: 768px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                    />
                </div>
            </div>
        );
    }
    // Natural height on phones/tablets so nothing clips; fixed ratio only on the 5-column desktop slot.
    return (
        <div>
            <div className={`relative overflow-hidden rounded-lg border border-white/15 bg-neutral-900 lg:aspect-[4/3] ${lift}`}>
                <div className="lg:h-full" aria-hidden="true">
                    <BuildPreview id={b.id} />
                </div>
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-500">Illustrative preview</p>
        </div>
    );
}

// Selected work: the visual centrepiece. One responsive grid, server-rendered, CSS-only hover.
export default function SelectedBuilds() {
    return (
        <section id="work" className="bg-neutral-950 px-4 py-24 text-white scroll-mt-20 md:py-36">
            <div className="mx-auto max-w-6xl">
                <EditorialHeader index="01" eyebrow="Selected work" title="Built and shipped from Brisbane" description="Live products we designed and built, not templates." tone="dark" />
                <ul className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:mt-20 lg:grid-cols-12 lg:gap-y-20">
                    {builds.map((b, i) => {
                        const featured = i === 0;
                        const visual = <Visual b={b} />;
                        return (
                            <li key={b.name} className={b.span}>
                                <article className="group">
                                    {b.external ? (
                                        <a href={b.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="block">
                                            {visual}
                                        </a>
                                    ) : (
                                        <Link href={b.href} tabIndex={-1} aria-hidden="true" className="block">
                                            {visual}
                                        </Link>
                                    )}
                                    <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-white/10 pt-5 font-mono text-xs uppercase tracking-[0.16em] text-neutral-400">
                                        <span>{b.category}</span>
                                        <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                                    </div>
                                    <h3 className={`mt-3 font-semibold tracking-tight text-white ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}>{b.name}</h3>
                                    <p className="mt-2 max-w-md text-neutral-400">{b.outcome}</p>
                                    <div className="mt-3 flex flex-wrap items-center gap-x-6">
                                        {b.external ? (
                                            <a href={b.href} target="_blank" rel="noopener noreferrer" className={`group/link ${link}`}>
                                                {b.linkLabel} <Arrow>↗</Arrow>
                                            </a>
                                        ) : (
                                            <Link href={b.href} className={`group/link ${link}`}>
                                                {b.linkLabel} <Arrow />
                                            </Link>
                                        )}
                                        {b.caseStudy && (
                                            <Link href={`/case-studies/${b.caseStudy}`} className={`group/link inline-flex min-h-[44px] items-center gap-1.5 text-sm text-neutral-400 transition-colors duration-150 hover:text-white ${focus}`}>
                                                Case study <Arrow />
                                            </Link>
                                        )}
                                    </div>
                                </article>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
