// Central data for the four service pages (/services/[slug]), /what-we-do and the footer.
// Keep claims concrete; no invented metrics, client counts or testimonials.

export interface ProcessStep {
    title: string; // Discovery & Design / Build & Test / Launch & Support
    text: string;
}

// An in-house product shown as live proof on a service page.
export interface RelatedProduct {
    name: string;
    url: string;
    benefit: string; // one factual sentence
    image?: string; // real screenshot in /public/projects (1280x800)
}

export interface Service {
    slug: string;
    number: string; // "01".."04"
    title: string;
    scope: string; // delivery label shown on cards and pages
    description: string; // card text on the homepage
    summary: string; // 2 sentences, page intro and meta description
    whoFor: string[];
    included: string[];
    process: ProcessStep[];
    relatedProducts?: RelatedProduct[];
}

export const services: Service[] = [
    {
        slug: "conversion-websites",
        number: "01",
        title: "Web Design & Website Development",
        scope: "1–2 WEEKS",
        description:
            "Custom, fast, mobile-first websites designed to turn visitors into enquiries and bookings.",
        summary:
            "We design and build fast, focused websites that turn visitors into enquiries, with forms that send each lead straight to your inbox or existing tools. Delivered in 1–2 weeks.",
        whoFor: [
            "Service businesses whose site looks fine but doesn't generate enquiries.",
            "Teams losing leads to slow follow-up or a clunky booking process.",
            "Companies replacing a slow site builder with something fast.",
        ],
        included: [
            "Fast, mobile-first website built around one clear action",
            "Lead and enquiry forms with validation and spam protection, sent to your email or existing CRM",
            "Online enquiry and booking request forms, so customers can ask for a time",
            "Instant email notification for every new enquiry",
            "Technical SEO basics and Core Web Vitals optimisation",
        ],
        relatedProducts: [
            {
                name: "FlightAgent",
                url: "https://flightagent.io",
                benefit: "Monitors booked flights and flags possible EU261/UK261 delay compensation.",
                image: "/projects/flightagent.png",
            },
            {
                name: "LogiVisa",
                url: "https://logivisa.com",
                benefit: "Research tools and a structured assessment for Australian visa and occupation information.",
                image: "/projects/logivisa.png",
            },
            {
                name: "ProviderShield",
                url: "https://providershield.com.au",
                benefit: "Reviews NDIS participant documentation and service records to flag missing information and inconsistencies.",
                image: "/projects/providershield.png",
            },
        ],
        process: [
            { title: "Discovery & Design", text: "Review the current site and lead flow. Agree the one action the site must drive, then design the key pages for your sign-off." },
            { title: "Build & Test", text: "Build the site, forms and enquiry routing together. Review it on a live preview and test every lead path on real phones." },
            { title: "Launch & Support", text: "Go live with full access handed over, then stay on for updates, fixes and ongoing support." },
        ],
    },
    {
        slug: "mvp-saas-engineering",
        number: "02",
        title: "Custom Software & Web Apps",
        scope: "3–5 WEEKS",
        description:
            "From idea to live product in weeks. Full-stack web apps with auth, billing, and scalable databases built to launch fast.",
        summary:
            "We take a product idea to a live, usable app in 3–5 weeks. Full-stack, with the foundations a real product needs from day one: accounts, payments, and a database that scales.",
        whoFor: [
            "Founders with a clear idea who need a working product, not another slide deck.",
            "Teams replacing a spreadsheet-and-email process with software their customers can log into.",
            "Businesses launching a paid web product that needs accounts and billing.",
        ],
        included: [
            "Full-stack web app (Next.js, TypeScript) on a production database",
            "User authentication with role-based access",
            "Billing for subscriptions or one-off payments",
            "Deployment to your own hosting accounts",
            "Source code in your repository, with setup notes",
        ],
        relatedProducts: [
            {
                name: "FlightAgent",
                url: "https://flightagent.io",
                benefit: "Monitors booked flights and flags possible EU261/UK261 delay compensation.",
                image: "/projects/flightagent.png",
            },
            {
                name: "LogiVisa",
                url: "https://logivisa.com",
                benefit: "Research tools and a structured assessment for Australian visa and occupation information.",
                image: "/projects/logivisa.png",
            },
        ],
        process: [
            { title: "Discovery & Design", text: "Define the smallest version that proves the idea. Agree scope, data model and timeline, and design the key screens." },
            { title: "Build & Test", text: "Working builds you can click through during the project, tested before launch." },
            { title: "Launch & Support", text: "Deploy to production, hand over code, accounts and documentation, and stay on for support." },
        ],
    },
    {
        slug: "document-workflow-automation",
        number: "03",
        title: "Document & Workflow Automation",
        scope: "CUSTOM PIPELINES",
        description:
            "Replace manual PDFs, spreadsheets, and repetitive admin with custom AI pipelines and internal web tools.",
        summary:
            "We replace manual document handling and repetitive admin with pipelines built around your actual process. Scoped by complexity, typically 2–4 weeks.",
        whoFor: [
            "Teams re-keying data from PDFs, forms, or emails into other systems.",
            "Operations that run on spreadsheets and break as volume grows.",
            "Businesses where staff spend hours on checks a system could flag.",
        ],
        included: [
            "Map of the current manual process, including its exceptions",
            "Document intake and extraction pipeline (PDF, email, uploads)",
            "AI-assisted checks with a human review step for anything uncertain",
            "Internal web tool for staff to review, approve, and export",
            "Logging, so every automated decision can be traced",
        ],
        relatedProducts: [
            {
                name: "ProviderShield",
                url: "https://providershield.com.au",
                benefit: "Reviews NDIS participant documentation and service records to flag missing information and inconsistencies.",
                image: "/projects/providershield.png",
            },
        ],
        process: [
            { title: "Discovery & Design", text: "Walk through the real workflow and sample documents. Decide what to automate and what stays human." },
            { title: "Build & Test", text: "Build the pipeline and internal tool, and test it against your real samples." },
            { title: "Launch & Support", text: "Run it alongside the current process, switch over with documentation, and stay on for tuning." },
        ],
    },
    {
        slug: "ai-app-rescue",
        number: "04",
        title: "AI-App Rescue & Hardening",
        scope: "1–2 WEEKS",
        description:
            "Stuck with a half-built Lovable, Bolt, or Cursor prototype? We fix the architecture, security, and database to get it production-ready.",
        summary:
            "We take a prototype built with Lovable, Bolt, or Cursor and make it safe to put real users on. Architecture, security, and database fixes in 1–2 weeks.",
        whoFor: [
            "Founders whose AI-built prototype works in demos but not in production.",
            "Teams unsure whether their app's authentication, data access, or secrets are safe.",
            "Anyone whose prototype slows down or breaks when real users arrive.",
        ],
        included: [
            "Code and architecture review with a written findings list",
            "Security fixes: authentication, access rules, secrets handling",
            "Database schema clean-up and migrations",
            "Move to a proper production deployment",
            "Handover notes explaining how the app is structured",
        ],
        process: [
            { title: "Discovery & Design", text: "Review the code, database and deployment. Rank issues by risk." },
            { title: "Build & Test", text: "Fix the highest-risk issues first, test, then restructure what blocks growth." },
            { title: "Launch & Support", text: "Deploy the hardened version, hand over a clear map of the codebase, and stay on for support." },
        ],
    },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
