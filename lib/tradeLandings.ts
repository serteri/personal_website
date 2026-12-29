// Copy for the Brisbane trade landing pages (/ai-receptionist-brisbane-*). Each trade is written around its own
// real call types, triage rules and quoting flow. Keep claims to what the product does (see /ai-receptionist).

import type { JobSummary } from '@/components/JobSummaryCard';

export interface TradeLanding {
    slug: string;
    trade: string; // "plumbers"
    tradeSingular: string; // "plumber"
    title: string; // before the "| Altiq Design" template
    description: string;
    eyebrow: string;
    heading: string // the <h1>: what people search for
    tagline: string;
    subhead: string;
    scenariosTitle: string;
    scenariosIntro: string;
    scenarios: { title: string; text: string }[];
    triageTitle: string;
    urgent: string[];
    routine: string[];
    captured: string[];
    problems: { title: string; text: string }[];
    questions: string[]; // what the receptionist is set up to ask for this trade
    examples: JobSummary[]; // fictional
    benefits: { title: string; text: string }[];
    steps: { title: string; text: string }[];
    faqs: { q: string; a: string }[];
    serviceName: string;
    serviceDescription: string;
    keywords: string[];
}

export const tradeLandings: TradeLanding[] = [
    {
        slug: 'ai-receptionist-brisbane-plumbers',
        trade: 'plumbers',
        tradeSingular: 'plumber',
        title: 'AI Receptionist for Plumbers in Brisbane',
        heading: 'AI receptionist for Brisbane plumbers',
        description:
            '24/7 AI receptionist for Brisbane plumbers: answers after hours, triages burst pipes and blocked drains, and sends you the suburb and callback number.',
        eyebrow: 'For Brisbane & South East Queensland plumbers',
        tagline: 'Stop losing burst-pipe jobs while you’re under a house.',
        subhead:
            'Your phone rings when you’re in a roof cavity, on a tools-down job or asleep. Sam, our AI receptionist, answers every call 24/7, works out what’s wrong, where and how urgent, and sends you the details so you can call back the jobs worth chasing first.',
        scenariosTitle: 'Built around the calls plumbers actually get',
        scenariosIntro: 'Plumbing calls are urgent, messy and suburb-specific. Sam asks the questions you would, in the order you would.',
        scenarios: [
            {
                title: 'Burst pipes & active leaks',
                text: 'Sam asks whether water is still running, whether the caller has found the isolation valve or the meter, and which suburb the property is in, then flags it as urgent in your summary so it’s the first call you return.',
            },
            {
                title: 'Blocked drains & overflowing toilets',
                text: 'It separates a slow sink from a gurgling, overflowing drain, and notes whether it’s one fixture or the whole house. Tree-root blockages in older Brisbane suburbs get logged with the detail you need to quote CCTV or jetting.',
            },
            {
                title: 'Hot water system failures',
                text: 'No hot water, a leaking tank or a tripping unit: Sam captures gas vs electric, the system’s age if the caller knows it, and whether the household is without hot water right now, which is the detail that decides same-day vs tomorrow.',
            },
            {
                title: 'After-hours triage',
                text: 'At 11pm a leaking tap and a flooding laundry sound very different. Sam tells them apart so you aren’t woken for a drip, and you don’t lose the real emergency to the plumber who answered first.',
            },
            {
                title: 'Landlords, tenants & property managers',
                text: 'It asks who is calling, whether they’re the owner or a tenant, and for property-manager or body-corporate details, so you know who approves the work before you drive out.',
            },
        ],
        triageTitle: 'Urgent now vs can wait until morning',
        urgent: [
            'Water that can’t be isolated, or flooding inside the home',
            'No hot water for a household with babies, elderly or unwell people',
            'Sewage overflow or an unusable toilet with no alternative',
            'Anything the caller describes as a gas smell, which should follow Queensland gas safety advice: light nothing, switch nothing on or off, and call 000 if the smell stays once the gas is off',
        ],
        routine: [
            'Dripping taps, running toilets and low pressure',
            'Quotes for bathroom, kitchen or hot water replacements',
            'Maintenance, inspections and non-urgent blockages',
            'Pre-listing and rental-compliance checks',
        ],
        captured: ['Caller name and best callback number', 'Suburb and street (so you can judge travel time)', 'What’s wrong, in their words', 'Urgency level and whether water is isolated', 'Owner, tenant or property manager', 'A short call summary, emailed to you straight away'],
        problems: [
            { title: 'You can’t answer with your head under a sink', text: 'A caller with water on the floor rings the next plumber rather than leave a message.' },
            { title: 'Every call sounds urgent', text: 'A dripping tap and a flooding laundry both start with “it’s leaking”. Sorting them takes questions, not a voicemail.' },
            { title: 'You drive out before knowing who pays', text: 'Tenants call, but owners or property managers approve the work.' },
        ],
        questions: [
            'Is water still running, and can you turn it off at the isolation valve or meter?',
            'Which suburb and street is the property in?',
            'Is it one fixture or the whole house?',
            'Is the hot water gas or electric, and is anyone without it now?',
            'Are you the owner, a tenant or the property manager?',
        ],
        examples: [
            {
                urgency: 'Urgent',
                title: 'Burst flexi hose • Newstead',
                caller: 'Sam R. (fictional)',
                fields: [
                    { label: 'Water', value: 'Still running, valve not found' },
                    { label: 'Where', value: 'Under kitchen sink, spreading to hallway' },
                    { label: 'Caller is', value: 'Tenant; property manager to approve' },
                ],
                next: 'Call back now and talk them to the meter.',
            },
            {
                urgency: 'Soon',
                title: 'No hot water • Carindale',
                caller: 'Mei L. (fictional)',
                fields: [
                    { label: 'System', value: 'Electric storage tank' },
                    { label: 'Household', value: 'Includes a newborn' },
                    { label: 'Since', value: 'This morning' },
                ],
                next: 'Book a same-day visit if you can.',
            },
        ],
        benefits: [
            { title: 'Call the flood before the drip', text: 'Urgency is on the summary, so your first callback goes to the job that cannot wait.' },
            { title: 'Arrive knowing the approver', text: 'Owner, tenant or property manager is asked up front.' },
            { title: 'Quote with context', text: 'Fixture count, hot water type and suburb are there before you ring back.' },
        ],
        steps: [
            { title: 'Forward missed and after-hours calls', text: 'Keep your existing business number. Switch on call forwarding for calls you can’t pick up or after hours; it takes about 10 seconds from your phone settings.' },
            { title: 'Sam answers in friendly Australian English', text: 'It greets callers by your business name, asks the plumbing-specific questions above, and captures the job details instead of letting the caller ring the next plumber on Google.' },
            { title: 'You get an instant job summary', text: 'Issue, suburb, urgency and callback number land with you straight away, so you can return the burst pipe first and schedule the tap washer for tomorrow.' },
        ],
        faqs: [
            {
                q: 'Does it connect to ServiceM8, Tradify or simPRO?',
                a: 'Not directly today. Each call becomes a written summary that is emailed to you and shown in your dashboard. Calendar booking and call transfer can be configured for your business at onboarding, and are switched on only after they pass testing.',
            },
            {
                q: 'What happens when my minutes run out?',
                a: 'On the 30-day pilot, calls stop being answered once the 100 minutes are used. On Starter and Growth, extra minutes are charged at $0.60 and $0.50 a minute.',
            },
            {
                q: 'How much does an AI receptionist for a plumbing business cost?',
                a: 'Start with the 30-day Brisbane Pilot for $99 AUD: $0 setup fee, 100 AI voice minutes and 24/7 web chat included, cancel anytime. After that, Starter is $149/month for 150 voice minutes and Growth is $249/month for 400 minutes plus custom suburb and urgency rules (Growth plan only). Every plan captures each call and email you an instant job summary. Overage is $0.60/min on Starter and $0.50/min on Growth.',
            },
            {
                q: 'How long does setup take?',
                a: 'Call forwarding itself takes about 10 seconds from your phone settings. We do the setup: your business name, hours and trade questions, then a test call with you before it goes live. Custom suburb and urgency rules are part of the Growth plan.',
            },
            {
                q: 'Does it sound Australian, and will customers know it’s an AI?',
                a: 'Sam speaks in natural, friendly Australian English and uses local suburb names. It doesn’t pretend to be a person if asked, and the best way to judge the voice is to hear it yourself in the live voice demo on this page before you commit to anything.',
            },
            {
                q: 'How does it tell an emergency from a routine job?',
                a: 'It asks the same questions you would: is water still running, can it be isolated, is anyone without hot water, how many fixtures are affected. Those answers set the urgency on your summary. Standard triage questions apply on every plan. Safety wording for emergencies is set up on every plan; custom urgent and routine rules are part of the Growth plan.',
            },
            {
                q: 'Can I keep my existing phone number?',
                a: 'Yes. Your customers keep calling the number on your ute, invoices and website. You forward missed or after-hours calls to your AI receptionist, and you can switch forwarding off at any time.',
            },
        ],
        serviceName: 'AI receptionist for plumbers',
        serviceDescription:
            '24/7 AI voice and chat receptionist for Brisbane and South East Queensland plumbers. Answers calls after hours and when on the tools, triages urgent jobs like burst pipes and blocked drains, and sends an instant job summary with suburb, issue, urgency and callback number.',
        keywords: ['AI receptionist for Brisbane plumbers', '24/7 plumbing call answering Brisbane', 'plumber answering service Brisbane', 'after-hours plumbing calls Brisbane'],
    },
    {
        slug: 'ai-receptionist-brisbane-electricians',
        trade: 'electricians',
        tradeSingular: 'electrician',
        title: 'AI Receptionist for Electricians in Brisbane',
        heading: 'AI receptionist for Brisbane electricians',
        description:
            'After-hours call answering for Brisbane electricians. An AI receptionist that triages outages and switchboard faults and sends you the job details.',
        eyebrow: 'For Brisbane & South East Queensland electricians',
        tagline: 'Don’t let a power outage call go to voicemail while you’re on a switchboard.',
        subhead:
            'You can’t answer the phone with your hands in a live board, and the caller with no power won’t wait for a callback. Sam, our AI receptionist, answers every call 24/7, finds out what’s happening and how urgent it is, and sends you the details so the right jobs get your call first.',
        scenariosTitle: 'Built around the calls electricians actually get',
        scenariosIntro: 'Electrical calls range from “my whole street is dark” to “can you quote six downlights”. Sam sorts them before they reach you.',
        scenarios: [
            {
                title: 'Power outages',
                text: 'Sam asks whether the whole house or just some circuits are out, and whether the neighbours have power. If neighbours are out too it may be a network outage, so the caller can check with the distributor; a house-only fault goes to you flagged urgent.',
            },
            {
                title: 'Switchboard trips & safety switch faults',
                text: 'It captures what tripped, whether it has stayed off (without asking the caller to reset anything), when it started and whether it followed rain, a new appliance or storm activity. That’s the detail you need to decide between a same-day visit and a morning visit.',
            },
            {
                title: 'Burning smells, sparks & hot outlets',
                text: 'These are safety situations. The caller should not touch anything, should keep clear and call 000 if there is fire or danger. Safety wording is agreed and tested with you before your line goes live, on every plan.',
            },
            {
                title: 'Quote requests while you’re on-site',
                text: 'New power points, downlights, ceiling fans, smoke alarm upgrades, EV charger installs: Sam collects the job type, property type, suburb and when they’d like a call back, so you can quote from your ute at lunch, not from a pile of missed calls.',
            },
            {
                title: 'Landlords, property managers & builders',
                text: 'It asks who is calling and who approves the work, and records tenant access details, so repair requests from agencies arrive ready to action.',
            },
        ],
        triageTitle: 'Urgent now vs can wait until morning',
        urgent: [
            'Power out to the whole house with the neighbours still on',
            'A safety switch or main breaker that won’t reset',
            'Burning smell, sparking, buzzing or a hot or melted outlet or switchboard',
            'Water in a switchboard, meter box or light fittings after a storm',
        ],
        routine: [
            'Quotes for power points, downlights, fans and rewiring',
            'EV charger, solar or battery installation enquiries',
            'Smoke alarm upgrades and rental compliance checks',
            'Non-urgent faults such as a single dead outlet or flickering light',
        ],
        captured: ['Caller name and best callback number', 'Suburb and property type', 'What’s happening, in their words', 'Urgency level and whether power is fully out', 'Owner, tenant or property manager', 'A short call summary, emailed to you straight away'],
        problems: [
            { title: 'Your hands are in a live board', text: 'You should not be reaching for a phone, and a caller with no power will not wait.' },
            { title: 'Network outages look like your jobs', text: 'Without one question about the neighbours, you can chase a fault that belongs to the network distributor.' },
            { title: 'Safety calls hide among quote requests', text: 'A burning smell and a downlight quote can arrive five minutes apart.' },
        ],
        questions: [
            'Is the whole property without power, or only some circuits?',
            'Do your neighbours have power?',
            'Has a safety switch or breaker tripped and stayed off?',
            'Is there any burning smell, sparking or heat from an outlet or board?',
            'Is it a house, unit or commercial site, and who approves the work?',
        ],
        examples: [
            {
                urgency: 'Urgent',
                title: 'Safety switch stays off • Coorparoo',
                caller: 'Daniel K. (fictional)',
                fields: [
                    { label: 'Power', value: 'Half the house off' },
                    { label: 'Started', value: 'After heavy rain' },
                    { label: 'Burning smell', value: 'None reported' },
                ],
                next: 'Call back now; possible water ingress.',
            },
            {
                urgency: 'Routine',
                title: 'EV charger enquiry • The Gap',
                caller: 'Aisha M. (fictional)',
                fields: [
                    { label: 'Property', value: 'House with garage' },
                    { label: 'Switchboard', value: 'Age unknown' },
                    { label: 'Timing', value: 'Within a few weeks' },
                ],
                next: 'Call to arrange a site quote.',
            },
        ],
        benefits: [
            { title: 'Keep your attention on the board', text: 'The call is answered while you finish the job safely.' },
            { title: 'Skip the wasted call-out', text: 'The neighbour question separates a street outage from a house fault.' },
            { title: 'Quote planned work later', text: 'Downlight, fan and EV charger enquiries are captured with property type for when you are free.' },
        ],
        steps: [
            { title: 'Forward missed and after-hours calls', text: 'Keep your existing business number. Forward calls you can’t pick up (on-site, on a ladder or after hours); it takes about 10 seconds from your phone settings.' },
            { title: 'Sam answers in friendly Australian English', text: 'It greets callers by your business name, runs the outage and tripping triage, or takes quote details for planned work, and captures everything you need to call back with confidence.' },
            { title: 'You get an instant job summary', text: 'The fault, suburb, urgency and callback number reach you straight away, so you can return the no-power call first and quote the downlights when you’re off the tools.' },
        ],
        faqs: [
            {
                q: 'Does it connect to ServiceM8, Tradify or simPRO?',
                a: 'Not directly today. Each call becomes a written summary that is emailed to you and shown in your dashboard. Calendar booking and call transfer can be configured for your business at onboarding, and are switched on only after they pass testing.',
            },
            {
                q: 'What happens when my minutes run out?',
                a: 'On the 30-day pilot, calls stop being answered once the 100 minutes are used. On Starter and Growth, extra minutes are charged at $0.60 and $0.50 a minute.',
            },
            {
                q: 'How much does an AI receptionist for an electrical business cost?',
                a: 'Start with the 30-day Brisbane Pilot for $99 AUD: $0 setup fee, 100 AI voice minutes and 24/7 web chat included, cancel anytime. After that, Starter is $149/month for 150 voice minutes and Growth is $249/month for 400 minutes plus custom suburb and urgency rules (Growth plan only). Every plan captures each call and email you an instant job summary. Overage is $0.60/min on Starter and $0.50/min on Growth.',
            },
            {
                q: 'How quickly can I be set up?',
                a: 'Forwarding calls takes about 10 seconds from your phone settings. We do the setup: your business name, hours and trade questions, then a test call with you before it goes live. Custom suburb and urgent/routine rules are part of the Growth plan.',
            },
            {
                q: 'Does it sound Australian?',
                a: 'Sam speaks in natural, friendly Australian English and uses local suburb names. It doesn’t pretend to be a human if asked. Judge the voice yourself with the live voice demo on this page before you commit to anything.',
            },
            {
                q: 'How does it handle urgent faults vs quotes?',
                a: 'It listens for the signals electricians care about: a whole-house outage while neighbours have power, a safety switch that won’t reset, or any burning smell. Those come through flagged urgent. Quotes and planned work, like downlights or an EV charger, are captured as routine enquiries with the details you need to call back, so they don’t interrupt your night. Safety wording for emergencies is set up on every plan; custom urgent and routine rules are part of the Growth plan.',
            },
            {
                q: 'Can I keep my existing phone number?',
                a: 'Yes. Your customers keep ringing the number on your van and website. You forward missed or after-hours calls to your AI receptionist, and you can switch forwarding off whenever you like.',
            },
        ],
        serviceName: 'AI receptionist for electricians',
        serviceDescription:
            '24/7 AI voice and chat receptionist for Brisbane and South East Queensland electricians. Answers after-hours calls and calls while on-site, triages power outages, switchboard trips and safety switch faults, captures quote requests, and sends an instant job summary.',
        keywords: ['AI receptionist for Brisbane electricians', 'after-hours electrical call answering Brisbane', 'electrician answering service Brisbane', 'electrician missed calls Brisbane'],
    },
    {
        slug: 'ai-receptionist-brisbane-air-conditioning',
        trade: 'air conditioning technicians',
        tradeSingular: 'air conditioning technician',
        title: 'AI Receptionist for Air Con Techs in Brisbane',
        heading: 'AI receptionist for Brisbane air conditioning businesses',
        description:
            '24/7 AI receptionist for Brisbane air conditioning businesses: answers while you’re on the job, triages breakdowns and captures suburb and system type.',
        eyebrow: 'For Brisbane & South East Queensland air conditioning businesses',
        tagline: 'Don’t miss the AC breakdown call while you’re in a roof cavity.',
        subhead:
            'When Brisbane hits 35°C+, every dead air conditioner calls at once, and nobody leaves a voicemail. Sam, our AI receptionist, answers every call 24/7, finds out what’s wrong, what system it is and how urgent, and sends you the details so you can return the right calls first.',
        scenariosTitle: 'Built around Brisbane summer HVAC calls',
        scenariosIntro: 'Peak season means breakdowns, quote requests and install enquiries landing together. Sam sorts them before they reach you.',
        scenarios: [
            {
                title: 'Breakdowns on hot days',
                text: 'Not cooling, blowing warm air, ice on the unit, a water leak from the indoor head or an error code on the remote: Sam captures the symptom, how long it’s been running badly and whether the home or business is hot right now.',
            },
            {
                title: 'Split-system quotes & installs',
                text: 'It asks how many rooms or units, whether it’s a replacement or a new install, the brand if they have a preference, and the suburb, so you can price from the ute instead of ringing back a pile of cold leads.',
            },
            {
                title: 'Ducted systems',
                text: 'Ducted calls tend to be bigger and slower to quote. Sam notes the age and brand of the existing system if known, the size of the home, zoning wishes and whether it’s a repair or a replacement, so you know what you’re walking into.',
            },
            {
                title: 'Commercial vs residential triage',
                text: 'A café with a dead system in the lunch rush or a server room running hot is not the same job as a bedroom unit. Sam asks whether it’s a home or a business and flags the business-critical ones for a fast callback.',
            },
            {
                title: 'Servicing, cleaning & rental compliance',
                text: 'Routine servicing, filter cleans and property-manager requests get logged with the system type, suburb and access details, ready for you to schedule between breakdowns.',
            },
        ],
        triageTitle: 'Urgent now vs can wait until morning',
        urgent: [
            'No cooling during a heatwave for babies, elderly or unwell people',
            'Commercial or business-critical failures: server rooms, cool rooms, shops and offices mid-trading-day',
            'Burning smell, sparking or a tripping breaker from the unit: the caller should not touch it, keep clear and call 000 if there’s fire or danger',
            'Water pouring from an indoor unit or ceiling',
        ],
        routine: [
            'Quotes for split-system installs and replacements',
            'Ducted system quotes and upgrades',
            'Scheduled servicing, filter cleans and maintenance plans',
            'Rental and property-manager compliance or inspection requests',
        ],
        captured: ['Caller name and best callback number', 'Suburb and property type (home or business)', 'System type: split, ducted, multi-head or commercial', 'What’s wrong, in their words', 'Urgency level and whether anyone is at risk from the heat', 'A short call summary, emailed to you straight away'],
        problems: [
            { title: 'Heatwaves stack calls', text: 'On a very hot day several breakdowns can ring while you are in a roof cavity.' },
            { title: 'A quote and a breakdown need different questions', text: 'Ducted installs need home size and existing system; a breakdown needs symptoms and who is affected.' },
            { title: 'Commercial failures cost by the hour', text: 'A shop or server room without cooling cannot wait behind a filter clean.' },
        ],
        questions: [
            'Is it cooling at all, blowing warm, leaking or showing an error code?',
            'Is it a split, ducted, multi-head or commercial system?',
            'Is it a home or a business, and is anything business-critical affected?',
            'Is anyone at home vulnerable to the heat?',
            'For installs: how many rooms, and is it a replacement or a new system?',
        ],
        examples: [
            {
                urgency: 'Urgent',
                title: 'Cool room area not cooling • Northgate',
                caller: 'Chris T. (fictional)',
                fields: [
                    { label: 'Site', value: 'Café, open now' },
                    { label: 'Symptom', value: 'Unit running, air warm' },
                    { label: 'Since', value: 'About an hour' },
                ],
                next: 'Call back first; perishable stock at risk.',
            },
            {
                urgency: 'Routine',
                title: 'Ducted system quote • Kenmore',
                caller: 'Helen W. (fictional)',
                fields: [
                    { label: 'Home', value: 'Four bedrooms' },
                    { label: 'Existing', value: 'Old split in the lounge only' },
                    { label: 'Wants', value: 'Zoned system' },
                ],
                next: 'Arrange a measure and quote.',
            },
        ],
        benefits: [
            { title: 'Triage the heatwave queue', text: 'Each summary shows symptom, system type and who is affected, so you choose the order.' },
            { title: 'Price installs sooner', text: 'Room count and replacement or new are captured before your first callback.' },
            { title: 'Protect trade customers', text: 'Business-critical calls are marked so they are not buried under servicing requests.' },
        ],
        steps: [
            { title: 'Forward missed and after-hours calls', text: 'Keep your existing business number. Forward calls you can’t pick up (in a roof cavity, on an install or after hours); it takes about 10 seconds from your phone settings.' },
            { title: 'Sam answers in friendly Australian English', text: 'It greets callers by your business name, runs the breakdown triage or takes quote details for installs, and captures everything you need to call back with confidence.' },
            { title: 'You get an instant job summary', text: 'The fault, suburb, system type, urgency and callback number reach you straight away, so you can return the no-cooling call first and quote the ducted job when you’re off the tools.' },
        ],
        faqs: [
            {
                q: 'Does it connect to ServiceM8, Tradify or simPRO?',
                a: 'Not directly today. Each call becomes a written summary that is emailed to you and shown in your dashboard. Calendar booking and call transfer can be configured for your business at onboarding, and are switched on only after they pass testing.',
            },
            {
                q: 'What happens when my minutes run out?',
                a: 'On the 30-day pilot, calls stop being answered once the 100 minutes are used. On Starter and Growth, extra minutes are charged at $0.60 and $0.50 a minute.',
            },
            {
                q: 'How much does an AI receptionist for an air conditioning business cost?',
                a: 'Start with the 30-day Brisbane Pilot for $99 AUD: $0 setup fee, 100 AI voice minutes and 24/7 web chat included, cancel anytime. After that, Starter is $149/month for 150 voice minutes and Growth is $249/month for 400 minutes plus custom suburb and urgency rules (Growth plan only). Every plan captures each call and email you an instant job summary. Overage is $0.60/min on Starter and $0.50/min on Growth.',
            },
            {
                q: 'Can it handle the summer rush when everyone calls at once?',
                a: 'Yes, that’s where it helps most. Sam can answer calls while you’re on a job, so a heatwave morning doesn’t turn into a pile of voicemails. If you expect a very busy season, check the voice-minute allowance on your plan: overage is $0.60/min on Starter and $0.50/min on Growth.',
            },
            {
                q: 'Does it sound Australian, and will customers know it’s an AI?',
                a: 'Sam speaks in natural, friendly Australian English and uses local suburb names. It doesn’t pretend to be a person if asked. Judge the voice yourself with the live voice demo on this page before you commit to anything.',
            },
            {
                q: 'How does it tell an urgent breakdown from a quote request?',
                a: 'It asks what you would: is anyone at risk from the heat, is it a home or a business, is anything business-critical like a server room or cool room, and is there a burning smell or water leak. Those answers set the urgency on your summary. Quotes for installs and ducted systems are captured as routine enquiries. Safety wording for emergencies is set up on every plan; custom urgent and routine rules are part of the Growth plan.',
            },
            {
                q: 'Can I keep my existing phone number?',
                a: 'Yes. Customers keep ringing the number on your van and website. You forward missed or after-hours calls to your AI receptionist, and you can switch forwarding off whenever you like.',
            },
        ],
        serviceName: 'AI receptionist for air conditioning and HVAC businesses',
        serviceDescription:
            '24/7 AI voice and chat receptionist for Brisbane and South East Queensland air conditioning and HVAC businesses. Answers calls while technicians are on the job, triages breakdowns and commercial vs residential urgency, captures split-system and ducted quote enquiries, and sends an instant job summary with suburb, system type and callback number.',
        keywords: ['AI receptionist for Brisbane air conditioning', 'air conditioning call answering Brisbane', 'HVAC answering service Brisbane', 'after-hours air conditioning calls Brisbane'],
    },
];

export const getTradeLanding = (slug: string) => tradeLandings.find((t) => t.slug === slug);
