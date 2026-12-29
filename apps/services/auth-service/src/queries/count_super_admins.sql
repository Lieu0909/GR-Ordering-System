SELECT COUNT(*)::INT AS count
FROM employees e
JOIN company_groups g ON g.id = e.group_id
WHERE e.company_id = $1
  AND g.code = 'SUPER_ADMIN'
