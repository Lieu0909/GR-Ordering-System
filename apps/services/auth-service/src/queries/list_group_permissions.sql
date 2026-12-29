SELECT permission
FROM group_permissions
WHERE group_id = $1
ORDER BY permission ASC
