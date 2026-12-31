import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from 'drizzle-orm'
import type { CatalogPhoto } from '@/modules/catalog/products'
import type { User } from '@/modules/identity/users'
import { DELIVERY_METHOD } from '@/modules/sales/delivery'
import { toContainsPattern } from '@/shared/utils'
import { orderItems, orders } from './orders.tables'
import type {
  GuestOrder,
  Order,
  OrderDetails,
  OrderShop,
} from './orders.models'
import {
  ORDER_SORT,
  ORDER_STATUS,
  type OrderSort,
  type OrderStatus,
} from './orders.enums'
import {
  ORDER_NUMBER_SEARCH_PATTERN,
  ORDER_STATUS_TRANSITIONS,
  PAYMENT_STATUSES_BARRING,
} from './orders.constants'
import type {
  OrderFilter,
  OrderItemRow,
  OrderLine,
  OrderRow,
  OrderSums,
  OrderWithItems,
  StatusGuard,
} from './orders.types'

export function toOrderSums(
  lines: OrderLine[],
  promoDiscount: number,
  deliveryPrice: number,
): OrderSums {
  let subtotal = 0
  let discount = 0

  for (const { price, oldPrice, quantity } of lines) {
    const fullPrice = oldPrice ?? price

    subtotal += fullPrice * quantity
    discount += (fullPrice - price) * quantity
  }

  const total = subtotal - discount - promoDiscount + deliveryPrice

  return { subtotal, discount, total }
}

export function toOrderTotal(): SQL {
  const linesSum = sql`(select sum(${orderItems.price} * ${orderItems.quantity}) from ${orderItems} where ${orderItems.orderId} = ${orders.id})`

  return sql`${linesSum} - ${orders.promoDiscount} + ${orders.deliveryPrice}`
}

export function toListOrder(sort?: OrderSort | null): SQL[] {
  if (!sort) return [desc(orders.createdAt), desc(orders.id)]

  const total = toOrderTotal()
  const newestFirst = desc(orders.number)

  const orderBySort = {
    [ORDER_SORT.NUMBER_ASC]: [asc(orders.number)],
    [ORDER_SORT.NUMBER_DESC]: [newestFirst],
    [ORDER_SORT.TOTAL_ASC]: [asc(total), newestFirst],
    [ORDER_SORT.TOTAL_DESC]: [desc(total), newestFirst],
  }

  return orderBySort[sort]
}

export function toOrderShop(
  { shopId, shopName, shopAddress }: OrderRow,
  hoursByShopId: Map<string, string>,
): OrderShop | undefined {
  if (!shopName || !shopAddress) return

  const openingHours = shopId ? hoursByShopId.get(shopId) : undefined

  return {
    name: shopName,
    address: shopAddress,
    openingHours: openingHours ?? null,
  }
}

export function toOrder(
  { order, items }: OrderWithItems,
  hoursByShopId: Map<string, string>,
): Order {
  const lines = items.map(toOrderItem)

  return { ...toOrderFields(order, items, hoursByShopId), items: lines }
}

export function toOrderDetails(
  { order, items }: OrderWithItems,
  hoursByShopId: Map<string, string>,
  slugByProductId: Map<string, string>,
  photoByProductId: Map<string, CatalogPhoto | null>,
): OrderDetails {
  const lines = items.map((item) => ({
    ...toOrderItem(item),
    productSlug: slugByProductId.get(item.productId) ?? null,
    photo: photoByProductId.get(item.productId) ?? null,
  }))

  const { company, region, city, street, house, postalCode } = order

  const isCourier = order.deliveryMethod === DELIVERY_METHOD.COURIER

  const address = isCourier
    ? { company, region, city, street, house, postalCode }
    : null

  const { cancellationReason } = order

  return {
    ...toOrderFields(order, items, hoursByShopId),
    items: lines,
    address,
    cancellationReason,
  }
}

