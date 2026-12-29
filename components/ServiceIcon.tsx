import { AppWindow, Code2, PhoneCall, Workflow, Wrench, type LucideIcon } from 'lucide-react';
import { SERVICE_LINKS } from '@/lib/navLinks';

type Href = (typeof SERVICE_LINKS)[number]['href'];

const ICONS: Record<Href, LucideIcon> = {
    '/services/conversion-websites': AppWindow,
    '/ai-receptionist': PhoneCall,
    '/services/ai-app-rescue': Wrench,
    '/services/document-workflow-automation': Workflow,
    '/services/mvp-saas-engineering': Code2,
};

export default function ServiceIcon({ href, active }: { href: Href; active: boolean }) {
    const Icon = ICONS[href];
    return (
        <span
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 motion-reduce:transition-none ${
                active ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'
            }`}
        >
            <Icon size={18} strokeWidth={1.75} />
        </span>
    );
}
