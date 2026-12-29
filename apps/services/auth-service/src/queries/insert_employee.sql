INSERT INTO employees (
  company_id, employee_id, name, profile_pic, group_id, status,
  password_hash, must_change_password
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING id, company_id, employee_id, name, profile_pic, group_id, status,
          must_change_password, is_demo, created_at, updated_at
