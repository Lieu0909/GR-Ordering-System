UPDATE employees
SET name = $3, profile_pic = $4, group_id = $5, status = $6, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, company_id, employee_id, name, profile_pic, group_id, status,
          must_change_password, is_demo, created_at, updated_at
