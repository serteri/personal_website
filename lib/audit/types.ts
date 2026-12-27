// Shared audit schema. Everything in lib/audit is plain TypeScript (no Next.js), so other tools can reuse it.
export type Category = 'performance' | 'seo' | 'mobile' | 'accessibility' | 'conversion' | 'health';
export type Severity = 'high' | 'medium' | 'low';

export const CATEGORY_LABELS: Record<Category, string> = {
    performance: 'Performance',
    seo: 'Technical SEO',
    mobile: 'Mobile usability',
    accessibility: 'Accessibility',
    conversion: 'Customer conversion',
    health: 'Technical health',
};

export interface Finding {
    id: string;
    category: Category;
    severity: Severity;
    kind: 'confirmed' | 'recommendation'; // observed fact, or our advice on something observed
    title: string;
    evidence: string;
    why: string;
    fix: string;
}

export interface NotChecked {
    category: Category;
    check: string;
    reason: string;
}

export interface AuditReport {
    schemaVersion: 1;
    auditedAt: string;
    url: string; // final address, without query or fragment
    partial: boolean;
    scores: { id: 'performance' | 'accessibility' | 'seo' | 'best-practices'; label: string; score: number }[]; // Lighthouse lab scores only
    metrics: { label: string; value: string }[];
    findings: Finding[];
    notChecked: NotChecked[];
    pagesChecked: number;
    linksChecked: number;
    aiSummary?: string;
}
