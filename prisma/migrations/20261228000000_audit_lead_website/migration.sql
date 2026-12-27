-- Keep the audited address on a contact request after the audit itself is deleted.
-- Nullable, so the code already in production keeps working. Safe to run more than once.
ALTER TABLE "AuditLead" ADD COLUMN IF NOT EXISTS "website" TEXT;

-- Backfill requests whose audit still exists. Run this statement again after the new code is deployed,
-- to catch requests made in between. Query strings and fragments are never stored.
UPDATE "AuditLead" AS l
SET "website" = split_part(split_part(COALESCE(r."report" ->> 'url', r."urlKey"), '?', 1), '#', 1)
FROM "AuditRun" AS r
WHERE r."id" = l."runId" AND l."website" IS NULL;
