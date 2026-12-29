SELECT
  e.id, e.company_id, e.employee_id, e.name, e.profile_pic, e.group_id, e.status,
  e.must_change_password, e.is_demo, e.last_login_at, e.created_at, e.updated_at,
  g.code AS group_code, c.code AS company_code, c.name AS company_name, c.status AS company_status
FROM employees e
JOIN company_groups g ON g.id = e.group_id
JOIN companies c ON c.id = e.company_id
WHERE ($1::uuid IS NULL OR e.company_id = $1)
ORDER BY c.code ASC, e.employee_id ASC
