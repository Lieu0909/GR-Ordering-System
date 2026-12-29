SELECT id, code, name, logo, description, status, created_at, updated_at
FROM companies
WHERE code = $1
