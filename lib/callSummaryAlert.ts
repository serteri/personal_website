// Tells the administrator that a call summary email did not go out. One alert per call.
// Carries the call id, a reason code and a time only: never anything about the caller or the client.
// No imports, so it is tested with fakes (see lib/callSummaryDeps.ts for the real ones).

export interface SummaryAlert {
    callId: string;
    reason: string; // a fixed code such as http_422 or email_not_verified
    retryable: boolean;
    at: Date;
}

export interface AlertDeps {
    /** True if this call has not been alerted yet. */
    claim(callId: string): Promise<boolean>;
    release(callId: string): Promise<void>;
    send(message: { to: string; subject: string; html: string }, idempotencyKey: string): Promise<{ ok: boolean; reason?: string }>;
}

export type AlertOutcome = 'sent' | 'duplicate' | 'failed' | 'unconfigured';

// Call ids and reason codes are plain tokens; anything else is stripped rather than put in an email.
const token = (v: string) => v.replace(/[^A-Za-z0-9_./-]/g, '').slice(0, 100);

export function buildSummaryAlert(a: SummaryAlert): { subject: string; html: string } {
    const next = a.retryable
        ? 'This looks temporary. It is retried if Retell redelivers the event, so check the delivery status before acting.'
        : 'It will not be retried. Check the call on the client dashboard and contact the client if needed.';
    return {
        subject: `Call summary email not sent (${token(a.reason)})`,
        html: `<p>A call summary email was not sent.</p>
<p>Call ID: <strong>${token(a.callId)}</strong><br>Reason: <strong>${token(a.reason)}</strong><br>Time (UTC): ${a.at.toISOString()}</p>
<p>${next}</p>`,
    };
}

/** Never throws. */
export async function alertAdmin(alert: SummaryAlert, to: string | undefined, deps: AlertDeps): Promise<AlertOutcome> {
    const callId = token(alert.callId);
    const log = (outcome: string) => console.error('Call summary alert not sent:', { callId, reason: token(alert.reason), outcome });
    try {
        if (!to) {
            log('no_admin_address');
            return 'unconfigured';
        }
        // If the alert record cannot be written (database down, table not migrated) still alert:
        // the provider's idempotency key then stops repeats.
        const fresh = await deps.claim(alert.callId).catch(() => true);
        if (!fresh) return 'duplicate';
        const result = await deps.send({ to, ...buildSummaryAlert(alert) }, `call-summary-alert/${callId}`);
        if (result.ok) return 'sent';
        log(result.reason ?? 'send_failed');
        await deps.release(alert.callId); // a later webhook for this call may try again
        return 'failed';
    } catch (error) {
        log(error instanceof Error ? error.name : 'unknown');
        return 'failed';
    }
}
