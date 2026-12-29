SELECT
  COUNT(*)::INT AS orders,
  COALESCE(SUM(o.sum_total), 0) AS sum,
  COUNT(*) FILTER (WHERE o.payment_status = 'PAID')::INT AS paid,
  COUNT(*) FILTER (WHERE o.payment_status = 'UNPAID')::INT AS unpaid
FROM pre_orders o
{{where}}
