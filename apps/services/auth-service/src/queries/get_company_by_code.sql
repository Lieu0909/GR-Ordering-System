SELECT id, code, name, logo, description, uen, status, created_at, updated_at
FROM companies
WHERE code = $1
