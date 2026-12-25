"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Send, Phone, Mic } from "lucide-react";
import type { RetellWebClient } from "retell-client-js-sdk";
import EditorialHeader from "./EditorialHeader";
import { services } from "@/lib/services";
import { brisbaneToday, isBookableDay } from "@/lib/slots";
import { DEFAULT_INDUSTRY, INDUSTRIES as VOICE_INDUSTRIES, INDUSTRY_KEYS, getIndustry, type IndustryKey } from "@/lib/voice-demo-industries";
import DemoFollowUp from "./DemoFollowUp";
import { INVITE_STORAGE_KEY, track } from "@/lib/analytics";

const MAX_USER_MESSAGES = 12;
const SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

type ApiReply = {
    reply: string;
    suggestedServiceSlug?: string | null;
    showBookingCard?: boolean;
    leadSummary?: { urgency: string; issue: string; nextStep: string } | null;
    limitReached?: boolean;
};

/* ---------- visual components rendered inside the chat ---------- */

function ServiceCard({ slug }: { slug: string }) {
    const s = services.find((x) => x.slug === slug);
    if (!s) return null;
    return (
        <Link
            href={`/services/${s.slug}`}
            className="group mt-2 block max-w-sm rounded-lg border border-white/10 bg-white/[0.05] p-4 transition-all hover:-tranneutral-y-0.5 hover:shadow-md"
        >
            <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-neutral-300">
                    {s.scope}
                </span>
                <span className="text-xs font-medium text-neutral-400 transition-colors group-hover:text-white">View ↗</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-neutral-100">{s.title}</p>
            <p className="mt-1 text-xs text-neutral-400">{s.description}</p>
        </Link>
    );
}

// Next 5 bookable days (Monday to Friday, Brisbane calendar) for the chat booking picker
function upcomingDays(): { value: string; label: string }[] {
    const out: { value: string; label: string }[] = [];
    let ms = Date.parse(`${brisbaneToday()}T00:00:00Z`);
    while (out.length < 5) {
        ms += 24 * 60 * 60 * 1000;
        const value = new Date(ms).toISOString().slice(0, 10);
        if (!isBookableDay(value)) continue;
        out.push({ value, label: new Date(ms).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) });
    }
    return out;
}

