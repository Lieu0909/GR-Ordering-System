UPDATE companies
SET name = $2,
    logo = $3,
    description = $4,
    uen = $5,
    status = $6,
    updated_at = NOW()
WHERE id = $1
RETURNING id, code, name, logo, description, uen, status, created_at, updated_at
