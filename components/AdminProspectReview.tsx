"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CONSENT_BASES, STAGES } from "@/lib/prospects/labels";

const input = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600";
const btn = "rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-400 disabled:opacity-60";

export default function AdminProspectReview({ id, stage, doNotContact, fingerprint }: { id: string; stage: string; doNotContact: boolean; fingerprint: string }) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [basis, setBasis] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(body: Record<string, string>) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, ...body }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setError(data?.error || "Could not save.");
    setNotes("");
    router.refresh();
  }

  return (
    <div className="mt-3 space-y-3">
      <label className="block text-xs font-semibold text-slate-600">
        Notes
        <textarea rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${input} mt-1`} />
      </label>
      {doNotContact ? (
        <button type="button" disabled={busy} className={btn} onClick={() => send({ action: "lift_dnc" })}>Remove Do Not Contact (note required)</button>
      ) : (
        <>
          <label className="block text-xs font-semibold text-slate-600">
            Actual consent basis
            <select value={basis} onChange={(e) => setBasis(e.target.value)} className={`${input} mt-1`}>
              <option value="">Choose…</option>
              {Object.entries(CONSENT_BASES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy || !basis || !notes.trim()} className={`${btn} border-emerald-300 text-emerald-700`} onClick={() => send({ action: "approve", consentBasis: basis, fingerprint })}>Approve outreach</button>
            <button type="button" disabled={busy} className={btn} onClick={() => send({ action: "hold" })}>Keep on HOLD</button>
            <button type="button" disabled={busy} className={btn} onClick={() => send({ action: "reject" })}>Reject</button>
            <button
              type="button"
              disabled={busy}
              className={`${btn} border-red-300 text-red-700`}
              onClick={() => window.confirm("Mark this business Do Not Contact? No further drafts will be accepted for it.") && send({ action: "dnc" })}
            >
              Do Not Contact
            </button>
          </div>
          <label className="block text-xs font-semibold text-slate-600">
            Pipeline stage
            <select value={stage} disabled={busy} onChange={(e) => (e.target.value !== "DO_NOT_CONTACT" || window.confirm("Mark Do Not Contact?")) && send({ action: "stage", stage: e.target.value })} className={`${input} mt-1`}>
              {Object.entries(STAGES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
