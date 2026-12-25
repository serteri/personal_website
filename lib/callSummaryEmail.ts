// Emails a client the summary of one answered call. Database and mail provider are passed in (see
// lib/callSummaryDeps.ts), so this file has no imports and is tested with fakes.
// Never log names, numbers, addresses, summaries or keys here: log the call id and a status only.

export interface CallSummaryInput {
    callId: string;
    to: string; // the client's account email
    businessName: string;
    callerNumber: string | null;
    durationSeconds: number;
    summary: string | null;
    isEmergency: boolean;
    analysis: Record<string, unknown>; // Retell post-call analysis fields; which exist depends on the agent's setup
    dashboardUrl: string;
}

export type DeliveryStatus = 'sent' | 'failed' | 'skipped';
export type Claim = 'claimed' | 'duplicate';

export type SendResult = { ok: true; providerId?: string } | { ok: false; retryable: boolean; reason: string };

export interface CallSummaryDeps {
    isVerified(email: string): Promise<boolean>;
    // Atomically takes the right to send for this call: at most one caller gets 'claimed' at a time.
    claim(callId: string): Promise<Claim>;
    finish(callId: string, status: DeliveryStatus, detail: { reason?: string; providerId?: string }): Promise<void>;
    send(message: { to: string; subject: string; html: string }, idempotencyKey: string): Promise<SendResult>;
    /** Called when a summary that should have gone out did not. Must not block. */
    report?(reason: string, retryable: boolean): void;
}

/** Reporting a failure must never change what happens to the call. */
function report(deps: CallSummaryDeps, reason: string, retryable: boolean) {
    try {
        deps.report?.(reason, retryable);
    } catch (error) {
        console.error('Call summary report failed:', { error: error instanceof Error ? error.name : 'unknown' });
    }
}

/** 'retry' means the webhook should answer with an error so Retell delivers the event again. */
export type Outcome = DeliveryStatus | 'duplicate' | 'retry';

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function field(analysis: Record<string, unknown>, ...names: string[]): string | null {
    for (const name of names) {
        const v = analysis[name];
        if (typeof v === 'string' && v.trim()) return v.trim().slice(0, 500);
    }
    return null;
}

export function buildCallSummaryEmail(c: CallSummaryInput): { subject: string; html: string } {
    const a = c.analysis;
    const urgency = c.isEmergency ? 'Urgent' : field(a, 'urgency');
    const callback = field(a, 'callback_number', 'phone_number') ?? c.callerNumber;
    const rows: [string, string | null][] = [
        ['Urgency', urgency],
        ['Caller', field(a, 'caller_name', 'name')],
        ['Callback number', callback],
        ['Suburb', field(a, 'suburb', 'address')],
        ['Job', field(a, 'job_description', 'issue')],
        ['Call length', `${Math.floor(c.durationSeconds / 60)}m ${c.durationSeconds % 60}s`],
    ];
    const table = rows
        .filter((r): r is [string, string] => r[1] !== null)
        .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#64748b;vertical-align:top">${k}</td><td style="padding:6px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
        .join('');
    const summary = c.summary?.trim();
    return {
        // No caller details in the subject: it shows on lock screens and in mail logs.
        subject: `${c.isEmergency ? 'URGENT: ' : ''}New call summary for ${c.businessName}`.replace(/[\r\n]+/g, ' ').slice(0, 200),
        html: `<p>Your AI receptionist answered a call for <strong>${escapeHtml(c.businessName)}</strong>.</p>
<table style="border-collapse:collapse">${table}</table>
<p style="margin-top:16px;color:#64748b">Summary</p>
<p style="white-space:pre-wrap">${summary ? escapeHtml(summary.slice(0, 5000)) : 'No summary was generated for this call. Please call the number back.'}</p>
<p><a href="${escapeHtml(c.dashboardUrl)}">Open your dashboard</a></p>`,
    };
}

/** Never throws. */
export async function sendCallSummaryEmail(input: CallSummaryInput, deps: CallSummaryDeps): Promise<Outcome> {
    let claimed = false;
    let accepted = false;
    try {
        const verified = await deps.isVerified(input.to);
        if ((await deps.claim(input.callId)) !== 'claimed') return 'duplicate';
        claimed = true;
        if (!verified) {
            report(deps, 'email_not_verified', false);
            await deps.finish(input.callId, 'skipped', { reason: 'email_not_verified' });
            return 'skipped';
        }
        const result = await deps.send({ to: input.to, ...buildCallSummaryEmail(input) }, `call-summary/${input.callId}`);
        if (result.ok) {
            accepted = true;
            // If this write fails the retry re-sends under the same idempotency key, which the provider drops.
            await deps.finish(input.callId, 'sent', { providerId: result.providerId });
            return 'sent';
        }
        report(deps, result.reason, result.retryable);
        await deps.finish(input.callId, 'failed', { reason: result.reason });
        console.error('Call summary email failed:', { callId: input.callId, reason: result.reason, retryable: result.retryable });
        return result.retryable ? 'retry' : 'failed';
    } catch (error) {
        console.error('Call summary email error:', { callId: input.callId, error: error instanceof Error ? error.name : 'unknown' });
        // An accepted email that could not be recorded is not a delivery failure, so it raises no alert.
        if (!accepted) report(deps, 'delivery_record_error', claimed);
        // Without a claim nothing was sent and nothing can de-duplicate (for example, the table is not migrated yet).
        return claimed ? 'retry' : 'failed';
    }
}
