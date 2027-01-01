-- Repair for databases where 20261130000000_widget_lead_preferred_time was never applied
-- (the Prisma client selects this column, so /admin/widgets and lead capture fail without it).
-- Safe to run repeatedly: adds a nullable column only if it is missing. No rows are changed.
ALTER TABLE "WidgetLead" ADD COLUMN IF NOT EXISTS "preferredTime" TEXT;
