import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { isAdmin } from "@/lib/demoInvites";
import { AdminLogout } from "@/components/AdminInvites";
import AdminProspectReview from "@/components/AdminProspectReview";
import { CONSENT_BASES, ELIGIBILITY, offerFingerprint, recipientOf, SERVICES, STAGES, type Evidence, type ServiceId, type Stage } from "@/lib/prospects/core";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Prospect | Admin", robots: { index: false, follow: false } };

const card = "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm";
const fmt = (d: Date) => d.toLocaleString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

type Assessment = {
  services?: { service: ServiceId; fit: string; notes: string | null }[];
  observations?: { text: string; sourceUrl: string | null; quote: string | null }[];
  assumptions?: string[];
};

const Source = ({ url }: { url: string }) => (
  <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-blue-600 hover:underline">{url}</a>
);

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap break-words text-slate-800">{value ?? <span className="text-slate-400">Not recorded</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ProspectPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const p = await prisma.prospect.findUnique({ where: { id }, include: { events: { orderBy: { createdAt: "desc" }, take: 100 } } });
  if (!p) notFound();

  const a = (p.assessment ?? {}) as Assessment;
  const ev = (p.outreachEvidence ?? null) as Evidence | null;
  const quality = p.draftQuality as { runner: { passed: boolean; notes: string | null } | null; issues: string[] } | null;
  const restrictions = ev?.restrictions;

  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link href="/admin/prospects" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← All prospects</Link>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900">{p.companyName}</h1>
            <p className="text-sm text-slate-600">
              {STAGES[p.stage as Stage] ?? p.stage} · Outreach: {p.doNotContact ? "Do not contact" : ELIGIBILITY[p.eligibility as keyof typeof ELIGIBILITY]}
            </p>
          </div>
          <AdminLogout />
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-6">
            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">Business</h2>
              <Facts rows={[
                ["Website", p.website && <Source url={p.website} />],
                ["Industry", p.industry],
                ["Location", p.location],
                ["Contact / role", [p.contactName, p.contactRole].filter(Boolean).join(" · ") || null],
                ["Public business email", p.email && (ev?.emailSourceUrl ? `${p.email} (source recorded)` : `${p.email} (source NOT recorded)`)],
                ["Phone", p.phone],
                ["Research date", fmt(p.researchedAt)],
                ["Discovery source", p.discoverySource],
              ]} />
            </section>

            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">Commercial assessment</h2>
              <Facts rows={[
                ["Category", p.category],
                ["Opportunity score", p.opportunityScore != null ? `${p.opportunityScore} / 100` : null],
                ["Evidence strength", p.evidenceStrength],
                ["Buying intent", p.buyingIntent],
                ["Best-fit service", p.bestFitService && SERVICES[p.bestFitService as ServiceId]],
                ["Recommended next action", p.nextAction],
                ["Proposed solution", p.proposedSolution],
              ]} />
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">All five services</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {(Object.keys(SERVICES) as ServiceId[]).map((s) => {
                  const hit = a.services?.find((x) => x.service === s);
                  return (
                    <li key={s}>
                      <span className="font-semibold text-slate-800">{SERVICES[s]}:</span>{" "}
                      <span className="text-slate-700">{hit ? hit.fit : "not assessed"}{hit?.notes && ` — ${hit.notes}`}</span>
                    </li>
                  );
                })}
              </ul>
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Observations and sources</h3>
              {a.observations?.length ? (
                <ul className="mt-2 space-y-3 text-sm">
                  {a.observations.map((o, i) => (
                    <li key={i} className="text-slate-800">
                      {o.text}
                      {o.quote && <blockquote className="mt-1 border-l-2 border-slate-300 pl-3 text-slate-600">“{o.quote}”</blockquote>}
                      <div className="text-xs">{o.sourceUrl ? <Source url={o.sourceUrl} /> : <span className="text-amber-700">No source recorded</span>}</div>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-slate-400">None recorded</p>}
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Unconfirmed assumptions</h3>
              {a.assumptions?.length ? (
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{a.assumptions.map((x, i) => <li key={i}>{x}</li>)}</ul>
              ) : <p className="mt-2 text-sm text-slate-400">None recorded</p>}
            </section>

            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">Outreach evidence</h2>
              <Facts rows={[
                ["Where the address is published", ev?.emailSourceUrl && <Source url={ev.emailSourceUrl} />],
                ["Recipient role", ev?.recipientRole],
                ["How the offer relates to that role", ev?.offerRelevance],
                ["Published restriction on unsolicited messages", restrictions?.found === true ? `YES: ${restrictions.detail ?? ""}` : restrictions?.found === false ? `None found${restrictions.detail ? `: ${restrictions.detail}` : ""}` : null],
                ["Existing relationship", ev?.existingRelationship],
                ["Express consent", ev?.expressConsent],
                ["Possible inferred consent", ev?.inferredConsentBasis],
              ]} />
              <p className="mt-3 text-xs text-slate-500">A publicly listed address is not consent on its own.</p>
            </section>

            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">Email draft</h2>
              <Facts rows={[
                ["Recipient", recipientOf(p)],
                ["Gmail draft", `${p.gmailStatus.replace(/_/g, " ").toLowerCase()} · ${p.eligibility === "APPROVED" ? "cleared to send manually" : "HOLD"}`],
                ["Quality check (runner)", quality?.runner ? `${quality.runner.passed ? "Passed" : "Failed"}${quality.runner.notes ? `: ${quality.runner.notes}` : ""}` : null],
                ["Quality check (panel)", quality ? (quality.issues.length ? quality.issues.join(" ") : "Passed") : null],
                ["Last updated", p.draftUpdatedAt && fmt(p.draftUpdatedAt)],
                ["Subject", p.draftSubject],
              ]} />
              {p.draftBody && <pre className="mt-4 whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-4 font-sans text-sm text-slate-800">{p.draftBody}</pre>}
              <p className="mt-3 text-xs text-slate-500">This panel never sends email. Send from Gmail yourself, after approval.</p>
            </section>
          </div>

          <div className="min-w-0 space-y-6">
            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">Owner review</h2>
              {p.reviewedAt && (
                <p className="mt-2 text-xs text-slate-600">
                  Last review {fmt(p.reviewedAt)}
                  {p.eligibility === "APPROVED" && p.consentBasis && ` · ${CONSENT_BASES[p.consentBasis as keyof typeof CONSENT_BASES]}`}
                  {p.reviewNotes && <span className="mt-1 block whitespace-pre-wrap">{p.reviewNotes}</span>}
                </p>
              )}
              <AdminProspectReview key={p.updatedAt.getTime()} id={p.id} stage={p.stage} doNotContact={p.doNotContact} fingerprint={offerFingerprint(p)} />
            </section>
            <section className={card}>
              <h2 className="text-sm font-semibold text-slate-900">History</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {p.events.map((e) => {
                  const d = e.data as { notes?: string; assessment?: { category?: string } | null } | null;
                  return (
                    <li key={e.id}>
                      <div className="text-xs text-slate-500">{fmt(e.createdAt)} · {e.type}</div>
                      <div className="break-words text-slate-800">{e.summary}</div>
                      {d?.assessment?.category && <div className="text-xs text-slate-500">Category then: {d.assessment.category}</div>}
                      {d?.notes && <div className="whitespace-pre-wrap text-xs text-slate-600">{d.notes}</div>}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
