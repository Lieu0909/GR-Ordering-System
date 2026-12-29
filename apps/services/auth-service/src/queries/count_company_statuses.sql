SELECT
  COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active,
  COUNT(*) FILTER (WHERE status = 'INACTIVE')::int AS inactive,
  COUNT(*) FILTER (WHERE status = 'SUSPENDED')::int AS suspended
FROM companies
