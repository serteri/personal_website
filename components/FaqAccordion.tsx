"use client";

import { useState } from 'react';
import SectionHeader from './SectionHeader';
import Reveal from './Reveal';

// ÇÖZÜM: 'any' yerine kullanılacak olan tip arayüzünü tanımlıyoruz.
interface FaqItemData {
    question: string;
    answer: string;
}
// Soru-Cevap verilerini buraya girebilirsiniz.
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
];

// Tek bir SSS öğesini yönetecek alt component
const FaqItem = ({ item, isOpen, onClick }: { item: FaqItemData, isOpen: boolean, onClick: () => void }) => {
    return (
        <div className="border-b border-slate-200/80 last:border-b-0">
            <button
                className="w-full flex justify-between items-center text-left py-5 hover:text-cobalt transition-colors"
                aria-expanded={isOpen}
                onClick={onClick}
            >
                <span className="text-ink text-lg font-semibold tracking-tight pr-6">{item.question}</span>
                {/* Ok ikonu ve dönme animasyonu */}
                <svg
                    className={`flex-shrink-0 w-5 h-5 text-ink transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            
            {/* Açılır/kapanır cevap bölümü */}
            <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96 pb-6' : 'max-h-0'}`}
            >
                <p className="text-muted max-w-3xl">
                    {item.answer}
                </p>
            </div>
        </div>
    );
};


export default function FaqAccordion() {
    // Sadece bir sorunun açık olmasını sağlamak için state kullanıyoruz.
    // `null` değeri, hiçbirinin açık olmadığı anlamına gelir.
    const [openIndex, setOpenIndex] = useState<number | null>(null); // Hiçbiri açık değil

    // Bir soruya tıklandığında state'i güncelleyen fonksiyon
    const handleToggle = (index: number) => {
        // Eğer zaten açık olan soruya tekrar tıklanırsa, kapat (null yap).
        // Aksi halde, tıklanan sorunun index'ini ayarla.
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div id="faq" className="mx-auto mt-24 max-w-4xl scroll-mt-24 md:mt-32">
                <Reveal>
                    <SectionHeader eyebrow="FAQ" title="Common questions" />
                </Reveal>
                <div className="rounded-2xl border border-slate-200/80 bg-white px-6 shadow-sm">
                    {faqData.map((item, index) => (
                        <FaqItem
                            key={index}
                            item={item}
                            isOpen={openIndex === index}
                            onClick={() => handleToggle(index)}
                        />
                    ))}
                </div>
        </div>
    );
}
