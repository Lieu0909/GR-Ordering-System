UPDATE employees
SET name = $2,
    profile_pic = $3,
    group_id = $4,
    status = $5,
    is_demo = $6,
    updated_at = NOW()
WHERE id = $1
RETURNING id, company_id, employee_id, name, profile_pic, group_id, status,
          must_change_password, is_demo, last_login_at, created_at, updated_at
