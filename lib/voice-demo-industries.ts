// Industries supported by the outbound voice-demo invites. Each one has its own fictional business, agent persona,
// sample-call hint and (optionally) its own Retell agent. Public copy lives here so the admin form, the public
// demo page and the Retell call all read from the same place.

export type IndustryKey = 'plumbing' | 'dental' | 'hvac' | 'general'

export interface IndustryConfig {
    key: IndustryKey
    label: string
    fictionalBusiness: string
    agentName: string
    promptHint: string
    /** Env var holding this industry's Retell agent ID (optional: falls back to the default agent). */
    agentEnvVar: string
}

export const DEFAULT_INDUSTRY: IndustryKey = 'plumbing'

/** The existing default Retell agent (the original plumbing demo). Used whenever an industry has no agent of its own. */
export const DEFAULT_AGENT_ENV_VAR = 'RETELL_PLUMBING_AGENT_ID'

export const INDUSTRIES: Record<IndustryKey, IndustryConfig> = {
    plumbing: {
        key: 'plumbing',
        label: 'Plumbing',
        fictionalBusiness: 'Brisbane Flow Plumbing',
        agentName: 'Sam',
        promptHint: 'Try reporting a burst pipe in Newstead or asking about after-hours availability.',
        agentEnvVar: 'RETELL_AGENT_ID_PLUMBING',
    },
    dental: {
        key: 'dental',
        label: 'Dental Clinic',
        fictionalBusiness: 'Albion Smile Dental',
        agentName: 'Chloe',
        promptHint: 'Try booking a routine check-up, asking about private health funds, or reporting an urgent toothache.',
        agentEnvVar: 'RETELL_AGENT_ID_DENTAL',
    },
    hvac: {
        key: 'hvac',
        label: 'HVAC / Electrical',
        fictionalBusiness: 'Brisbane Air & Electrical',
        agentName: 'Sam',
        promptHint: 'Try reporting an AC breakdown during a heatwave or requesting a quote.',
        agentEnvVar: 'RETELL_AGENT_ID_HVAC',
    },
    general: {
        key: 'general',
        label: 'Other / General Business',
        fictionalBusiness: 'Brisbane Local Services',
        agentName: 'Alex',
        promptHint: 'Try asking about opening hours, booking an appointment, or requesting a callback.',
        agentEnvVar: 'RETELL_AGENT_ID_GENERAL',
    },
}

export const INDUSTRY_KEYS = Object.keys(INDUSTRIES) as [IndustryKey, ...IndustryKey[]]

export const isIndustryKey = (v: unknown): v is IndustryKey => typeof v === 'string' && v in INDUSTRIES

/** Safe lookup: unknown, missing or legacy values resolve to the plumbing config so old invites keep working. */
export function getIndustry(key?: string | null): IndustryConfig {
    return isIndustryKey(key) ? INDUSTRIES[key] : INDUSTRIES[DEFAULT_INDUSTRY]
}

/** Server-only: the Retell agent for an industry (its own env var, else the default agent). Undefined if neither is set. */
export function resolveAgentId(key?: string | null): string | undefined {
    const cfg = getIndustry(key)
    return process.env[cfg.agentEnvVar]?.trim() || process.env[DEFAULT_AGENT_ENV_VAR]?.trim() || undefined
}
