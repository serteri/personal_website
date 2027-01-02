-- Read-only. Run in the Neon SQL Editor. Every row should say true.
SELECT t.tbl || '.' || t.col AS expected,
       EXISTS (SELECT 1 FROM information_schema.columns c
               WHERE c.table_schema = current_schema() AND c.table_name = t.tbl AND c.column_name = t.col) AS present
FROM (VALUES
  ('ChatWidget','slug'), ('ChatWidget','notifyEmail'), ('WidgetLead','conversationId'), ('WidgetLead','preferredTime'),
  ('AuditCounter','count'), ('Prospect','approvedFingerprint'), ('ProspectEvent','summary'),
  ('ResearchRun','payloadHash'), ('Suppression','key')
) AS t(tbl, col)
ORDER BY present, expected;
