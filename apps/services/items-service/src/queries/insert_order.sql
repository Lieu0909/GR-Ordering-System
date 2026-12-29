INSERT INTO pre_orders (
  receipt_id, pickup_at, sum_total, user_pay, change_amount,
  payment_status, status, remarks
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
          payment_status, status, remarks, created_at, updated_at
