SELECT id, code
FROM companies
WHERE id = $1
FOR UPDATE
