import React from "react";

// Section header: small blue eyebrow, large friendly heading, optional intro.
export default function SectionHeader({
    eyebrow,
    title,
    description,
    align = "left",
    tone = "light",
}: {
    eyebrow: string;
    title: string;
    description?: string;
    align?: "left" | "center";
    tone?: "light" | "dark";
}) {
    const dark = tone === "dark";
    return (
        <div className={`mb-12 ${align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl"}`}>
            <p className={`text-sm font-semibold ${dark ? "text-blue-400" : "text-blue-600"}`}>{eyebrow}</p>
            <h2 className={`mt-2 text-3xl md:text-5xl font-bold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>{title}</h2>
            {description && <p className={`mt-4 text-lg ${dark ? "text-slate-300" : "text-slate-600"}`}>{description}</p>}
        </div>
    );
}
