SELECT
  o.id,
  o.receipt_id,
  o.pickup_at,
  o.sum_total,
  o.payment_status,
  o.status,
  o.remarks
FROM pre_orders o
{{where}}
ORDER BY {{order_by}}
LIMIT {{limit}} OFFSET {{offset}}
