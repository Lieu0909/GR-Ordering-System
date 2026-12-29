SELECT name, next_value FROM receipt_sequences WHERE name = $1 AND company_id = $2 FOR UPDATE
