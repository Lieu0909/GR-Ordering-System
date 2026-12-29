SELECT COUNT(*)::INT AS total FROM audit_logs
WHERE company_id = $1
