"use client";

import { useState } from 'react';
import EditorialHeader from './EditorialHeader';

interface FaqItemData {
    question: string;
    answer: string;
}

const faqData: FaqItemData[] = [
    {
        question: "How long does a project take?",
        answer: "From kickoff: websites typically take 1–2 weeks, an AI receptionist about a week, and MVPs or custom software 3–5 weeks. We confirm the timeline in writing after the scoping call."
    },
    {
        question: "Who owns the website and code?",
        answer: "Once final payment is settled, you own 100% of the custom website design, source code, and domain. Third-party services (like hosting, domains, or voice/AI API subscriptions) remain in your own accounts."
    },
    {
        question: "How much does it cost?",
        answer: "Every project is quoted to your needs. After a short discovery call we send a proposal with a clear breakdown of costs. The AI receptionist has fixed pricing, starting with a $99 AUD 30-day pilot."
    },
    {
        question: "Do you support the site after launch?",
        answer: "Yes. We offer monthly support plans covering updates, security checks, backups and content changes, so the site stays fast and current."
    },
    {
        question: "Can I try the AI receptionist before committing?",
        answer: "Yes. Try the live demo on the AI Receptionist page, then start a 30-day Brisbane pilot for $99 AUD with $0 setup and 100 AI voice minutes."
    },
    {
        question: "Can you redesign my existing website without losing my domain or Google rankings?",
        answer: "Yes. Your domain and email stay exactly where they are, and we set up clean 301 redirects from old pages to new ones so search rankings carry over. The new site is built and tested separately, then switched over with little or no downtime."
    },
    {
        question: "What do you need from me to get started?",
        answer: "A quick call, plus your logo and any photos you already have. We help structure the copy, so you don't need to arrive with it written."
    },
    {
        question: "How do payments work, and who will I be working with?",
        answer: "You work directly with the Brisbane-based studio, with no offshore handoff. Projects are split into clear milestones, typically a 50% deposit to start and 50% before launch."
    },
];

const FaqItem = ({ item, isOpen, onClick, id }: { item: FaqItemData; isOpen: boolean; onClick: () => void; id: string }) => (
    <div className="border-t border-neutral-300 last:border-b">
        <h3>
            <button
                type="button"
                className="group flex min-h-[64px] w-full items-center justify-between gap-6 py-4 text-left transition-colors duration-150 hover:text-neutral-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={onClick}
            >
                <span className="text-lg font-medium tracking-tight text-neutral-950 group-hover:text-inherit">{item.question}</span>
                <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center text-xl leading-none text-neutral-950 transition-transform duration-150 motion-reduce:transition-none ${isOpen ? 'rotate-45' : ''}`}
                >
                    +
                </span>
            </button>
        </h3>
        <div
            id={id}
            role="region"
            className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
        >
            <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 leading-relaxed text-neutral-600">{item.answer}</p>
            </div>
        </div>
    </div>
);

export default function FaqAccordion() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <div id="faq" className="mx-auto mt-24 max-w-6xl scroll-mt-24 md:mt-36 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-16">
            <EditorialHeader index="04" eyebrow="FAQ" title="Common questions" />
            <div className="mt-10 lg:mt-1">
                {faqData.map((item, index) => (
                    <FaqItem key={item.question} id={`faq-${index}`} item={item} isOpen={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? null : index)} />
                ))}
            </div>
        </div>
    );
}
