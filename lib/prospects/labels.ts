// Labels shared with client components (no server-only imports).
export const STAGES = {
    RESEARCHED: 'Researched',
    QUALIFIED: 'Qualified',
    DRAFT_PREPARED: 'Draft prepared',
    AWAITING_REVIEW: 'Awaiting consent review',
    APPROVED_FOR_SENDING: 'Approved for manual sending',
    CONTACTED: 'Contacted',
    REPLIED: 'Replied',
    MEETING_BOOKED: 'Meeting booked',
    PROPOSAL_SENT: 'Proposal sent',
    WON: 'Won',
    LOST: 'Lost',
    DO_NOT_CONTACT: 'Do not contact',
} as const;
export type Stage = keyof typeof STAGES;

export const ELIGIBILITY = { HOLD: 'HOLD', APPROVED: 'Approved', REJECTED: 'Rejected' } as const;
export const CONSENT_BASES = {
    EXPRESS: 'Express consent',
    EXISTING_RELATIONSHIP: 'Existing business relationship',
    INFERRED: 'Inferred consent (published business address, relevant role)',
} as const;
