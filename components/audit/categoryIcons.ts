import { Accessibility, Gauge, HeartPulse, MessageSquare, Search, Smartphone } from 'lucide-react';
import type { Category } from '@/lib/audit/types';

export const CATEGORY_ICONS: Record<Category, typeof Gauge> = {
    performance: Gauge,
    seo: Search,
    mobile: Smartphone,
    accessibility: Accessibility,
    conversion: MessageSquare,
    health: HeartPulse,
};
