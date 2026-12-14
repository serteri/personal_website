import Link from "next/link";

// Closing call to action: ink section, one blue primary action (matches the homepage system).
export default function CallToAction() {
    return (
        <section className="bg-neutral-950 px-4 py-24 text-white md:py-32">
            <div className="mx-auto max-w-6xl">
                <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-5xl">Ready to build a system that converts?</h2>
                <p className="mt-5 max-w-xl text-lg text-neutral-400">Book a quick call to discuss your website, AI workflow, or custom web app.</p>
                <Link
                    href="/booking"
                    className="mt-10 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 sm:w-auto"
                >
                    Book a Call
                </Link>
            </div>
        </section>
    );
}