function BookingPicker() {
    const router = useRouter();
    const [status, setStatus] = useState<"loading" | "ok" | "error">("ok");
    const [free, setFree] = useState<string[]>([]);
    const [days] = useState(upcomingDays);
    const [day, setDay] = useState<string | null>(null);

    // Live free times for the chosen day (same source as /booking: Google Calendar + bookings)
    useEffect(() => {
        if (!day) return;
        let cancelled = false;
        setStatus("loading");
        fetch(`/api/availability?date=${day}`, { cache: "no-store" })
            .then((r) => {
                if (!r.ok) throw new Error("bad status");
                return r.json();
            })
            .then((data: { slots: string[] }) => {
                if (cancelled) return;
                setFree(data.slots.filter((t) => t.endsWith(":00"))); // on-the-hour picks; full list lives on /booking
                setStatus("ok");
            })
            .catch(() => !cancelled && setStatus("error"));
        return () => {
            cancelled = true;
        };
    }, [day]);

    if (status === "error") {
        return (
            <div className="mt-2 max-w-sm rounded-lg border border-white/10 bg-white/[0.05] p-4">
                <p className="text-sm text-neutral-300">I can&apos;t load live availability right now. The booking page has the full calendar.</p>
                <Link href="/booking" className="mt-3 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900">
                    Open booking page
                </Link>
            </div>
        );
    }

    return (
        <div className="mt-2 max-w-sm rounded-lg border border-white/10 bg-white/[0.05] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Pick a time for a 20-min call (Mon–Fri, Brisbane time)</p>
            {(
                <>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {days.map((d) => (
                            <button
                                key={d.value}
                                onClick={() => setDay(d.value)}
                                aria-pressed={day === d.value}
                                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                                    day === d.value
                                        ? "border-white bg-white/[0.05] text-neutral-900"
                                        : "border-white/10 bg-white/[0.05] text-neutral-300 hover:border-white/30"
                                }`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                    {day && (
                        <div className="mt-3 grid grid-cols-5 gap-2">
                            {status === "loading" && <p className="col-span-5 text-sm text-neutral-400">Loading times…</p>}
                            {status === "ok" && free.length === 0 && <p className="col-span-5 text-sm text-neutral-400">No free slots that day.</p>}
                            {free.map((t) => (
                                <button
                                    key={t}
                                    onClick={() => {
                                        track("booking_cta_click", { page_path: window.location.pathname });
                                        router.push(`/booking?date=${day}&time=${t}`);
                                    }}
                                    className="min-h-[44px] rounded-lg border border-white/10 bg-white/[0.05] py-1.5 font-mono text-xs text-neutral-200 transition-colors hover:border-white hover:text-white"
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    )}
                    <p className="mt-3 text-[11px] text-neutral-400">
                        You&apos;ll confirm your details on the booking page, which also has every 20-minute time.
                    </p>
                </>
            )}
        </div>
    );
}

/* ---------- industry demo configs ---------- */

type Industry = IndustryKey;
type LeadSummary = { urgency: string; issue: string; nextStep: string };

// Chat personas share business name + agent with the voice demo (lib/voice-demo-industries); only the intro and chips are chat-specific.
const CHAT_COPY: Record<Industry, { intro: string; prompts: string[] }> = {
    plumbing: {
        intro: "G'day, I'm Sam, the AI receptionist for Brisbane Flow Plumbing. What's going on?",
        prompts: ["Burst pipe under my sink!", "Do you service 4010 Albion?", "Need a hot water quote"],
    },
    dental: {
        intro: "Hi, I'm Chloe, the AI receptionist for Albion Smile Dental. How can I help you today?",
        prompts: ["I have a sharp toothache", "Do you accept Bupa/Medibank?", "Book a check-up"],
    },
    hvac: {
        intro: "G'day, I'm Sam, the AI receptionist for Brisbane Air & Electrical. What's happening?",
        prompts: ["My AC died in this heat", "Safety switch keeps tripping", "Quote for a split system"],
    },
    general: {
        intro: "Hi, I'm Alex, the AI receptionist for Brisbane Local Services. How can I help?",
        prompts: ["What are your opening hours?", "Book an appointment", "Can I get a callback?"],
    },
};

const INDUSTRIES: Record<Industry, { tab: string; business: string; agent: string; demo: boolean; intro: string; prompts: string[] }> = Object.fromEntries(
    INDUSTRY_KEYS.map((k) => [
        k,
        { tab: VOICE_INDUSTRIES[k].label, business: VOICE_INDUSTRIES[k].fictionalBusiness, agent: VOICE_INDUSTRIES[k].agentName, demo: true, ...CHAT_COPY[k] },
    ])
) as Record<Industry, { tab: string; business: string; agent: string; demo: boolean; intro: string; prompts: string[] }>;

/** Short labels for the console's industry pills. */
const PILL_LABEL: Record<Industry, string> = { plumbing: "Plumbing", dental: "Dental Clinic", hvac: "HVAC / Electrical", general: "General" };

type Handoff = { when: string; summary: LeadSummary | null };

/* Demo-only slot picker: never touches /api/booking or the database. */
function DemoSlotPicker({ summary, onPick }: { summary: LeadSummary | null; onPick: (h: Handoff) => void }) {
    const [days] = useState(upcomingDays);
    const [day, setDay] = useState<string | null>(null);
    const [picked, setPicked] = useState(false);

    const slotsFor = (value: string) => {
        const n = Number(value.slice(-2));
        return SLOTS.filter((_, i) => (i + n) % 3 !== 0).slice(0, 6);
    };

    return (
        <div className="mt-2 max-w-md rounded-lg border border-white/10 bg-white/[0.05] p-4">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Pick a time</p>
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                    Growth plan · demo
                </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                {days.map((d) => (
                    <button
                        key={d.value}
                        disabled={picked}
                        onClick={() => setDay(d.value)}
                        aria-pressed={day === d.value}
                        className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                            day === d.value ? "border-white bg-white/[0.05] text-neutral-900" : "border-white/10 bg-white/[0.05] text-neutral-300 hover:border-white/30"
                        }`}
                    >
                        {d.label}
                    </button>
                ))}
            </div>
            {day && (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {slotsFor(day).map((t) => (
                        <button
                            key={t}
                            disabled={picked}
                            onClick={() => {
                                setPicked(true);
                                const label = days.find((d) => d.value === day)?.label ?? day;
                                onPick({ when: `${label} · ${t}`, summary });
                            }}
                            className="min-h-[44px] rounded-lg border border-white/10 bg-white/[0.05] py-1.5 font-mono text-xs text-neutral-200 transition-colors hover:border-white hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {t}
                        </button>
                    ))}
                </div>
            )}
            <p className="mt-3 text-[11px] text-neutral-400">Calendar booking is a Growth plan feature. Demo only: nothing is saved or booked.</p>
        </div>
    );
}

