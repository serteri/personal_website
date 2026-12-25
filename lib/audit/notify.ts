import { callSummaryDeps } from '@/lib/callSummaryDeps';
import type { Lead } from './service.ts';

const escape = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function notifyLead(lead: Lead, url: string) {
    const to = process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.NOTIFY_EMAIL?.trim();
    if (!to) throw new Error('no admin address');
    const wants = [lead.wantsReport && 'detailed report', lead.wantsAdvice && 'personalised recommendations', lead.wantsConsultation && 'free consultation'].filter(Boolean).join(', ');
    const rows = [['Name', lead.name], ['Email', lead.email], ['Phone', lead.phone ?? 'not given'], ['Website', url], ['Asked for', wants], ['Consent', lead.consentText]];
    const result = await callSummaryDeps.send(
        { to, subject: 'New website audit request', html: rows.map(([k, v]) => `<p><strong>${k}:</strong> ${escape(String(v))}</p>`).join('') },
        `audit-lead/${lead.runId}/${Date.now()}`
    );
    if (!result.ok) throw new Error(result.reason);
}
