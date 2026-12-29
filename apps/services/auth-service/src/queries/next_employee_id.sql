SELECT COALESCE(MAX(employee_id), 1000) + 1 AS employee_id
FROM employees
WHERE company_id = $1