function HandoffCard({ h }: { h: Handoff }) {
    const rows: [string, string][] = [
        ["Urgency", h.summary?.urgency || "Routine"],
        ["Request summary", h.summary?.issue || "General enquiry"],
        ["Selected time", h.when],
    ];
    return (
        <div className="mt-2 max-w-md rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">What the Business Owner Receives (Auto-Handoff)</p>
            <dl className="mt-3 space-y-2">
                {rows.map(([k, v]) => (
                    <div key={k} className="flex gap-3 text-sm">
                        <dt className="w-28 shrink-0 text-neutral-400">{k}</dt>
                        <dd className="font-medium text-neutral-100">{v}</dd>
                    </div>
                ))}
                {h.summary?.nextStep && (
                    <div className="flex gap-3 text-sm">
                        <dt className="w-28 shrink-0 text-neutral-400">Next step</dt>
                        <dd className="font-medium text-neutral-100">{h.summary.nextStep}</dd>
                    </div>
                )}
            </dl>
            <span className="mt-3 inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                ✓ Email summary sent
            </span>
        </div>
    );
}

// The privacy guard moves ?invite= out of the address bar into sessionStorage before this runs.
function readInviteToken(): string | null {
    const fromUrl = new URLSearchParams(window.location.search).get("invite");
    if (fromUrl) return fromUrl;
    try {
        return window.sessionStorage.getItem(INVITE_STORAGE_KEY);
    } catch {
        return null;
    }
}

/* ---------- Tab 1: chat ---------- */

type ChatMessage = {
    role: "user" | "assistant";
    content: string;
    serviceSlug?: string | null;
    showBooking?: boolean;
    leadSummary?: LeadSummary | null;
    handoff?: Handoff;
};

