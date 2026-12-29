UPDATE pre_orders
SET payment_status = $2, updated_at = NOW()
WHERE id = $1
RETURNING id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
          payment_status, status, remarks, created_at, updated_at
