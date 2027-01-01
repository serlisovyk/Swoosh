import { CENTRAL_SHOP_ID } from './shop.constants'

export const ORDER_FIELDS = `
  id number createdAt status paymentMethod paymentStatus deliveryMethod
  shop { name address }
  items { name slug color size price oldPrice quantity sum }
  subtotal discount promoCode promoDiscount deliveryPrice total
`

export const CREATE_ORDER = `mutation ($input: OrderInput!) {
  createOrder(input: $input) { ${ORDER_FIELDS} }
}`

export const LOCK_ORDERS = 'select from orders for update'

export const DETAILS_FIELDS = `
  id number status firstName lastName email phone comment
  address { company region city street house postalCode }
  shop { name address }
  items { name slug productSlug price quantity sum }
  total
`

export const MY_ORDERS = `query ($input: MyOrdersInput!) {
  myOrders(input: $input) { total items { id number status total items { name } } }
}`

export const MY_ORDER = `query ($id: ID!) {
  myOrder(id: $id) { ${DETAILS_FIELDS} }
}`

export const MY_ORDER_HOURS = `query ($id: ID!) {
  myOrder(id: $id) { shop { openingHours } }
}`

export const ORDER_BY_TOKEN = `query ($input: OrderTokenInput!) {
  orderByToken(input: $input) { ${DETAILS_FIELDS} }
}`

export const ADMIN_ORDERS = `query ($input: AdminOrdersInput!) {
  adminOrders(input: $input) { total items { id number email status } }
}`

export const ADMIN_FIELDS = `
  id status email statusChangedAt statusChangedBy { name email }
`

export const ADMIN_ORDER = `query ($id: ID!) {
  adminOrder(id: $id) { ${ADMIN_FIELDS} }
}`

export const CHANGE_ORDER_STATUS = `mutation ($id: ID!, $input: OrderStatusInput!) {
  changeOrderStatus(id: $id, input: $input) { ${ADMIN_FIELDS} }
}`

export const ADMIN_ORDER_CUSTOMER = `query ($id: ID!) {
  adminOrder(id: $id) { customerId }
}`

export const UNKNOWN_ORDER_ID = '00000000-0000-4000-8000-000000000000'

export const ORDER_BY_REQUEST = `query ($input: OrderRequestInput!) {
  orderByRequest(input: $input) { ${ORDER_FIELDS} }
}`

export const ADMIN_ORDER_LIST = `query ($input: AdminOrdersInput!) {
  adminOrders(input: $input) {
    total
    statusCounts { status count }
    items { id total items { name photo { alt sizes { width height } } } }
  }
}`

export const PERSONAL_PROMO_CODE = 'ZELDAONLY'

export const CHANGE_ORDER_NOTE = `mutation ($id: ID!, $input: OrderNoteInput!) {
  changeOrderNote(id: $id, input: $input) { id status note noteVersion }
}`

export const ADMIN_ORDER_NOTE = `query ($id: ID!) {
  adminOrder(id: $id) { note noteVersion }
}`

export const ADMIN_ORDER_CANCELLATION = `query ($id: ID!) {
  adminOrder(id: $id) { status cancellationReason }
}`

export const CANCELLATION_REASON = 'The white pair in size 42 has run out.'

export const ADMIN_ORDERS_CSV = `query ($input: AdminOrdersCsvInput!, $separator: CsvSeparator!) {
  adminOrdersCsv(input: $input, separator: $separator)
}`

export const INSERT_PLAIN_ORDERS = `
  insert into orders (
    request_id, access_token, payment_method, delivery_method, first_name,
    last_name, email, phone, shop_name, shop_address, promo_discount,
    delivery_price
  )
  select gen_random_uuid(), gen_random_uuid()::text, 'CASH', 'PICKUP', 'Jane',
    'Doe', 'jane@example.com', '12025550123', 'Central', '1 Main Street', 0, 0
  from generate_series(1, $1::int)
`

export const INSERT_PLAIN_ITEMS = `
  insert into order_items (
    order_id, position, product_id, name, slug, color, size, price, quantity
  )
  select orders.id, 0, products.id, products.name, products.slug, 'White', 42,
    9000, 1
  from orders cross join (select * from products order by slug limit 1) products
`

export const REDUCED_PRICE = 9000

export const REDUCED_OLD_PRICE = 12_000

export const FULL_PRICE = 10_001

export const STOCK = 5

export const SUBTOTAL = 2 * REDUCED_OLD_PRICE + FULL_PRICE

export const DISCOUNT = 2 * (REDUCED_OLD_PRICE - REDUCED_PRICE)

export const ITEMS_TOTAL = SUBTOTAL - DISCOUNT

export const PICKUP_ORDER = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  phone: '12025550123',
  deliveryMethod: 'PICKUP',
  shopId: CENTRAL_SHOP_ID,
  paymentMethod: 'CASH',
}

export const ADDRESS = {
  region: 'Illinois',
  city: 'Springfield',
  street: 'Main Street',
  postalCode: '62701',
  house: '1, apt. 2',
}

export const COURIER_ORDER = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  phone: '12025550123',
  deliveryMethod: 'COURIER',
  address: ADDRESS,
  paymentMethod: 'ONLINE',
}

export const PERSONAL_ORDER = {
  ...COURIER_ORDER,
  firstName: 'Zelda',
  lastName: 'Quillfeather',
  email: 'zelda@example.org',
  phone: '12027700999',
  comment: 'Ring the blue doorbell',
  shopId: undefined,
  paymentMethod: 'CASH',
  address: {
    company: 'Umbrella Works',
    region: 'Vermontshire',
    city: 'Brookhollow',
    street: 'Larkspur Lane',
    house: 'Flat 77 by the mill',
    postalCode: 'QX-90817',
  },
}

export const ORDERS_CSV_HEADINGS = [
  'Number',
  'Placed (UTC)',
  'Status',
  'Payment',
  'Payment status',
  'Delivery',
  'First name',
  'Last name',
  'Email',
  'Phone',
  'Shop or address',
  'Pairs',
  'Number of pairs',
  'Subtotal',
  'Sale discount',
  'Promo code',
  'Promo discount',
  'Delivery price',
  'Total',
  'Comment',
].join(',')
