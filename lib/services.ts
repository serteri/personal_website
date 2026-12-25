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
    seo: { title: string; description: string; h1: string };
    benefits: string[];
    local: { title: string; text: string };
    related: string[]; // service slugs, or "ai-receptionist"
    caseStudies: string[]; // slugs in lib/caseStudies.ts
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
        seo: {
            title: "Web Design Brisbane for Small Businesses",
            description: "Small business web design and website redesign in Brisbane: fast, mobile-first sites with enquiry forms that reach your inbox. Book a free call.",
            h1: "Small Business Web Design in Brisbane",
        },
        benefits: ["Visitors can see what you do and how to contact you, on any screen.", "Each enquiry reaches you by email as soon as it is sent.", "You get full access, so you are not locked to us."],
        local: { title: "Website redesign in Brisbane", text: "Already have a site? Your domain and email stay where they are, we set up 301 redirects from old pages to new ones to protect your search visibility, and the new site is built and tested separately before the switch. We are based in Albion and work with small businesses across Brisbane." },
        related: ["ai-receptionist", "mvp-saas-engineering"],
        caseStudies: ["flightagent", "logivisa", "provider-shield"],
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
        seo: {
            title: "Custom Software Development Brisbane",
            description: "Custom software and web app development in Brisbane: accounts, billing, database and deployment, with the source code in your repository.",
            h1: "Custom Software Development in Brisbane",
        },
        benefits: ["Replace a spreadsheet-and-email process with one system.", "Give customers a login instead of a chain of messages.", "Keep the source code and hosting accounts in your name."],
        local: { title: "Built in Brisbane", text: "You deal directly with our Albion studio. We agree scope and timeline in writing, and you click through working builds during the project." },
        related: ["document-workflow-automation", "ai-app-rescue", "conversion-websites"],
        caseStudies: ["flightagent", "logivisa"],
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
        seo: {
            title: "Business Automation Brisbane",
            description: "Business automation in Brisbane: turn PDFs, emails and spreadsheets into checked, traceable workflows with a human review step. Book a free call.",
            h1: "Business Automation for Brisbane Teams",
        },
        benefits: ["Less time re-typing information between systems.", "Uncertain items go to a person instead of being guessed.", "Every automated decision can be traced."],
        local: { title: "Starting with your real process", text: "For Brisbane businesses, we start from sample documents and the way your team works now, then agree what to automate and what stays with a person." },
        related: ["mvp-saas-engineering", "ai-receptionist"],
        caseStudies: ["provider-shield"],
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
        seo: {
            title: "AI App Rescue: Fix Lovable, Bolt & Cursor Apps",
            description: "Brisbane studio that fixes AI-built prototypes: security, database and architecture work so a Lovable, Bolt or Cursor app is ready for real users.",
            h1: "AI-App Rescue & Hardening",
        },
        benefits: ["Know what is risky before real users find it.", "Keep the work you have already done where it is sound.", "Get a written map of how the app is put together."],
        local: { title: "Brisbane-based review", text: "Our Albion studio reviews the code, database and deployment, ranks the problems by risk and fixes the worst first." },
        related: ["mvp-saas-engineering"],
        caseStudies: [],
        process: [
            { title: "Discovery & Design", text: "Review the code, database and deployment. Rank issues by risk." },
            { title: "Build & Test", text: "Fix the highest-risk issues first, test, then restructure what blocks growth." },
            { title: "Launch & Support", text: "Deploy the hardened version, hand over a clear map of the codebase, and stay on for support." },
        ],
    },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
