INSERT INTO pre_orders (
  company_id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
  payment_status, status, remarks
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
          payment_status, status, remarks, created_at, updated_at
