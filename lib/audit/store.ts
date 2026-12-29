import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { limit as alerts } from '@/lib/limits';
import { SITE } from '../limit';
import { after } from 'next/server';
import { haiku, summarise } from './ai.ts';
import { runAudit } from './engine.ts';
import { pageSpeed } from './pagespeed.ts';
import type { AuditStore, Deps, Lead } from './service.ts';
import { verifyTurnstile } from './turnstile.ts';
import type { AuditReport } from './types.ts';

export const auditEnabled = () => process.env.WEBSITE_AUDIT_ENABLED?.trim() === 'true';

const positive = (v: string | undefined, fallback: number) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : fallback);
const duplicate = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';

const toRun = (r: { id: string; status: string; report: Prisma.JsonValue; createdAt: Date }) => ({
    id: r.id,
    status: r.status as 'running' | 'complete' | 'partial' | 'failed',
    report: (r.report as unknown as AuditReport) ?? null,
    createdAt: r.createdAt,
});

export const store: AuditStore = {
    async findCached(urlKey, since) {
        const row = await prisma.auditRun.findFirst({ where: { urlKey, status: 'complete', createdAt: { gte: since } }, orderBy: { createdAt: 'desc' }, select: { id: true } });
        return row?.id ?? null;
    },
    async findActive(urlKey) {
        const row = await prisma.auditRun.findUnique({ where: { activeKey: urlKey } });
        return row ? toRun(row) : null;
    },
    async create(urlKey) {
        const id = randomBytes(16).toString('base64url');
        try {
            await prisma.auditRun.create({ data: { id, urlKey, activeKey: urlKey } });
            return { id, created: true };
        } catch (error) {
            const row = duplicate(error) ? await prisma.auditRun.findUnique({ where: { activeKey: urlKey }, select: { id: true } }) : null;
            if (!row) throw error;
            return { id: row.id, created: false };
        }
    },
    async finish(id, status, report) {
        await prisma.auditRun.update({
            where: { id },
            data: { status, activeKey: null, finishedAt: new Date(), report: report ? (report as unknown as Prisma.InputJsonValue) : Prisma.DbNull },
        });
    },
    async get(id) {
        const row = await prisma.auditRun.findUnique({ where: { id } });
        return row ? toRun(row) : null;
    },
    async hit(key, day, limit) {
        // One statement, so concurrent requests on different servers cannot both take the last place.
        const rows = await prisma.$queryRaw<{ count: number }[]>`
            INSERT INTO "AuditCounter" ("key", "day", "count") VALUES (${key}, ${day}, 1)
            ON CONFLICT ("key", "day") DO UPDATE SET "count" = "AuditCounter"."count" + 1 WHERE "AuditCounter"."count" < ${limit}
            RETURNING "count"`;
        // Site-wide audit quotas get the same 80% alert as everything else.
        if (key.endsWith('global') && rows.length === 1) await alerts.watch(`audit.${key}`, SITE, rows[0].count, limit, day);
        return rows.length === 1;
    },
    async addLead(lead: Lead) {
        await prisma.auditLead.create({ data: lead });
    },
    async cleanup(now) {
        const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
        // The privacy policy promises 30 days for results and two days for the scrambled IP address. This runs daily,
        // so results go at 29 days, and only today's counters are kept (yesterday's are not needed for any limit).
        await prisma.auditRun.deleteMany({ where: { createdAt: { lt: ago(29) } } });
        await prisma.auditCounter.deleteMany({ where: { day: { lt: now.toISOString().slice(0, 10) } } });
    },
};

export function deps(): Deps {
    const salt = process.env.AUDIT_IP_SALT?.trim() || process.env.AUTH_SECRET || 'altiq-audit';
    return {
        store,
        limits: {
            perIpDaily: positive(process.env.AUDIT_IP_DAILY_LIMIT, 5),
            globalDaily: positive(process.env.AUDIT_DAILY_LIMIT, 200),
            cacheHours: positive(process.env.AUDIT_CACHE_HOURS, 24),
        },
        verifyBot: (token, ip) => verifyTurnstile(token, ip, process.env),
        hashIp: (ip) => createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32),
        async run(target) {
            const report = await runAudit(target, { pageSpeed: pageSpeed(process.env.PAGESPEED_API_KEY?.trim()) });
            const key = process.env.ANTHROPIC_API_KEY?.trim();
            if (process.env.AUDIT_AI_ENABLED?.trim() === 'true' && key) report.aiSummary = await summarise(report, haiku(key));
            return report;
        },
        schedule: (work) => after(work),
        now: () => new Date(),
    };
}
