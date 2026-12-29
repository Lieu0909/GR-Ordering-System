INSERT INTO companies (code, name, logo, description, uen, status)
VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
RETURNING id, code, name, logo, description, uen, status, created_at, updated_at
