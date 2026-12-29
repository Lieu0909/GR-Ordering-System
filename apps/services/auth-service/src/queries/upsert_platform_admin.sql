INSERT INTO platform_admins (username, password_hash, display_name, is_active)
VALUES ($1, $2, $3, TRUE)
ON CONFLICT (username) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    display_name = EXCLUDED.display_name,
    is_active = TRUE,
    updated_at = NOW()
RETURNING id, username, display_name, is_active
