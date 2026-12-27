// Optional plain-English summary from Claude Haiku. Off unless AUDIT_AI_ENABLED=true. The model receives only our own
// finding titles and severities: no text from the audited site, so that site cannot instruct it.
import Anthropic from '@anthropic-ai/sdk';
import type { AuditReport } from './types.ts';

export async function summarise(report: AuditReport, client: Pick<Anthropic, 'messages'>): Promise<string | undefined> {
    // Lighthouse titles can quote the audited page, so only our own checks are sent.
    const lines = report.findings.filter((f) => !f.id.startsWith('lh-')).slice(0, 15).map((f) => `- [${f.severity}] ${f.title}`);
    if (!lines.length) return undefined;
    try {
        const message = await client.messages.create({
            model: 'claude-haiku-5-5',
            max_tokens: 2000,
            output_config: { effort: 'low' },
            system: 'You summarise a website audit for a small business owner in Australia. In under 90 words, say which of the listed issues to fix first and why. Mention only the listed issues. No promises, figures, rankings or revenue claims. Plain text.',
            messages: [{ role: 'user', content: lines.join('\n') }],
        });
        // A refusal or a cut-off answer is dropped: the report is complete without it.
        if (message.stop_reason !== 'end_turn') return undefined;
        return message.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('').trim().slice(0, 800) || undefined;
    } catch {
        return undefined;
    }
}

export const haiku = (apiKey: string) => new Anthropic({ apiKey, timeout: 10_000, maxRetries: 0 });
