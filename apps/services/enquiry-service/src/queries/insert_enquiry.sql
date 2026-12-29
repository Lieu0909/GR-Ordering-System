INSERT INTO enquiries (
  name, phone, remarks, ip_address, user_agent, company_id, employee_pk, emailed
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING id, name, phone, remarks, emailed, created_at
