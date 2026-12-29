UPDATE companies
SET logo = $2,
    updated_at = NOW()
WHERE id = $1
RETURNING id, code, name, logo, description, uen, status, created_at, updated_at
