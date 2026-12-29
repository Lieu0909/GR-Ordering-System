INSERT INTO companies (code, name, logo, description, status)
VALUES ($1, $2, $3, $4, 'ACTIVE')
RETURNING id, code, name, logo, description, status, created_at, updated_at
