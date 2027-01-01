SELECT COALESCE(MAX(e.employee_id), c.code) + 1 AS employee_id
FROM companies c
LEFT JOIN employees e
  ON e.company_id = c.id
 AND e.employee_id BETWEEN c.code + 1 AND c.code + 999
WHERE c.id = $1
GROUP BY c.code
