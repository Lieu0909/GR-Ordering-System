UPDATE employees
SET password_hash = $3, must_change_password = FALSE, status = 'ACTIVE',
    failed_login_count = 0, locked_until = NULL, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, company_id, employee_id, name, profile_pic, group_id, status,
          must_change_password, is_demo
