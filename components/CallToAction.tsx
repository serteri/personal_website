import Link from "next/link";

// `beam`: dark architectural variant with a slow animated border beam (homepage). Default look is unchanged for other pages.
export default function CallToAction({ beam = false }: { beam?: boolean }) {
    const inner = (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: "radial-gradient(ellipse 60% 70% at 50% 0%, rgba(37,99,235,0.35), transparent 70%)" }}
            />
            {beam && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                        backgroundSize: "48px 48px",
                        WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent 75%)",
                        maskImage: "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent 75%)",
                    }}
                />
            )}
            <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Ready to build a system that converts?</h2>
                <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">Book a quick call to discuss your website, AI workflow, or custom web app.</p>
                <Link
                    href="/booking"
                    className="mt-8 inline-flex items-center justify-center rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-md"
                >
                    Book a Call
                </Link>
            </div>
        </>
    );

    return (
        <section className="border-t border-slate-200/70 bg-slate-50/70 px-4 py-20">
            {beam ? (
                <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl p-px shadow-lg">
                    {/* Border beam: a rotating conic highlight that only shows through the 1px ring */}
                    <div aria-hidden="true" className="beam-spin pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[250%] -translate-x-1/2 -translate-y-1/2" />
                    <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#060913] px-6 py-16 text-center text-white sm:px-12">{inner}</div>
                </div>
            ) : (
                <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-slate-900 px-6 py-16 text-center text-white shadow-lg sm:px-12">{inner}</div>
            )}
        </section>
    );
}
