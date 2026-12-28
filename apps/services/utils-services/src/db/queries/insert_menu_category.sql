INSERT INTO menu_categories (name, sort_order)
VALUES ($1, $2)
RETURNING id
