INSERT INTO company_groups (company_id, code, name)
VALUES ($1, $2, $3)
RETURNING id, company_id, code, name
