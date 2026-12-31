// Practical guides. Every statement about Altiq's service must match what the plans do today.
import { appGuides } from './appGuides';

export interface Guide {
    slug: string;
    title: string; // <h1>
    seoTitle: string;
    description: string;
    updated: string; // ISO date
    intro: string;
    sections: { heading: string; paragraphs?: string[]; list?: string[]; code?: { label: string; text: string } }[];
    cta?: { heading: string; text: string }; // replaces the receptionist links under the article
    related: { href: string; label: string };
    sources?: { label: string; url: string }[];
    sourcesChecked?: string; // ISO date the source pages were read
}

export const guides: Guide[] = [
    {
        slug: 'after-hours-calls-for-electricians',
        title: 'After-hours calls for electricians: what to do when you can’t pick up',
        seoTitle: 'After-Hours Calls for Electricians: Your Options',
        description: 'Voicemail, a phone answering service or an AI receptionist: how Brisbane electricians can handle after-hours calls, with a triage script you can copy.',
        updated: '2026-12-29',
        intro: 'You can’t safely answer a phone with your hands in a switchboard, and you shouldn’t have to take every call at 9pm. The job is to sort the dangerous calls from the ones that can wait, and to lose as few of the second kind as possible.',
        sections: [
            {
                heading: 'Four ways to handle the calls you miss',
                list: [
                    'Voicemail. Free and already set up. Some callers hang up without leaving a message, and nothing sorts urgent from routine until you listen.',
                    'Text-back on a missed call. Cheap and quick. It works when the caller is happy to type, which someone standing in a dark house may not be.',
                    'A phone answering service with people. A person takes the message. Usually charged by the call or by the minute, and the person may not know which faults are dangerous.',
                    'An AI receptionist. Answers immediately, asks your questions and sends you a written summary. It can’t diagnose anything, and some callers would rather speak to a person.',
                ],
            },
            {
                heading: 'A call script for taking details, not diagnosing',
                paragraphs: ['Use it yourself, give it to whoever answers for you, or use it to test an answering service. Whoever answers should not name a cause, and should not ask the caller to reset, unplug, open or test anything.'],
                list: [
                    'Is anyone hurt or in danger, or is there fire or smoke? If yes: call 000 now.',
                    'Is a powerline down or damaged? If yes: stay at least 10 metres away and call 000. In South East Queensland the distributor is Energex, 13 19 62; elsewhere it is Ergon Energy, 13 16 70.',
                    'Is there a burning smell, sparking or water on anything electrical? If yes: don’t touch it, keep clear, and treat the call as urgent.',
                    'Is the whole property without power, or only part of it? If neighbours are out too, suggest the caller checks with the distributor.',
                    'Has a safety switch or breaker tripped and stayed off? Write it down. A safety switch that can’t be reset may mean a fault that needs a licensed electrician.',
                    'Is anything that depends on power at risk, such as medical equipment or refrigerated stock?',
                    'What is the address, the best callback number, and is the caller the owner, tenant or property manager?',
                ],
            },
            {
                heading: 'Before you pay for any answering service',
                list: [
                    'Ring its demo and play an awkward caller: bad line, long story, two problems at once.',
                    'Ask what happens when your included minutes or calls run out.',
                    'Ask how you get the details: text, email, app or your job software.',
                    'Check whether it books into your calendar or only takes a message.',
                    'Check the setup fee, the contract length and what it costs to leave.',
                ],
            },
            {
                heading: 'What ours does and doesn’t do',
                paragraphs: ['Altiq’s AI receptionist is set up and managed for you. It answers forwarded calls, takes the details and sends a written summary to your email and dashboard. It does not diagnose faults. Calendar booking and call transfer are integrations we configure for a particular business at onboarding and switch on only after they pass testing. It does not connect to job software.'],
            },
        ],
        sources: [
            { label: 'Electrical Safety Office Queensland: powerlines and underground cables', url: 'https://www.electricalsafety.qld.gov.au/electrical-safety-outside-home/powerlines-and-underground-cables' },
            { label: 'Electrical Safety Office Queensland: frequently asked questions (safety switches)', url: 'https://www.electricalsafety.qld.gov.au/frequently-asked-questions' },
            { label: 'Queensland Government: utilities contacts', url: 'https://www.qld.gov.au/emergency/emergencies-services/utilities-contact' },
        ],
        sourcesChecked: '2026-12-29',
        related: { href: '/ai-receptionist-brisbane-electricians', label: 'AI receptionist for Brisbane electricians' },
    },
    {
        slug: 'emergency-plumbing-call-script',
        title: 'Emergency plumbing calls: a script for deciding what can’t wait',
        seoTitle: 'Emergency Plumbing Call Script for Plumbers',
        description: 'A short call script for plumbers: which questions separate a burst pipe or gas smell from a dripping tap, and what to tell the caller to do while they wait.',
        updated: '2026-12-29',
        intro: 'The difference between a small repair and an insurance claim is often what the caller does in the first five minutes. A good call takes down the job and tells them how to limit the damage.',
        sections: [
            {
                heading: 'Safety first',
                list: [
                    'Smell of gas: move to a safe place, don’t light anything and don’t touch electrical switches. From there, call 1800 427 532 for mains gas (Australian Gas Networks and Allgas); for bottled LPG, your supplier. Never go back to check a meter or bill, and don’t delay leaving. Fire, explosion or an uncontrolled leak: call 000 immediately.',
                    'Water on or near anything electrical: don’t touch or use it. Call a licensed electrician, or 000 if anyone is in danger.',
                ],
            },
            {
                heading: 'The questions',
                list: [
                    'Is water running right now?',
                    'If it is safe and nowhere near anything electrical, can you turn the water off at the fixture or the water meter?',
                    'Is sewage coming up inside the house or yard?',
                    'Is anyone without any water, toilet or hot water?',
                    'Is water getting into ceilings, walls, floors or a neighbouring unit?',
                    'What is the address, the best callback number, and is the caller the owner, tenant or property manager?',
                ],
            },
            {
                heading: 'Sorting the answers',
                list: [
                    'Ring back now: gas, water that can’t be stopped, sewage inside, or water spreading into the building.',
                    'Today: no toilet, no water, or no hot water for a household with someone who depends on it.',
                    'Book in: dripping taps, running cisterns, quotes and renovations.',
                ],
            },
            {
                heading: 'Making it work when you’re under a house',
                paragraphs: [
                    'Put the script where whoever answers can see it. If nobody answers, choose a voicemail message that asks for the address and whether water is still running, so you can sort messages quickly.',
                    'Altiq’s AI receptionist is set up and managed for you. It asks the agreed questions on forwarded calls and sends you a written summary. It does not diagnose. Calendar booking and call transfer are integrations we configure for a particular business at onboarding and switch on only after they pass testing; without them, urgent jobs depend on you seeing the summary and ringing back.',
                ],
            },
        ],
        sources: [
            { label: 'Queensland Government: using natural gas and LPG safely', url: 'https://www.qld.gov.au/emergency/safety/home/gas/gas-safety' },
            { label: 'Queensland Government: utilities contacts', url: 'https://www.qld.gov.au/emergency/emergencies-services/utilities-contact' },
            { label: 'Australian Gas Networks: report a leak', url: 'https://www.australiangasnetworks.com.au/safety' },
            { label: 'Allgas: gas emergencies', url: 'https://allgas.com.au/contact-us/' },
        ],
        sourcesChecked: '2026-12-29',
        related: { href: '/ai-receptionist-brisbane-plumbers', label: 'AI receptionist for Brisbane plumbers' },
    },
    {
        slug: 'ai-receptionist-cost-australia',
        title: 'How much does an AI receptionist cost in Australia?',
        seoTitle: 'AI Receptionist Cost in Australia: What You Pay For',
        description: 'What AI receptionists charge Australian small businesses, how minute and call limits work, and the questions that change the real monthly price.',
        updated: '2026-12-29',
        intro: 'On four Australian provider pages we read on 29 December 2026 (listed below), monthly plans ran from $19 to $497, and one also charged a one-off setup fee of $997. The headline price tells you little until you know how many calls it covers and what it does with them.',
        sections: [
            {
                heading: 'What changes the price',
                list: [
                    'Included usage. Plans count minutes or calls. Multiply your usual monthly calls by their average length before comparing.',
                    'Extra usage. Some charge per minute over the limit, some stop answering.',
                    'What happens with the caller’s details. A written message costs less to provide than booking into a calendar or job system.',
                    'Setup. Some you configure yourself in minutes; others are set up for you, sometimes for a fee.',
                    'GST. Some advertised prices include it and some don’t.',
                ],
            },
            {
                heading: 'Work out your own number',
                paragraphs: ['Count the calls you missed last month from your phone log. Multiply by two to three minutes each. If you forward only missed and after-hours calls, that is roughly the usage you need. If you forward every call, count them all.'],
            },
            {
                heading: 'What Altiq charges',
                list: [
                    '30-day pilot: $99 AUD once, 100 voice minutes, no setup fee. Calls stop being answered when the minutes are used.',
                    'Starter: $149 AUD a month, 150 voice minutes, then $0.60 a minute.',
                    'Growth: $249 AUD a month, 400 voice minutes, then $0.50 a minute, with custom suburb and urgency rules.',
                    'Setup is done for you. Calendar booking and call transfer are not included by default: we configure them for a particular business at onboarding and switch them on only after they pass testing.',
                ],
            },
            {
                heading: 'When not to buy one',
                paragraphs: ['If you miss only a few calls a month, a better voicemail message and a habit of ringing back within the hour may be enough. If your callers must be booked on the spot, pick a service that demonstrably books into the system you use.'],
            },
        ],
        sources: [
            { label: 'Giday: answering service for tradies ($19 to $299 a month, GST included)', url: 'https://giday.com.au/for-tradies/' },
            { label: 'AnswR: AI receptionist Brisbane ($99, $199 and $399 monthly plans, and pay as you go)', url: 'https://www.answr.com.au/locations/brisbane' },
            { label: 'Chime Labs: AI receptionist for tradies ($99 to $399 a month plus GST)', url: 'https://chimelabs.ai/ai-receptionist-for-tradies' },
            { label: 'TradieUp: AI receptionist for electricians ($997 setup and $497 a month)', url: 'https://tradieup.com.au/electricians' },
        ],
        sourcesChecked: '2026-12-29',
        related: { href: '/ai-receptionist', label: 'AI receptionist for Brisbane businesses' },
    },
    ...appGuides,
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);
