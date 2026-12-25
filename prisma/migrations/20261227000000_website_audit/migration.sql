-- CreateTable: audit results. Serves as the result store, the cache and the de-duplication lock.
CREATE TABLE "AuditRun" (
    "id" TEXT NOT NULL,
    "urlKey" TEXT NOT NULL,
    "activeKey" TEXT,
    "status" TEXT NOT NULL DEFAULT 'running',
    "report" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "AuditRun_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AuditRun_activeKey_key" ON "AuditRun"("activeKey");
CREATE INDEX "AuditRun_urlKey_createdAt_idx" ON "AuditRun"("urlKey", "createdAt");

-- CreateTable: daily limits shared by all server instances.
CREATE TABLE "AuditCounter" (
    "key" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AuditCounter_pkey" PRIMARY KEY ("key", "day")
);

-- CreateTable: contact requests, only when a visitor chooses to send one.
CREATE TABLE "AuditLead" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "wantsReport" BOOLEAN NOT NULL,
    "wantsAdvice" BOOLEAN NOT NULL,
    "wantsConsultation" BOOLEAN NOT NULL,
    "consentText" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLead_pkey" PRIMARY KEY ("id")
);

-- Only the app (the table owner) needs these tables.
ALTER TABLE "AuditRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditCounter" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLead" ENABLE ROW LEVEL SECURITY;
