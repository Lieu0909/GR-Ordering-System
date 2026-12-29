UPDATE employees
SET password_hash = $2,
    must_change_password = TRUE,
    failed_login_count = 0,
    locked_until = NULL,
    updated_at = NOW()
WHERE id = $1
RETURNING id, company_id, employee_id, name, status, must_change_password
