-- Keep the audited address on new contact requests after the audit itself is deleted.
-- Nullable, so the code already in production keeps working. Existing requests are deliberately
-- not backfilled: they were sent before this retention was disclosed. Safe to run more than once.
ALTER TABLE "AuditLead" ADD COLUMN IF NOT EXISTS "website" TEXT;
