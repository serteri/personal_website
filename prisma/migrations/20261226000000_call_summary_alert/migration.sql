-- CreateTable
CREATE TABLE "CallSummaryAlert" (
    "retellCallId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallSummaryAlert_pkey" PRIMARY KEY ("retellCallId")
);

-- Only the app (the table owner) needs this table.
ALTER TABLE "CallSummaryAlert" ENABLE ROW LEVEL SECURITY;
