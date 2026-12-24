update "orders" set "payment_status" = 'UNPAID'
from (
  select "order_id", sum("price" * "quantity") as "items"
  from "order_items"
  group by "order_id"
) as "sums"
where "sums"."order_id" = "orders"."id"
  and "orders"."payment_method" = 'ONLINE'
  and "orders"."status" = 'PROCESSING'
  and "sums"."items" - "orders"."promo_discount" + "orders"."delivery_price" >= 50;
