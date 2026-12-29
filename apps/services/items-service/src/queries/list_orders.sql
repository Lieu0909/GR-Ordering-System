SELECT id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
       payment_status, status, remarks, created_at, updated_at
FROM pre_orders o
{{where}}
ORDER BY o.pickup_at DESC, o.id DESC
LIMIT {{limit}} OFFSET {{offset}}
