// Data source for our own products (case studies).
// Rules: no invented metrics, user counts, revenue, testimonials or dates.

export interface CaseStudy {
    slug: string;
    title: string;
    summary: string; // max 140 chars
    tags: string[];
    year?: string; // left out when unknown
    liveUrl: string;
    category: "Own Product";
    problem: string;
    solution: string;
    built: string[]; // functionality delivered
    engineering: { title: string; text: string }[]; // only decisions visible in the product's code or on its public site
    screenshots: { src: string; alt: string; caption: string }[]; // public pages of the live product
    demonstrates: string[]; // what a client can take from it
    stack: string[];
    disclaimer?: string;
    // TODO(serter): add real metric (e.g. users, providers onboarded) — render nothing until verified.
    metric?: { label: string; value: string };
}

export const caseStudies: (CaseStudy & { coverImage?: string })[] = [
    {
        slug: "provider-shield",
        coverImage: "/projects/providershield.png",
        title: "ProviderShield",
        summary: "NDIS document review that flags missing information and inconsistencies in participant files before they become bigger problems.",
        tags: ["Compliance SaaS", "Document Review"],
        liveUrl: "https://providershield.com.au",
        category: "Own Product",
        problem:
            "NDIS providers keep a lot of participant documentation: progress notes, service agreements, timesheets and service records. Gaps and inconsistencies in those files are easy to miss until they become bigger problems.",
        solution:
            "A review step that sits beside the software a provider already uses. It reads the records the provider supplies, points out what is missing or inconsistent, and leaves every decision to a person.",
        engineering: [
            { title: "AI suggests, people decide", text: "AI-assisted findings are labelled and left for a person to confirm, and each finding shows its source evidence and why it was raised." },
            { title: "Works only from supplied records", text: "Note wording is improved using only the facts the provider's team entered, rather than letting the model add detail." },
            { title: "Australian-region processing for sensitive data", text: "The product's trust centre lists AI inference, document storage, database hosting and application compute in Australian regions." },
            { title: "A sample before an account", text: "The public page shows a review built from invented data, and documents are only accepted from signed-in users." },
        ],
        screenshots: [
            { src: "/projects/providershield.png", alt: "ProviderShield home page", caption: "Public home page" },
            { src: "/projects/providershield-tools.png", alt: "ProviderShield feature list: progress notes, document check, timesheet conflicts and participant records", caption: "Feature overview on the live site" },
        ],
        demonstrates: [
            "Document upload and review workflows with a human sign-off step.",
            "Turning inconsistent records and spreadsheets (CSV shift data) into a list of things to check.",
            "Building a signed-in product where data location and AI limits are explained to the customer.",
        ],
        built: [
            "A document review tool that checks participant documentation, progress notes and service records and flags missing information and inconsistencies, without replacing existing NDIS software.",
            "Guided progress notes: support workers answer prompts (in their preferred language if needed) and get a draft in Australian English to review.",
            "Document check for PDF and DOCX files, listing missing details and unclear sections, with a history of previous checks.",
            "Timesheet conflict check from CSV, PDF or DOCX that finds overlapping shifts and double bookings.",
            "Participant records and note version history.",
            "A public sample review built from invented data, so a provider can see the kind of findings before signing up.",
            // TODO(serter): confirm the RAG-based assistant over NDIS rules is live on the site, then add it back here. It is not mentioned on the public homepage.
        ],
        stack: ["Next.js", "TypeScript", "Tailwind", "Prisma", "Neon PostgreSQL", "Vercel"],
        // TODO(serter): add real metric
    },
    {
        slug: "logivisa",
        coverImage: "/projects/logivisa.png",
        title: "LogiVisa",
        summary: "Research tools and a structured assessment for Australian visa and occupation information.",
        tags: ["Assessment Tool", "Immigration", "Web App"],
        liveUrl: "https://logivisa.com",
        category: "Own Product",
        problem:
            "Australian visa information is spread across many published sources. People need a way to research occupations, skills assessments and visa requirements, and to see where each piece of information comes from.",
        solution:
            "Free research tools that organise published occupation and visa information and show where it came from, with a structured assessment for people who want a guided review.",
        engineering: [
            { title: "No source, no figure", text: "Fact rows on occupation pages carry a source and the date it was checked. A figure the held source does not state is shown as not stated instead of being estimated." },
            { title: "Points calculation as plain code", text: "Points are calculated by deterministic functions rather than by an AI model, so the same answers always give the same score." },
            { title: "Consent before tracking", text: "Analytics and advertising cookies are offered as a choice on first visit and can be changed later from the footer." },
        ],
        screenshots: [
            { src: "/projects/logivisa.png", alt: "LogiVisa home page with occupation search", caption: "Occupation search on the public home page" },
            { src: "/projects/logivisa-occupation.png", alt: "LogiVisa occupation page showing skills assessment references with a source and review date", caption: "Occupation page showing the source and review date" },
        ],
        demonstrates: [
            "Turning large, scattered reference material into searchable pages and calculators.",
            "Showing the source of information where getting it wrong matters.",
            "Combining free tools with a structured intake that qualifies the person before a conversation.",
        ],
        built: [
            "Research tools for Australian visa and occupation information: occupation and ANZSCO search, points calculation and visa comparison.",
            "A structured LogiVisa Assessment for people who want a guided review of where they stand.",
        ],
        stack: ["Next.js", "TypeScript", "Prisma", "Drizzle", "PostgreSQL", "Stripe", "Resend", "Vercel"],
        disclaimer:
            "LogiVisa provides information and research tools. It is not personalised immigration advice and is not a registered migration agent service.",
        // TODO(serter): add real metric
    },
    {
        slug: "flightagent",
        coverImage: "/projects/flightagent.png",
        title: "FlightAgent",
        summary: "Monitors booked flights, alerts travellers to delays and cancellations, and checks possible EU261/UK261 eligibility.",
        tags: ["Travel", "Protection", "Web App"],
        liveUrl: "https://flightagent.io",
        category: "Own Product",
        problem:
            "When a flight is delayed or cancelled, travellers often find out late and don't know whether they may be owed compensation. The product began as a flight search idea and is now focused on protection when flights go wrong.",
        solution:
            "A traveller enters a flight number, date and email. The service checks the flight on a schedule, emails them if it is delayed or cancelled, and says whether compensation may apply.",
        engineering: [
            { title: "One tested rules engine", text: "EU261 and UK261 eligibility is decided by a single function with no database or clock dependency, covered by automated tests." },
            { title: "Careful wording by design", text: "Results say a traveller may be eligible. Flight data alone cannot rule out extraordinary circumstances an airline might rely on." },
            { title: "Test environments cannot email real people", text: "Real emails, scheduled checks and live flight-data lookups are switched on only in production, so a preview build uses mock data." },
            { title: "Provider costs are capped", text: "Flight-data lookups are counted against a monthly quota policy before a call is made." },
        ],
        screenshots: [
            { src: "/projects/flightagent.png", alt: "FlightAgent home page", caption: "Public home page" },
            { src: "/projects/flightagent-tracking.png", alt: "FlightAgent form for tracking a flight by number, date and email", caption: "Tracking a flight needs a number, a date and an email" },
        ],
        demonstrates: [
            "Scheduled background checks and email alerts that run without anyone watching a screen.",
            "Integrating a paid third-party data API while keeping its cost under control.",
            "Encoding business rules in tested code, where a wrong answer would cost trust.",
        ],
        built: [
            "Flight disruption monitoring: it watches booked flights and emails the traveller when they are delayed or cancelled.",
            "A check of whether the traveller may be eligible for EU261 or UK261 compensation.",
        ],
        stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Upstash QStash", "AeroDataBox", "Resend", "Vercel"],
        // TODO(serter): add real metric
    },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
