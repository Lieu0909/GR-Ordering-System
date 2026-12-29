SELECT id, username, password_hash, display_name, is_active, failed_login_count, locked_until
FROM platform_admins
WHERE username = $1
