// Single source of truth for the main navigation (desktop + mobile).
export const NAV_LINKS = [
    { label: 'About', href: '/about' },
    { label: 'What We Do', href: '/what-we-do' },
    { label: 'AI Receptionist', href: '/ai-receptionist', highlight: true },
    { label: 'Contact', href: '/contact' },
] as const

export const NAV_CTA = { label: 'Book a Call', href: '/booking' } as const
