SELECT name, next_value FROM receipt_sequences WHERE name = $1 FOR UPDATE