export function toGuestOrder({
  id,
  number,
  createdAt,
  status,
  paymentMethod,
  paymentStatus,
  deliveryMethod,
  shop,
  items,
  subtotal,
  discount,
  promoDiscount,
  deliveryPrice,
  total,
}: OrderDetails): GuestOrder {
  return {
    id,
    number,
    createdAt,
    status,
    paymentMethod,
    paymentStatus,
    deliveryMethod,
    shop,
    items,
    subtotal,
    discount,
    promoDiscount,
    deliveryPrice,
    total,
  }
}

export function toOrdersWithItems(
  rows: OrderRow[],
  items: OrderItemRow[],
): OrderWithItems[] {
  const itemsByOrderId = Map.groupBy(items, ({ orderId }) => orderId)

  return rows.map((order) => ({
    order,
    items: itemsByOrderId.get(order.id) ?? [],
  }))
}

function toOrderFields(
  order: OrderRow,
  items: OrderItemRow[],
  hoursByShopId: Map<string, string>,
) {
  const { note, noteVersion, cancellationReason, ...fields } = order
  const { promoDiscount, deliveryPrice } = fields

  const shop = toOrderShop(order, hoursByShopId) ?? null

  const sums = toOrderSums(items, promoDiscount, deliveryPrice)

  return { ...fields, ...sums, shop }
}

function toOrderItem(item: OrderItemRow) {
  return { ...item, sum: item.price * item.quantity }
}

export function findStatusSources(target: OrderStatus): OrderStatus[] {
  return Object.values(ORDER_STATUS).filter((status) => {
    const targets: readonly OrderStatus[] = ORDER_STATUS_TRANSITIONS[status]

    return targets.includes(target)
  })
}

export function isCancellable(status: OrderStatus): boolean {
  return findStatusSources(ORDER_STATUS.CANCELLED).includes(status)
}

export function toStatusGuard(target: OrderStatus): StatusGuard {
  return {
    sources: findStatusSources(target),
    barredPaymentStatuses: [...PAYMENT_STATUSES_BARRING[target]],
  }
}

export function isOwnedBy({
  id,
  email,
  emailConfirmedAt,
}: User): SQL | undefined {
  const isOwn = eq(orders.userId, id)

  if (!emailConfirmedAt) return isOwn

  const isGuestOrder = and(isNull(orders.userId), eq(orders.email, email))

  return or(isOwn, isGuestOrder)
}

export function toOrderNumber(search: string): number | undefined {
  if (!ORDER_NUMBER_SEARCH_PATTERN.test(search)) return

  return Number(search)
}

export function toListFilter({
  status,
  search,
  number,
  paymentStatus,
  paymentMethod,
  deliveryMethod,
}: OrderFilter): SQL | undefined {
  const byStatus = status ? eq(orders.status, status) : undefined
  const bySearch = search ? isFoundBy(search) : undefined
  const byNumber = number ? eq(orders.number, number) : undefined
  const byPaymentStatus = paymentStatus
    ? eq(orders.paymentStatus, paymentStatus)
    : undefined
  const byPaymentMethod = paymentMethod
    ? eq(orders.paymentMethod, paymentMethod)
    : undefined
  const byDeliveryMethod = deliveryMethod
    ? eq(orders.deliveryMethod, deliveryMethod)
    : undefined

  return and(
    byStatus,
    bySearch,
    byNumber,
    byPaymentStatus,
    byPaymentMethod,
    byDeliveryMethod,
  )
}

function isFoundBy(search: string): SQL | undefined {
  const pattern = toContainsPattern(search)
  const fullName = sql`${orders.firstName} || ' ' || ${orders.lastName}`

  const number = toOrderNumber(search)
  const isNumber = number !== undefined
  const byNumber = isNumber ? eq(orders.number, number) : undefined

  return or(
    ilike(orders.email, pattern),
    ilike(orders.phone, pattern),
    ilike(fullName, pattern),
    byNumber,
  )
}