function ChatTab({ industry }: { industry: Industry }) {
    const cfg = INDUSTRIES[industry];
    const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", content: cfg.intro }]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [limitReached, setLimitReached] = useState(false);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const demoTracked = useRef(false);

    const userCount = messages.filter((m) => m.role === "user").length;
    const atLimit = limitReached || userCount >= MAX_USER_MESSAGES;

    useEffect(() => {
        const el = messagesContainerRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages, loading]);

    async function send(text: string) {
        const content = text.trim();
        if (!content || loading || atLimit) return;
        const next: ChatMessage[] = [...messages, { role: "user", content }];
        setMessages(next);
        setInput("");
        setLoading(true);
        try {
            // The intro greeting and local handoff cards are not sent to the model
            const history = next
                .slice(1)
                .filter((m) => !m.handoff)
                .map((m) => ({ role: m.role, content: m.content }));
            const res = await fetch("/api/receptionist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: history, industry }),
            });
            const data: ApiReply = await res.json();
            if (res.ok && !data.limitReached && !demoTracked.current) {
                demoTracked.current = true;
                track("ai_demo_start", { demo_type: "chat", industry });
            }
            if (data.limitReached) setLimitReached(true);
            setMessages((m) => [
                ...m,
                {
                    role: "assistant",
                    content: data.reply || "Sorry, something went wrong.",
                    serviceSlug: data.suggestedServiceSlug,
                    showBooking: data.showBookingCard,
                    leadSummary: data.leadSummary,
                },
            ]);
        } catch {
            setMessages((m) => [
                ...m,
                { role: "assistant", content: "Sorry, I lost the connection. Please try again in a moment.", showBooking: !cfg.demo },
            ]);
        } finally {
            setLoading(false);
        }
    }

    function onHandoff(h: Handoff) {
        setMessages((m) => [
            ...m,
            { role: "assistant", content: `Done, I've locked in ${h.when} and passed the details to the team.`, handoff: h },
        ]);
    }

    const showChips = userCount === 0 && !loading;

    return (
        <div className="overflow-hidden">
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3 sm:px-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-xs font-bold text-neutral-900">{cfg.agent[0]}</span>
                <div>
                    <p className="text-sm font-semibold text-neutral-100">{cfg.agent}</p>
                    <p className="text-xs text-neutral-400">
                        AI receptionist · {cfg.business}
                        {cfg.demo && " (fictional demo business)"}
                    </p>
                </div>
            </div>

            <div
                ref={messagesContainerRef}
                role="log"
                aria-live="polite"
                aria-label={`Conversation with ${cfg.agent}`}
                className="h-[440px] space-y-4 overflow-y-auto px-5 py-5 sm:h-[480px] sm:px-6"
            >
                {messages.map((m, i) => (
                    <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                        <div className="max-w-[88%] sm:max-w-[80%]">
                            <div
                                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                    m.role === "user" ? "rounded-br-md bg-white text-neutral-950" : "rounded-bl-md bg-white/10 text-neutral-100"
                                }`}
                            >
                                {m.content}
                            </div>
                            {m.serviceSlug && !cfg.demo && <ServiceCard slug={m.serviceSlug} />}
                            {m.showBooking && (cfg.demo ? <DemoSlotPicker summary={m.leadSummary ?? null} onPick={onHandoff} /> : <BookingPicker />)}
                            {m.handoff && <HandoffCard h={m.handoff} />}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="rounded-2xl rounded-bl-md bg-white/10 px-4 py-2.5 text-sm text-neutral-400">{cfg.agent} is typing…</div>
                    </div>
                )}
                {atLimit && !loading && !cfg.demo && !messages[messages.length - 1]?.showBooking && <BookingPicker />}
            </div>

            <div className="border-t border-white/10 px-4 pb-4 pt-3 sm:px-6">
                {/* fixed-height slot so hiding the chips never changes the card height */}
                <div className="mb-3 h-11">
                    {showChips && (
                    <div className="flex flex-nowrap gap-2 overflow-x-auto">
                        {cfg.prompts.map((q) => (
                            <button
                                key={q}
                                onClick={() => send(q)}
                                disabled={atLimit}
                                className="min-h-[44px] shrink-0 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-sm font-medium text-neutral-300 transition-colors hover:border-white/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                    )}
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        send(input);
                    }}
                    className="flex items-center gap-2"
                >
                    <label htmlFor="alex-input" className="sr-only">Message {cfg.agent}</label>
                    <input
                        id="alex-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        maxLength={500}
                        disabled={loading || atLimit}
                        placeholder={atLimit ? "Demo limit reached. Book a call to continue" : "Type a message…"}
                        className="min-h-[44px] flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-neutral-100 outline-none transition-colors focus:border-white disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <button
                        type="submit"
                        disabled={loading || atLimit || !input.trim()}
                        aria-label="Send message"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-all hover:-tranneutral-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                </form>
                <p className="mt-2 text-center text-[11px] text-neutral-400">
                    {cfg.agent} is an AI and won&apos;t quote prices.
                    {cfg.demo ? " Demo mode: no real bookings or messages are created." : " It only knows our services and products."}
                </p>
            </div>
        </div>
    );
}

/* ---------- Tab 2: live voice demo (Retell WebRTC) ---------- */

const MAX_CALL_SECONDS = 180;
function voiceErrorMessage(err: unknown): string {
    const e = (err ?? {}) as { name?: unknown; message?: unknown };
    const name = typeof e.name === "string" ? e.name : "";
    const msg = typeof e.message === "string" ? e.message : typeof err === "string" ? err : "";
    if (name === "NotFoundError" || /NotFoundError|device not found|requested device/i.test(msg)) {
        return "No microphone detected on this PC — plug in a headset, or open this link on your phone to test.";
    }
    if (name === "NotAllowedError" || /permission|denied|notallowed/i.test(msg)) {
        return "Microphone access was blocked — allow mic permission in your browser bar and try again.";
    }
    if (/429|rate|limit/i.test(msg)) return "Demo call limit reached. Please try again in a few minutes.";
    return "Could not start the call. Please try again.";
}

/* Australian ringback (400Hz + 425Hz; 0.4s on, 0.2s off, 0.4s on, 2s off) generated with Web Audio, no audio files. */
function startRingback(): () => void {
    try {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return () => undefined;
        const ctx = new Ctx();
        void ctx.resume(); // created inside the click handler, so the browser allows it
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
        const oscs = [400, 425].map((f) => {
            const o = ctx.createOscillator();
            o.type = "sine";
            o.frequency.value = f;
            o.connect(gain);
            o.start();
            return o;
        });
        const LEVEL = 0.04;
        const t0 = ctx.currentTime + 0.02;
        const CYCLE = 3; // seconds
        for (let c = 0; c < Math.ceil(MAX_CALL_SECONDS / CYCLE) + 1; c++) {
            const t = t0 + c * CYCLE;
            for (const [on, off] of [[0, 0.4], [0.6, 1.0]]) {
                gain.gain.setValueAtTime(LEVEL, t + on);
                gain.gain.setValueAtTime(0, t + off);
            }
        }
        let stopped = false;
        return () => {
            if (stopped) return;
            stopped = true;
            try {
                gain.gain.cancelScheduledValues(ctx.currentTime);
                gain.gain.setValueAtTime(0, ctx.currentTime);
                oscs.forEach((o) => o.stop());
                void ctx.close();
            } catch {
                /* already closed */
            }
        };
    } catch {
        return () => undefined;
    }
}

type CallState = "idle" | "connecting" | "listening" | "speaking";

class DemoApiError extends Error {}

type InviteInfo =
    | { status: "checking" }
    | { status: "none" }
    | { status: "invalid" }
    | { status: "exhausted"; contactName: string | null; industry: string | null }
    | { status: "valid"; businessName: string; industry: string | null; contactName: string | null; remaining: number; max: number };

function DemoRequestForm({ invalid, industry, agent }: { invalid: boolean; industry: IndustryKey; agent: string }) {
    const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
    const [error, setError] = useState("");
    // Collapsed behind a single CTA unless the visitor arrived with a bad/used link (then they need the form straight away)
    const [open, setOpen] = useState(invalid);
    const nameRef = useRef<HTMLInputElement>(null);
    const revealedByClick = useRef(false);

    useEffect(() => {
        if (open && revealedByClick.current) nameRef.current?.focus({ preventScroll: false });
    }, [open]);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        setError("");
        try {
            const res = await fetch("/api/demo-invite/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(f)),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
            setState("done");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
            setState("error");
        }
    }

    const field =
        "w-full min-h-[44px] rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-neutral-100 outline-none transition-colors focus:border-white";

    if (state === "done") {
        return (
            <div role="status" className="mt-8 rounded-2xl bg-emerald-400/10 p-6 text-sm text-emerald-200">
                <p className="font-semibold">Check your inbox.</p>
                <p className="mt-1">We&apos;ve emailed you a personal link to your live voice demo. It includes 3 calls and is valid for 7 days.</p>
            </div>
        );
    }

    if (!open) {
        return (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center sm:p-6">
                <p className="text-sm leading-relaxed text-neutral-300">
                    We email you a personal link with <strong className="text-white">3 live calls</strong> with {agent}, valid for 7 days. Takes about 30 seconds.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        revealedByClick.current = true;
                        setOpen(true);
                    }}
                    aria-expanded={false}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-3.5 text-[15px] font-semibold sm:text-base text-neutral-900 shadow-sm transition-all hover:-tranneutral-y-0.5 hover:shadow-md sm:w-auto sm:px-8"
                >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Request Live Call with {agent}
                </button>
            </div>
        );
    }

    return (
        <div className="mt-8">
            {invalid && (
                <p role="alert" className="mb-4 rounded-2xl bg-amber-400/10 p-4 text-sm text-amber-200">
                    This demo link is invalid, expired, or has no calls left. Request a fresh one below.
                </p>
            )}
            <h4 className="text-lg font-semibold text-neutral-100">Where should we send your link?</h4>
            <p className="mt-1 text-sm text-neutral-400">You&apos;ll get 3 live calls with {agent}.</p>
            <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="industry" value={industry} />
                {/* honeypot */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                    <label>
                        Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                </div>
                <div>
                    <label htmlFor="d-name" className="mb-1 block text-xs font-semibold text-neutral-400">Full name</label>
                    <input ref={nameRef} id="d-name" name="contactName" required minLength={2} maxLength={100} autoComplete="name" className={field} />
                </div>
                <div>
                    <label htmlFor="d-biz" className="mb-1 block text-xs font-semibold text-neutral-400">Business name</label>
                    <input id="d-biz" name="businessName" required minLength={2} maxLength={120} autoComplete="organization" className={field} />
                </div>
                <div>
                    <label htmlFor="d-email" className="mb-1 block text-xs font-semibold text-neutral-400">Work email</label>
                    <input id="d-email" name="email" type="email" required maxLength={254} autoComplete="email" className={field} />
                </div>
                <div>
                    <label htmlFor="d-phone" className="mb-1 block text-xs font-semibold text-neutral-400">Phone (optional)</label>
                    <input id="d-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} />
                </div>
                {state === "error" && (
                    <p role="alert" className="text-sm text-red-300 sm:col-span-2">
                        {error}
                    </p>
                )}
                <div className="sm:col-span-2">
                    <button
                        type="submit"
                        disabled={state === "sending"}
                        className="w-full min-h-[48px] rounded-full bg-white py-3 text-sm font-semibold text-neutral-900 shadow-sm transition-all hover:-tranneutral-y-0.5 hover:shadow-md disabled:opacity-60 sm:w-auto sm:px-8"
                    >
                        {state === "sending" ? "Sending…" : "Email me my demo link"}
                    </button>
                </div>
            </form>
        </div>
    );
}

function VoiceTab({
    invite,
    setInvite,
    tokenRef,
    industryKey,
}: {
    invite: InviteInfo;
    setInvite: React.Dispatch<React.SetStateAction<InviteInfo>>;
    tokenRef: React.MutableRefObject<string | null>;
    industryKey: IndustryKey;
}) {
    const [state, setState] = useState<CallState>("idle");
    const [error, setError] = useState("");
    const [seconds, setSeconds] = useState(0);
    const [completedCall, setCompletedCall] = useState(false); // a call connected and has now ended
    const connectedRef = useRef(false);
    const clientRef = useRef<RetellWebClient | null>(null);
    const callIdRef = useRef(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const stopRingRef = useRef<(() => void) | null>(null);
    const ringFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    function stopRing() {
        if (ringFallbackRef.current) clearTimeout(ringFallbackRef.current);
        ringFallbackRef.current = null;
        stopRingRef.current?.();
        stopRingRef.current = null;
    }

    function clearTimer() {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
    }

    function teardown() {
        clearTimer();
        stopRing();
        const client = clientRef.current;
        clientRef.current = null;
        callIdRef.current++; // ignore late events from the old call
        if (client) {
            try {
                client.stopCall();
            } catch {
                /* already stopped */
            }
            client.removeAllListeners();
        }
    }

    function endCall() {
        teardown();
        setState("idle");
        if (connectedRef.current) {
            connectedRef.current = false;
            setCompletedCall(true); // reveal the post-demo conversion card
        }
    }

    // Close any active call when leaving the tab / unmounting
    useEffect(() => teardown, []);

    async function startCall() {
        if (state !== "idle" || invite.status !== "valid" || !tokenRef.current) return;
        setError("");
        setSeconds(0);
        setCompletedCall(false);
        setState("connecting"); // instant UI feedback
        stopRing();
        stopRingRef.current = startRingback(); // AudioContext is unlocked by this click
        ringFallbackRef.current = setTimeout(stopRing, 8000); // safety: never ring longer than 8s
        const id = ++callIdRef.current;
        try {
            const res = await fetch("/api/retell/create-web-call", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inviteToken: tokenRef.current }),
            });
            const data = await res.json().catch(() => ({}));
            if (callIdRef.current !== id) return; // cancelled while waiting
            if (res.status === 403) {
                setInvite({ status: "invalid" });
                throw new DemoApiError(data.error || "This demo link has no calls left.");
            }
            if (!res.ok || !data.access_token) throw new DemoApiError(data.error || "Could not start the call. Please try again.");
            setInvite((cur) => (cur.status === "valid" ? { ...cur, remaining: Math.max(0, data.callsRemaining ?? cur.remaining - 1) } : cur));

            const { RetellWebClient } = await import("retell-client-js-sdk");
            if (callIdRef.current !== id) return;
            const client = new RetellWebClient();
            clientRef.current = client;
            client.on("call_started", () => {
                if (callIdRef.current !== id) return;
                connectedRef.current = true;
                track("ai_demo_start", { demo_type: "voice", industry: industryKey });
                setState("listening");
                clearTimer();
                const started = Date.now();
                timerRef.current = setInterval(() => {
                    const s = Math.floor((Date.now() - started) / 1000);
                    setSeconds(s);
                    if (s >= MAX_CALL_SECONDS) endCall();
                }, 500);
            });
            client.on("agent_start_talking", () => {
                if (callIdRef.current !== id) return;
                stopRing(); // ringback ends exactly when Sam starts talking
                setState("speaking");
            });
            client.on("agent_stop_talking", () => callIdRef.current === id && setState("listening"));
            client.on("call_ended", () => callIdRef.current === id && endCall());
            client.on("error", (err: unknown) => {
                if (callIdRef.current !== id) return;
                setError(voiceErrorMessage(err));
                endCall();
            });

            await client.startCall({
                accessToken: data.access_token,
                callId: data.call_id,
                transport: data.transport,
                url: data.url,
                iceServers: data.ice_servers,
            });
        } catch (err) {
            if (callIdRef.current === id) {
                endCall();
                setError(err instanceof DemoApiError ? err.message : voiceErrorMessage(err));
            }
        }
    }

    const active = state !== "idle";
    // Persona, fictional business and sample prompt: the invite's industry when locked, else the pill the visitor picked
    const industry = getIndustry(industryKey);
    const agent = industry.agentName;
    const statusLabel =
        state === "connecting" ? `Connecting to ${agent}...` : state === "listening" ? "Listening..." : state === "speaking" ? `${agent} is speaking...` : "";
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    const canCall = invite.status === "valid" && (invite.remaining > 0 || active);
    const token = tokenRef.current;
    const contactName = invite.status === "valid" || invite.status === "exhausted" ? invite.contactName : null;
    const remaining = invite.status === "valid" ? invite.remaining : 0;
    // Post-demo conversion: after a call ends, or when a used-up link is opened
    const showFollowUp = !!token && !active && (completedCall || invite.status === "exhausted");

    return (
        <div className="mx-auto flex min-h-[30rem] w-full max-w-2xl flex-1 flex-col justify-center sm:min-h-[26rem] p-6 sm:p-10">
            <h3 className="text-center text-xl font-semibold text-neutral-100 sm:text-2xl">
                Talk to {agent} at {industry.fictionalBusiness}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-relaxed text-neutral-400">
                A fictional business, live voice, up to 3 minutes. {industry.promptHint}
            </p>

            {invite.status === "checking" && <p className="mt-8 text-center text-sm text-neutral-400">Checking your demo link…</p>}

            {!showFollowUp && (invite.status === "none" || invite.status === "invalid" || (invite.status === "valid" && !canCall)) && (
                <DemoRequestForm invalid={invite.status === "invalid" || invite.status === "valid"} industry={industryKey} agent={agent} />
            )}

            {canCall && invite.status === "valid" && (
                <>
                    <div className="mt-5 flex justify-center">
                        <p
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-1.5 text-sm font-semibold text-emerald-300"
                            aria-label={`${invite.remaining} of ${invite.max} demo calls remaining`}
                        >
                            <span className="flex gap-1" aria-hidden="true">
                                {Array.from({ length: invite.max }).map((_, i) => (
                                    <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < invite.remaining ? "bg-emerald-500" : "bg-emerald-400/30"}`} />
                                ))}
                            </span>
                            {invite.remaining} of {invite.max} demo calls remaining
                        </p>
                    </div>
                    <div className="mt-4 flex min-h-[7rem] flex-col items-center justify-center gap-4 rounded-2xl bg-white/[0.04] p-6">
                        {active ? (
                            <>
                                <div className="flex h-12 items-center justify-center gap-1" aria-hidden="true">
                                    {Array.from({ length: 20 }).map((_, i) => (
                                        <span
                                            key={i}
                                            className={`w-1 rounded-full ${state === "speaking" ? "wave-bar bg-white" : "bg-white/25"}`}
                                            style={{ height: `${28 + ((i * 37) % 60)}%`, animationDelay: `${(i % 9) * 0.12}s` }}
                                        />
                                    ))}
                                </div>
                                <p role="status" className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
                                    <span className={`h-2.5 w-2.5 rounded-full ${state === "connecting" ? "bg-amber-400" : "animate-pulse bg-emerald-500"}`} />
                                    {statusLabel}
                                    <span className="font-mono text-neutral-400">
                                        {mm}:{ss} / 03:00
                                    </span>
                                </p>
                                <button
                                    onClick={endCall}
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-tranneutral-y-0.5 hover:bg-red-700"
                                >
                                    <Phone className="h-4 w-4 rotate-[135deg]" aria-hidden="true" />
                                    End Call
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={startCall}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-900 shadow-sm transition-all hover:-tranneutral-y-0.5 hover:shadow-md"
                            >
                                <Phone className="h-4 w-4" aria-hidden="true" />
                                {completedCall ? `Call ${agent} Again` : "Start Voice Call"}
                            </button>
                        )}
                    </div>
                    {!active && (
                        <>
                            <p className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm text-neutral-300 md:hidden">
                                <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                                Tap Allow when asked for microphone access.
                            </p>
                            <p className="mt-3 hidden items-center justify-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm text-neutral-300 md:flex">
                                <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>
                                    <strong>On a desktop PC?</strong> Make sure a mic or headset is connected — or open this link on your phone.
                                </span>
                            </p>
                        </>
                    )}
                </>
            )}

            {showFollowUp && token && (
                <DemoFollowUp
                    token={token}
                    contactName={contactName}
                    remaining={remaining}
                    onCallAgain={remaining > 0 ? () => setCompletedCall(false) : undefined}
                />
            )}

            {error && (
                <p role="alert" className="mt-4 rounded-xl bg-red-400/10 px-4 py-3 text-center text-sm text-red-300">
                    {error}
                </p>
            )}
            <p className="mt-4 text-center text-xs text-neutral-400">{agent} is an AI. Calls use your browser microphone and aren&apos;t connected to a real phone line.</p>
        </div>
    );
}

