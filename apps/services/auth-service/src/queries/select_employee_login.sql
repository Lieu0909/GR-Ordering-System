SELECT
  e.id, e.company_id, e.employee_id, e.name, e.profile_pic, e.group_id, e.status,
  e.password_hash, e.must_change_password, e.failed_login_count, e.locked_until, e.is_demo,
  e.last_login_at,
  g.code AS group_code, c.code AS company_code, c.status AS company_status, c.name AS company_name
FROM employees e
JOIN company_groups g ON g.id = e.group_id
JOIN companies c ON c.id = e.company_id
WHERE c.code = $1 AND e.employee_id = $2
