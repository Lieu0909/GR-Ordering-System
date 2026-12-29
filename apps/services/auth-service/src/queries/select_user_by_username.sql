SELECT id, username, password_hash, display_name, is_active
FROM users
WHERE username = $1
