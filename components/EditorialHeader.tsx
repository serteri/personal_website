// Editorial section header: mono index + label, tight display heading, optional measured intro.
export default function EditorialHeader({
    index,
    eyebrow,
    title,
    description,
    tone = "light",
}: {
    index: string;
    eyebrow: string;
    title: string;
    description?: string;
    tone?: "light" | "dark";
}) {
    const dark = tone === "dark";
    return (
        <div className="max-w-3xl">
            <p className={`font-mono text-xs uppercase tracking-[0.16em] ${dark ? "text-neutral-400" : "text-neutral-500"}`}>
                <span className={dark ? "text-neutral-200" : "text-neutral-900"}>{index}</span>
                <span aria-hidden="true" className="mx-2">/</span>
                {eyebrow}
            </p>
            <h2 className={`mt-4 text-balance text-3xl font-semibold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl ${dark ? "text-white" : "text-neutral-950"}`}>
                {title}
            </h2>
            {description && <p className={`mt-4 max-w-xl text-lg leading-relaxed ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{description}</p>}
        </div>
    );
}
