SELECT id, name, phone, remarks, emailed, created_at
FROM enquiries
WHERE id = $1
