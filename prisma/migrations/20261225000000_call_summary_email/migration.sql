-- CreateTable
CREATE TABLE "CallSummaryEmail" (
    "retellCallId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'sending',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "reason" TEXT,
    "providerId" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CallSummaryEmail_pkey" PRIMARY KEY ("retellCallId")
);

-- Only the app (the table owner) needs this table. With no policies, row level security hides it from any other role,
-- including the Supabase Data API keys. It changes nothing for the owner.
ALTER TABLE "CallSummaryEmail" ENABLE ROW LEVEL SECURITY;
