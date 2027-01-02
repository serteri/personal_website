import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { isAdmin } from "@/lib/demoInvites";
import { AdminLogout } from "@/components/AdminInvites";
import { ELIGIBILITY, SERVICES, STAGES, type ServiceId, type Stage } from "@/lib/prospects/core";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sales Prospects | Admin", robots: { index: false, follow: false } };

const PAGE = 50;
const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600";
const card = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const fmtDay = (d: Date) => d.toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "short", year: "numeric" });

const SORTS: Record<string, { label: string; orderBy: Prisma.ProspectOrderByWithRelationInput[] }> = {
  recent: { label: "Newest research", orderBy: [{ researchedAt: "desc" }] },
  score: { label: "Highest score", orderBy: [{ opportunityScore: { sort: "desc", nulls: "last" } }, { researchedAt: "desc" }] },
  name: { label: "Company A–Z", orderBy: [{ companyName: "asc" }] },
};

type Query = { q?: string; category?: string; stage?: string; eligibility?: string; service?: string; sort?: string; page?: string };

export default async function ProspectsPage({ searchParams }: { searchParams: Promise<Query> }) {
  if (!(await isAdmin())) redirect("/admin");
  const raw = await searchParams;
  const one = (v: unknown) => (typeof v === "string" ? v.slice(0, 100) : "");
  const f = { q: one(raw.q).trim(), category: one(raw.category), stage: one(raw.stage), eligibility: one(raw.eligibility), service: one(raw.service), sort: one(raw.sort) in SORTS ? one(raw.sort) : "recent" };
  const page = Math.max(1, Math.floor(Number(one(raw.page))) || 1);

  const where: Prisma.ProspectWhereInput = {
    ...(f.category && { category: f.category }),
    ...(f.stage && { stage: f.stage }),
    ...(f.eligibility && { eligibility: f.eligibility }),
    ...(f.service && { bestFitService: f.service }),
    ...(f.q && {
      OR: (["companyName", "website", "industry", "location", "email", "contactName"] as const).map((k) => ({ [k]: { contains: f.q, mode: "insensitive" as const } })),
    }),
  };

  const [rows, matched, byStage, byCategory, awaiting, lastRun] = await Promise.all([
    prisma.prospect.findMany({ where, orderBy: SORTS[f.sort].orderBy, skip: (page - 1) * PAGE, take: PAGE }),
    prisma.prospect.count({ where }),
    prisma.prospect.groupBy({ by: ["stage"], _count: { _all: true } }),
    prisma.prospect.groupBy({ by: ["category"], _count: { _all: true } }),
    prisma.prospect.count({ where: { eligibility: "HOLD", doNotContact: false, draftBody: { not: null } } }),
    prisma.researchRun.findFirst({ orderBy: { createdAt: "desc" } }),
  ]);
  const total = byStage.reduce((n, s) => n + s._count._all, 0);
  const stageCount = (s: string) => byStage.find((x) => x.stage === s)?._count._all ?? 0;
  const catCount = (c: string) => byCategory.find((x) => x.category === c)?._count._all ?? 0;
  const href = (changes: Record<string, string | number>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, page, ...changes })) if (v && !(k === "page" && v === 1)) p.set(k, String(v));
    return `/admin/prospects?${p}`;
  };

  const select = (name: keyof typeof f, label: string, options: [string, string][], all?: string) => (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <select name={name} defaultValue={f[name]} className={`${field} mt-1`}>
        {all && <option value="">{all}</option>}
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );

  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales prospects</h1>
          <div className="flex items-center gap-2">
            <a href="/admin" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400">Dashboard</a>
            <AdminLogout />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Prospects", total],
            ["Category A / B", `${catCount("A")} / ${catCount("B")}`],
            ["Drafts awaiting review", awaiting],
            ["Won", stageCount("WON")],
          ].map(([label, value]) => (
            <div key={label} className={card}>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
            </div>
          ))}
        </div>

        <div className={card}>
          <h2 className="text-sm font-semibold text-slate-900">Pipeline</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(STAGES) as Stage[]).map((s) => (
              <Link key={s} href={href({ stage: f.stage === s ? "" : s, page: 1 })} className={`rounded-full border px-3 py-1 text-xs font-semibold ${f.stage === s ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700"}`}>
                {STAGES[s]} · {stageCount(s)}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {lastRun
              ? `Last import ${fmtDay(lastRun.createdAt)} (run ${lastRun.runId}). Model cost: ${lastRun.modelCostUsd == null ? "not reported" : `US$${lastRun.modelCostUsd.toFixed(2)}`}; search cost: ${lastRun.searchCostUsd == null ? "not reported" : `US$${lastRun.searchCostUsd.toFixed(2)}`}.`
              : "No research has been imported yet."}
          </p>
        </div>

        <form method="get" className={`${card} grid gap-3 sm:grid-cols-2 lg:grid-cols-6`}>
          <label className="block text-xs font-semibold text-slate-600 sm:col-span-2">
            Search
            <input name="q" defaultValue={f.q} placeholder="Company, website, location, email…" className={`${field} mt-1`} />
          </label>
          {select("category", "Category", ["A", "B", "C", "D"].map((c) => [c, c]), "All")}
          {select("stage", "Stage", Object.entries(STAGES), "All")}
          {select("eligibility", "Outreach", Object.entries(ELIGIBILITY), "All")}
          {select("service", "Best-fit service", Object.entries(SERVICES), "All")}
          {select("sort", "Sort", Object.entries(SORTS).map(([k, v]) => [k, v.label]))}
          <div className="flex items-end gap-2">
            <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white">Filter</button>
            <Link href="/admin/prospects" className="py-2 text-sm font-semibold text-slate-500">Clear</Link>
          </div>
        </form>

        <div className={card}>
          <h2 className="text-sm font-semibold text-slate-900">{matched} matching</h2>
          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Nothing to show.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {rows.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/prospects/${p.id}`} className="grid gap-2 py-3 hover:bg-slate-50 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_auto] md:items-center md:gap-4">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-900">{p.companyName}</div>
                      <div className="truncate text-xs text-slate-500">{[p.industry, p.location].filter(Boolean).join(" · ") || "Industry and location not recorded"}</div>
                    </div>
                    <div className="min-w-0 text-xs text-slate-600">
                      <div className="truncate">{p.bestFitService ? SERVICES[p.bestFitService as ServiceId] : "Not assessed"}</div>
                      <div className="truncate text-slate-500">Researched {fmtDay(p.researchedAt)}</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-xs font-semibold md:justify-end">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">{p.category ?? "–"}{p.opportunityScore != null && ` · ${p.opportunityScore}`}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">{STAGES[p.stage as Stage] ?? p.stage}</span>
                      <span className={`rounded-full px-2.5 py-0.5 ${p.doNotContact || p.eligibility === "REJECTED" ? "bg-red-50 text-red-700" : p.eligibility === "APPROVED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                        {p.doNotContact ? "Do not contact" : ELIGIBILITY[p.eligibility as keyof typeof ELIGIBILITY]}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {matched > PAGE && (
            <div className="mt-4 flex items-center justify-between text-sm font-semibold text-slate-700">
              {page > 1 ? <Link href={href({ page: page - 1 })}>← Previous</Link> : <span />}
              <span className="text-slate-500">Page {page} of {Math.ceil(matched / PAGE)}</span>
              {page * PAGE < matched ? <Link href={href({ page: page + 1 })}>Next →</Link> : <span />}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
