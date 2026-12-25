// Single source of truth for the main navigation (desktop + mobile).
export const NAV_LINKS = [
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/what-we-do' },
    { label: 'AI Receptionist', href: '/ai-receptionist', highlight: true },
    { label: 'Contact', href: '/contact' },
] as const

// Shown under "Services" in both menus.
export const SERVICE_LINKS = [
    { label: 'Web Design & Website Development', href: '/services/conversion-websites' },
    { label: 'AI Voice & Receptionist', href: '/ai-receptionist' },
    { label: 'Custom Software & Web Apps', href: '/services/mvp-saas-engineering' },
    { label: 'Document & Workflow Automation', href: '/services/document-workflow-automation' },
    { label: 'AI-App Rescue & Hardening', href: '/services/ai-app-rescue' },
] as const

export const NAV_CTA = { label: 'Book a Call', href: '/booking' } as const
