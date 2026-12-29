// Central data for the four service pages (/services/[slug]), /what-we-do and the footer.
// Keep claims concrete; no invented metrics, client counts or testimonials.

export interface ProcessStep {
    title: string; // Discovery & Design / Build & Test / Launch & Support
    text: string;
}

// Longer page content: a titled block of short items.
export interface ServiceSection {
    title: string;
    intro?: string;
    items: { title: string; text: string; delivers?: string }[];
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
    sections?: ServiceSection[];
    faqs?: { q: string; a: string }[];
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
        sections: [
            {
                title: "New websites and redesigns",
                intro: "Two starting points, with the same goal: a visitor understands what you do and can contact you.",
                items: [
                    { title: "New website", text: "For a new business, or one with only a social page. We agree the pages and the main action, draft the structure and wording with you, design it, then build and launch.", delivers: "Designed pages, enquiry form, domain connection and handover." },
                    { title: "Website redesign", text: "For a site that looks dated, loads slowly or brings no enquiries. We review what is there, keep what works and rebuild the rest.", delivers: "A page-by-page plan, the new site and redirects from old addresses." },
                    { title: "Mobile usability", text: "Layouts are designed for a phone first: readable text, buttons large enough to tap, tap-to-call and short forms.", delivers: "Every key page checked on phone and desktop widths before launch." },
                    { title: "Enquiry and booking systems", text: "Forms that validate input, filter spam and send each enquiry to your inbox or existing tools. Booking requests let customers ask for a time.", delivers: "Tested enquiry and booking paths with email notification." },
                ],
            },
            {
                title: "Local SEO, migration and support",
                intro: "What helps people in your area find you, and what happens after launch.",
                items: [
                    { title: "Local SEO foundations", text: "Clear page titles and headings, your services and service area stated in plain words, a sitemap, structured data and fast loading. Rankings depend on competition and time, so we do not promise positions.", delivers: "Technical basics in place and a list of next steps you control, such as your Google Business Profile." },
                    { title: "Website migration", text: "Moving off an old host or site builder. Your domain and email stay where they are, old addresses redirect to the new ones and the switch happens after you approve the new site.", delivers: "A redirect list, a tested cut-over and a check for broken links." },
                    { title: "Ongoing support", text: "Monthly support plans cover updates, security checks, backups and content changes.", delivers: "Changes and fixes handled by our Brisbane studio." },
                ],
            },
            {
                title: "What you receive",
                intro: "The deliverables are written into your proposal before work starts.",
                items: [
                    { title: "Before the build", text: "A written scope: pages, features, timeline and cost." },
                    { title: "During the build", text: "A live preview you can open on your own phone and comment on." },
                    { title: "At handover", text: "The website, access to the accounts it runs on and the source code once final payment is settled." },
                ],
            },
        ],
        faqs: [
            { q: "How long does a small business website take?", a: "Websites typically take 1–2 weeks from kickoff. We confirm the timeline in writing after the scoping call, and it depends on how quickly content and feedback come back." },
            { q: "How much does it cost?", a: "Each project is quoted to its scope. After a short call we send a proposal with a breakdown of costs, typically split into a 50% deposit to start and 50% before launch." },
            { q: "Will a redesign hurt my Google rankings?", a: "Any rebuild can move rankings for a while. We reduce the risk by keeping your domain, redirecting old addresses to the matching new pages and keeping useful content." },
            { q: "Can you guarantee a first-page ranking?", a: "No. Nobody controls Google's results. We build the technical and content foundations and can measure them with Google Search Console." },
            { q: "Do I need to write the content?", a: "No. We help structure the copy. Bring your logo, any photos and a quick rundown of your services." },
            { q: "Who owns the site?", a: "You do, once final payment is settled, including the design, source code and domain. Third-party services stay in your own accounts." },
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
        seo: {
            title: "Custom Software Development Brisbane",
            description: "Custom software and web app development in Brisbane: accounts, billing, database and deployment, with the source code in your repository.",
            h1: "Custom Software Development in Brisbane",
        },
        benefits: ["Replace a spreadsheet-and-email process with one system.", "Give customers a login instead of a chain of messages.", "Keep the source code and hosting accounts in your name."],
        local: { title: "Built in Brisbane", text: "You deal directly with our Brisbane studio, and we can meet at your premises by appointment. We agree scope and timeline in writing, and you click through working builds during the project." },
        related: ["document-workflow-automation", "ai-app-rescue", "conversion-websites"],
        caseStudies: ["flightagent", "logivisa"],
        sections: [
            {
                title: "Problems we build software for",
                intro: "Each one is a starting point. Scope is agreed before any build.",
                items: [
                    { title: "Customer portals", text: "Customers email or ring to ask where their job, order or document is.", delivers: "A login where each customer sees only their own records, uploads files and checks status." },
                    { title: "Internal dashboards", text: "Numbers live in several tools and someone compiles them by hand.", delivers: "One screen that pulls the figures together, with roles for who can see what." },
                    { title: "Booking and enquiry systems", text: "Bookings arrive by phone, text and email, and get double-booked or lost.", delivers: "A booking or enquiry flow with availability, confirmations and a record of each request." },
                    { title: "API integrations", text: "The same details are typed into two or three systems.", delivers: "A connection that moves data between them, with errors logged and visible." },
                    { title: "MVP development", text: "You have a product idea and need to find out whether people will use it.", delivers: "The smallest usable version with accounts, a database and payments if needed." },
                ],
            },
        ],
        faqs: [
            { q: "How long does an MVP take?", a: "Typically 3–5 weeks from kickoff for a tightly scoped first version. Larger systems are split into stages." },
            { q: "Who owns the code?", a: "You do, once final payment is settled. The source sits in your repository and third-party services are in your accounts." },
            { q: "Can you work with the tools we already use?", a: "If a tool offers an API or export, usually yes. We check that during scoping, before quoting an integration." },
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
        seo: {
            title: "Business Automation Brisbane",
            description: "Business automation in Brisbane: turn PDFs, emails and spreadsheets into checked, traceable workflows with a human review step. Book a free call.",
            h1: "Business Automation for Brisbane Teams",
        },
        benefits: ["Less time re-typing information between systems.", "Uncertain items go to a person instead of being guessed.", "Every automated decision can be traced."],
        local: { title: "Starting with your real process", text: "For Brisbane businesses, we start from sample documents and the way your team works now, then agree what to automate and what stays with a person." },
        related: ["mvp-saas-engineering", "ai-receptionist"],
        caseStudies: ["provider-shield"],
        sections: [
            {
                title: "Where automation pays off",
                intro: "Good candidates are repetitive, follow rules and can be checked by a person.",
                items: [
                    { title: "Replacing spreadsheet workflows", text: "A shared spreadsheet has become the system: copies drift, formulas break and nobody knows who changed what.", delivers: "A small web app with a database, validation, user roles and a change history." },
                    { title: "Document processing", text: "Staff open PDFs and emails and re-type details into another system.", delivers: "Intake and extraction with a review screen for anything uncertain." },
                    { title: "Completeness and consistency checks", text: "Missing signatures, dates or fields are found late.", delivers: "Rules that flag gaps as documents arrive, with a person deciding what to do." },
                    { title: "Operations dashboards", text: "You only learn that work is stuck when someone complains.", delivers: "A queue showing what is waiting, on whom and since when." },
                    { title: "Connecting systems", text: "Data is exported from one tool and imported into another by hand.", delivers: "An integration that runs on a schedule or on each event and records failures." },
                ],
            },
        ],
        faqs: [
            { q: "Will AI make decisions on its own?", a: "Not for anything uncertain. Those items go to a person to check, and automated decisions are logged." },
            { q: "What do you need to scope it?", a: "A walk-through of the current process and some sample documents with sensitive details removed." },
            { q: "How long does it take?", a: "It depends on complexity; typically 2–4 weeks. We confirm after seeing the samples." },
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
        seo: {
            title: "AI App Rescue: Fix Lovable, Bolt & Cursor Apps",
            description: "Brisbane studio that fixes AI-built prototypes: security, database and architecture work so a Lovable, Bolt or Cursor app is ready for real users.",
            h1: "Fix your Lovable, Bolt or Cursor app before launch",
        },
        benefits: ["Know what is risky before real users find it.", "Keep the work you have already done where it is sound.", "Get a written map of how the app is put together."],
        local: { title: "Brisbane-based review", text: "Our Brisbane studio reviews the code, database and deployment, ranks the problems by risk and fixes the worst first." },
        related: ["mvp-saas-engineering"],
        caseStudies: [],
        sections: [
            {
                title: "Problems we are asked about",
                intro: "Apps built with AI coding tools often demo well and then fail in one of these places.",
                items: [
                    { title: "Authentication and access", text: "Users can see each other's data, admin pages open without a proper check, or logins break." },
                    { title: "Database reliability", text: "No migrations, duplicated or missing records, slow queries or no tested backup." },
                    { title: "Payment integrations", text: "Payments succeed but access is not granted, webhooks are not verified or subscriptions get out of step." },
                    { title: "Security", text: "Secret keys in the browser or repository, unvalidated input or open API routes." },
                    { title: "Deployment", text: "It runs in the builder but not on your own hosting, or each release breaks something." },
                    { title: "Bugs and unfinished features", text: "Buttons that do nothing, half-built flows and fixes that create new faults." },
                ],
            },
            {
                title: "Before you launch: six things to check",
                intro: "You can check most of these yourself. If one fails, fix it before real users sign up.",
                items: [
                    { title: "Secret keys", text: "No service-role, payment or AI provider keys in the browser code or the repository. A key that has leaked needs replacing, not just removing." },
                    { title: "Access rules", text: "Sign in as two different test users and try to open each other's records. With Supabase, check row level security is on for every table." },
                    { title: "Admin pages and API routes", text: "Open them while signed out. They should refuse, on the server and not only in the menu." },
                    { title: "Payments", text: "Webhook signatures are checked, and access changes when a payment fails or is refunded." },
                    { title: "Abuse limits", text: "Anything that sends email, calls an AI model or costs money has a limit." },
                    { title: "Backups", text: "You know how to restore the database, and you have tried it once." },
                ],
            },
            {
                title: "Initial technical assessment",
                intro: "A proposed first step before any rebuild. The fee and exact scope are agreed in writing before work starts.",
                items: [
                    { title: "What we look at", text: "Repository, data model, authentication and access rules, payment flow if there is one, secrets handling, dependencies and deployment." },
                    { title: "What you get", text: "A written findings list ranked by risk, what to fix first, what can stay and an estimate for the fixes." },
                    { title: "What it does not include", text: "Fixing the issues, a formal penetration test or a compliance certification." },
                    { title: "What we need from you", text: "Read access to the code, a description of what the app should do and a test login. Please don't send live passwords or keys by email." },
                ],
            },
        ],
        faqs: [
            { q: "Is my Lovable, Bolt or Cursor app safe to launch?", a: "It depends on what was generated, not on the tool. Check secret keys, access rules between users, admin routes, payment webhooks and backups first." },
            { q: "Do you need to rebuild it from scratch?", a: "Not by default. The assessment is there to separate what is sound from what needs replacing." },
            { q: "Which tools' projects do you take on?", a: "Projects started with Lovable, Bolt, Cursor and similar. What matters is access to the source code." },
            { q: "Can you look at it if it is already live?", a: "Yes. Tell us it is live so risky issues are looked at first and nothing is changed on production without your approval." },
        ],
        process: [
            { title: "Discovery & Design", text: "Review the code, database and deployment. Rank issues by risk." },
            { title: "Build & Test", text: "Fix the highest-risk issues first, test, then restructure what blocks growth." },
            { title: "Launch & Support", text: "Deploy the hardened version, hand over a clear map of the codebase, and stay on for support." },
        ],
    },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
