-- Adds the Sales Prospects tables. Changes no existing table or row.
-- One transaction: either every table is created or none is.
BEGIN;
-- CreateTable
CREATE TABLE "Prospect" (
    "id" TEXT NOT NULL,
    "domain" TEXT,
    "nameKey" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "website" TEXT,
    "industry" TEXT,
    "location" TEXT,
    "contactName" TEXT,
    "contactRole" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "researchedAt" TIMESTAMP(3) NOT NULL,
    "discoverySource" TEXT,
    "category" TEXT,
    "opportunityScore" INTEGER,
    "evidenceStrength" TEXT,
    "buyingIntent" TEXT,
    "bestFitService" TEXT,
    "proposedSolution" TEXT,
    "nextAction" TEXT,
    "assessment" JSONB,
    "outreachEvidence" JSONB,
    "draftRecipient" TEXT,
    "draftSubject" TEXT,
    "draftBody" TEXT,
    "draftQuality" JSONB,
    "gmailStatus" TEXT NOT NULL DEFAULT 'NOT_CREATED',
    "gmailDraftId" TEXT,
    "draftUpdatedAt" TIMESTAMP(3),
    "stage" TEXT NOT NULL DEFAULT 'RESEARCHED',
    "stageSetByOwner" BOOLEAN NOT NULL DEFAULT false,
    "eligibility" TEXT NOT NULL DEFAULT 'HOLD',
    "consentBasis" TEXT,
    "reviewNotes" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "approvedFingerprint" TEXT,
    "doNotContact" BOOLEAN NOT NULL DEFAULT false,
    "doNotContactAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prospect_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProspectEvent" (
    "id" TEXT NOT NULL,
    "prospectId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "data" JSONB,
    "runId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProspectEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchRun" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "model" TEXT,
    "modelCostUsd" DOUBLE PRECISION,
    "searchCostUsd" DOUBLE PRECISION,
    "completedAt" TIMESTAMP(3) NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResearchRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Suppression" (
    "key" TEXT NOT NULL,
    "prospectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Suppression_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "Prospect_domain_key" ON "Prospect"("domain");

-- CreateIndex
CREATE INDEX "Prospect_nameKey_idx" ON "Prospect"("nameKey");

-- CreateIndex
CREATE INDEX "Prospect_email_idx" ON "Prospect"("email");

-- CreateIndex
CREATE INDEX "Prospect_stage_idx" ON "Prospect"("stage");

-- CreateIndex
CREATE INDEX "ProspectEvent_prospectId_createdAt_idx" ON "ProspectEvent"("prospectId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchRun_runId_key" ON "ResearchRun"("runId");

-- CreateIndex
CREATE INDEX "Suppression_prospectId_idx" ON "Suppression"("prospectId");

-- AddForeignKey
ALTER TABLE "ProspectEvent" ADD CONSTRAINT "ProspectEvent_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "Prospect"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "Prospect" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProspectEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ResearchRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Suppression" ENABLE ROW LEVEL SECURITY;
COMMIT;