/* ---------- section ---------- */

export default function ReceptionistDemo({ defaultTab = "chat" }: { defaultTab?: "chat" | "voice" }) {
    const [tab, setTab] = useState<"chat" | "voice">(defaultTab);
    const [pickedIndustry, setPickedIndustry] = useState<Industry>(DEFAULT_INDUSTRY);
    const [invite, setInvite] = useState<InviteInfo>({ status: "checking" });
    const tokenRef = useRef<string | null>(null);

    // Deep links from the homepage: /ai-receptionist?industry=dental#demo preselects that persona
    useEffect(() => {
        const k = new URLSearchParams(window.location.search).get("industry");
        if (k && (INDUSTRY_KEYS as string[]).includes(k)) setPickedIndustry(k as Industry);
    }, []);

    // Validate ?invite=TOKEN once (server marks first open + notifies us). An invite locks the console to its industry.
    useEffect(() => {
        const token = readInviteToken();
        if (!token) {
            setInvite({ status: "none" });
            return;
        }
        tokenRef.current = token;
        let cancelled = false;
        fetch("/api/demo-invite/validate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
        })
            .then((r) => r.json())
            .then((d) => {
                if (cancelled) return;
                setInvite(
                    d.valid && d.callsRemaining > 0
                        ? { status: "valid", businessName: d.businessName, industry: d.industry ?? null, contactName: d.contactName ?? null, remaining: d.callsRemaining, max: d.maxCalls }
                        : d.exhausted
                          ? { status: "exhausted", contactName: d.contactName ?? null, industry: d.industry ?? null }
                          : { status: "invalid" }
                );
            })
            .catch(() => !cancelled && setInvite({ status: "invalid" }));
        return () => {
            cancelled = true;
        };
    }, []);

    const locked = invite.status === "valid" || invite.status === "exhausted";
    const industry: Industry = locked ? getIndustry(invite.industry).key : pickedIndustry;
    const cfg = INDUSTRIES[industry];

    const tabBtn = (active: boolean) =>
        `min-h-[44px] flex-1 whitespace-nowrap rounded-full px-4 py-2 text-center text-sm font-semibold transition-colors sm:flex-none sm:px-5 ${active ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400 hover:text-white"}`;

    return (
        <section id="demo" className="relative overflow-hidden bg-neutral-950 px-4 py-24 text-white scroll-mt-20 md:py-36">
            <div className="relative mx-auto max-w-6xl">
                <EditorialHeader index="01" eyebrow="Live demo" title="Talk to your AI front desk" description="Hear how the receptionist answers, qualifies the job and captures the details for a summary, without sounding like a robot." tone="dark" />

                {/* Hardware-style console */}
                <div className="mt-14 overflow-hidden rounded-lg border border-white/15 bg-neutral-900">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-white/10 bg-white/[0.03] px-4 py-3 sm:px-6">
                        <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-400">Receptionist console</span>
                        </div>
                        <div role="tablist" aria-label="Demo type" className="flex w-full rounded-full border border-white/10 bg-black/30 p-1 sm:ml-auto sm:inline-flex sm:w-auto">
                            <button role="tab" aria-selected={tab === "chat"} onClick={() => setTab("chat")} className={tabBtn(tab === "chat")}>
                                Chat Demo
                            </button>
                            <button role="tab" aria-selected={tab === "voice"} onClick={() => setTab("voice")} className={tabBtn(tab === "voice")}>
                                Voice Demo
                            </button>
                        </div>
                    </div>

                    {/* Industry: switcher for open visitors, locked label for invite links */}
                    <div className="border-b border-white/10 px-4 py-3 sm:px-6">
                        {locked ? (
                            <p className="flex flex-wrap items-center gap-2 text-sm text-neutral-300">
                                <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold text-neutral-200">{PILL_LABEL[industry]}</span>
                                Your personal demo is set up for {cfg.business}.
                            </p>
                        ) : (
                            <div role="radiogroup" aria-label="Choose an industry to preview" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                                <span className="col-span-2 text-xs font-medium uppercase tracking-wider text-neutral-500 sm:col-auto sm:mr-1">Industry</span>
                                {INDUSTRY_KEYS.map((k) => (
                                    <button
                                        key={k}
                                        role="radio"
                                        aria-checked={pickedIndustry === k}
                                        onClick={() => setPickedIndustry(k)}
                                        className={`min-h-[44px] whitespace-nowrap rounded-full border px-3.5 py-2 text-center text-xs font-semibold transition-colors sm:text-sm ${
                                            pickedIndustry === k
                                                ? "border-white bg-white text-neutral-950"
                                                : "border-white/10 bg-white/[0.03] text-neutral-300 hover:border-white/30 hover:text-white"
                                        }`}
                                    >
                                        {PILL_LABEL[k]}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div role="tabpanel" className="flex flex-col">
                        {tab === "chat" ? (
                            <div>
                                <p className="px-4 pt-4 text-center text-xs text-neutral-500 sm:px-6">{VOICE_INDUSTRIES[industry].promptHint}</p>
                                <ChatTab key={industry} industry={industry} />
                            </div>
                        ) : (
                            <VoiceTab invite={invite} setInvite={setInvite} tokenRef={tokenRef} industryKey={industry} />
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
