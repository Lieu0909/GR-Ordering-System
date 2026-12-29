INSERT INTO users (username, password_hash, display_name)
VALUES ($1, $2, $3)
RETURNING id, username, display_name
