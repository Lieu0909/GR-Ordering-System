UPDATE platform_admins
SET failed_login_count = 0, locked_until = NULL, updated_at = NOW()
WHERE id = $1
