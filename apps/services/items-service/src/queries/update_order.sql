UPDATE pre_orders
SET receipt_id = $3, pickup_at = $4, sum_total = $5, user_pay = $6, change_amount = $7,
    payment_status = $8, status = $9, remarks = $10, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
          payment_status, status, remarks, created_at, updated_at
