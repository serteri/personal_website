// Single source of truth for the main navigation (desktop + mobile).
export const NAV_LINKS = [
    { label: 'Services', href: '/what-we-do' },
    { label: 'Our Work', href: '/#work' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
] as const

// Shown under "Services" in both menus, in this order.
export const SERVICE_LINKS = [
    { label: 'Web Design & Development', href: '/services/conversion-websites', description: 'Fast, mobile-first sites built to win enquiries' },
    { label: 'AI Phone Receptionists', href: '/ai-receptionist', description: 'Set up and managed for you, for calls you miss' },
    { label: 'AI App Rescue & Repair', href: '/services/ai-app-rescue', description: 'Make AI-built prototypes safe for real users' },
    { label: 'Business Workflow Automation', href: '/services/document-workflow-automation', description: 'Replace manual paperwork and repetitive admin' },
    { label: 'Custom Software & Web Apps', href: '/services/mvp-saas-engineering', description: 'Web apps with accounts, payments and databases' },
] as const

export const NAV_CTA = { label: 'Book a Call', href: '/booking' } as const
