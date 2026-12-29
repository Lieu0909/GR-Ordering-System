SELECT id, company_id, code, name
FROM company_groups
WHERE company_id = $1
ORDER BY id ASC
