SELECT
  o.receipt_id,
  o.pickup_date,
  o.pickup_time,
  o.sum_total,
  o.payment_status,
  o.status
FROM pre_orders o
{{where}}
ORDER BY {{order_by}}
LIMIT {{limit}} OFFSET {{offset}}
