import type { Metadata } from "next";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { callLimit, inviteLink, isAdmin } from "@/lib/demoInvites";
import { getIndustry } from "@/lib/voice-demo-industries";
import { AdminLogout, CallsCell, CreateInviteForm, InviteActions } from "@/components/AdminInvites";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo Invites | Admin", robots: { index: false, follow: false } };

const fmtDay = (d: Date) => d.toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "short", year: "numeric" });
const fmt = (d: Date) => d.toLocaleString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function InvitesPage() {
  if (!(await isAdmin())) redirect("/admin");

  const invites = await prisma.demoInvite.findMany({ orderBy: { createdAt: "desc" }, take: 500 });

  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Voice demo invites</h1>
          <div className="flex items-center gap-2">
            <a href="/admin/widgets" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400">Widgets</a>
            <a href="/admin" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400">Dashboard</a>
            <AdminLogout />
          </div>
        </div>

        <CreateInviteForm />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">All invites ({invites.length})</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Business</th>
                  <th className="pb-2 pr-4 font-semibold">Contact</th>
                  <th className="pb-2 pr-4 font-semibold">Source &amp; status</th>
                  <th className="pb-2 pr-4 font-semibold">Calls</th>
                  <th className="pb-2 pr-4 font-semibold">Timeline</th>
                  <th className="pb-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {invites.map((i) => {
                  const status = i.callsUsed > 0 ? "Called" : i.openedAt ? "Opened" : "Not Opened";
                  const expired = Boolean(i.expiresAt && i.expiresAt.getTime() <= Date.now());
                  return (
                    <tr key={i.id}>
                      <td className="max-w-[220px] py-3 pr-4">
                        <div className="font-bold text-slate-900">{i.businessName}</div>
                        {i.notes && <div className="mt-0.5 text-xs text-slate-500">{i.notes}</div>}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {i.contactName && <div>{i.contactName}</div>}
                        <div className="text-slate-500">{i.email}</div>
                        {i.phone && (
                          <a href={`tel:${i.phone.replace(/[^\d+]/g, "")}`} className="text-blue-600 hover:underline">
                            {i.phone}
                          </a>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {i.source === "inbound_form" ? "Inbound" : "Outbound"}
                          </span>
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">{getIndustry(i.industry).label}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              status === "Called" ? "bg-emerald-50 text-emerald-700" : status === "Opened" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {status}
                          </span>
                          {expired && <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">Expired</span>}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <CallsCell used={i.callsUsed} max={callLimit(i)} />
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-xs leading-relaxed text-slate-600">
                        <div>Created: {fmt(i.createdAt)}</div>
                        {i.openedAt && <div>Opened: {fmt(i.openedAt)}</div>}
                        {i.lastCalledAt && <div>Last call: {fmt(i.lastCalledAt)}</div>}
                        <div>Expires: {i.expiresAt ? fmtDay(i.expiresAt) : "never"}</div>
                      </td>
                      <td className="py-3">
                        <InviteActions id={i.id} link={inviteLink(i.token)} businessName={i.businessName} notes={i.notes} phone={i.phone} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
