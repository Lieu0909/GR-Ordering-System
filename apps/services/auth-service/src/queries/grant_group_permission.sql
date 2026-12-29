INSERT INTO group_permissions (group_id, permission)
VALUES ($1, $2)
ON CONFLICT DO NOTHING
