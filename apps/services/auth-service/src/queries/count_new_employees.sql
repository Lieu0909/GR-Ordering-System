SELECT
  COUNT(*) FILTER (WHERE created_at >= $1)::int AS this_week,
  COUNT(*) FILTER (WHERE created_at >= $2)::int AS this_month
FROM employees
