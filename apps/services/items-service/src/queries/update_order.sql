UPDATE pre_orders
SET receipt_id = $2, pickup_at = $3, sum_total = $4, user_pay = $5, change_amount = $6,
    payment_status = $7, status = $8, remarks = $9, updated_at = NOW()
WHERE id = $1
RETURNING id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
          payment_status, status, remarks, created_at, updated_at
