UPDATE platform_admins
SET failed_login_count = failed_login_count + 1,
    locked_until = CASE
      WHEN failed_login_count + 1 >= $2 THEN NOW() + ($3 || ' minutes')::interval
      ELSE locked_until
    END,
    updated_at = NOW()
WHERE id = $1
RETURNING failed_login_count, locked_until
