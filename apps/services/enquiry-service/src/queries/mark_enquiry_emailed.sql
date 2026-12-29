UPDATE enquiries
SET emailed = TRUE
WHERE id = $1
RETURNING id, emailed
