import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import {
  ORDER_ACCOUNT,
  type OrderAccount,
  type OrderRecipient,
} from '@/common/email'
import { ValidationException } from '@/common/validation'
import type { NewAccount } from '@/modules/identity/users'
import type { TakenCart } from '@/modules/sales/cart'
import {
  DELIVERY_METHOD,
  findPickupShop,
  type PickupShop,
} from '@/modules/sales/delivery'
import { createToken } from '@/shared/utils'
import type { OrderInput } from './orders.input'
import type { Order, OrderDetails } from './orders.models'
import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from './orders.enums'
import {
  DELIVERY_LABELS,
  MIN_ONLINE_PAYMENT,
  ORDER_STATUS_TRANSITIONS,
  ORDERED_SIZE_MISSING_MESSAGE,
  PAYMENT_LABELS,
  PAYMENT_STATUSES_BARRING,
} from './orders.constants'
import type {
  NewOrderRow,
  OrderCharges,
  OrderItemRow,
  OrderLine,
  OrderRow,
  OrderSums,
  OrderWithItems,
  StatusGuard,
} from './orders.types'

export function checkOrderInput(
  { deliveryMethod, shopId, address, password }: OrderInput,
  isSignedIn: boolean,
): PickupShop | undefined {
  const isPickup = deliveryMethod === DELIVERY_METHOD.PICKUP
  const shop = shopId ? findPickupShop(shopId) : undefined

  const errors: FieldErrors = {}

  if (isPickup && !shop) {
    errors.shopId = shopId
      ? FIELD_ERROR_CODE.INVALID
      : FIELD_ERROR_CODE.REQUIRED
  }

  if (!isPickup && shopId) errors.shopId = FIELD_ERROR_CODE.INVALID

  if (isPickup && address) errors.address = FIELD_ERROR_CODE.INVALID

  if (!isPickup && !address) errors.address = FIELD_ERROR_CODE.REQUIRED

  if (isSignedIn && password) errors.password = FIELD_ERROR_CODE.INVALID

  if (Object.keys(errors).length > 0) throw new ValidationException(errors)

  return shop
}

export function toOrderLines({
  cart,
  productIdBySizeId,
}: TakenCart): OrderLine[] {
  return cart.items.map((item, position) => {
    const { sizeId, name, slug, color, size, price, oldPrice, quantity } = item

    const productId = productIdBySizeId.get(sizeId)

    if (!productId) throw new Error(ORDERED_SIZE_MISSING_MESSAGE)

    return {
      position,
      productId,
      sizeId,
      name,
      slug,
      color,
      size,
      price,
      oldPrice,
      quantity,
    }
  })
}

export function toOrderRow(
  input: OrderInput,
  shop: PickupShop | undefined,
  { userId, promoCode, promoCodeId, deliveryPrice, total }: OrderCharges,
): NewOrderRow {
  const { address } = input

  const isCodeSpent = promoCode && !promoCode.problem

  return {
    requestId: input.requestId,
    accessToken: createToken(),
    userId,
    paymentMethod: input.paymentMethod,
    paymentStatus: toPaymentStatus(input.paymentMethod, total),
    deliveryMethod: input.deliveryMethod,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    comment: input.comment,
    shopName: shop?.name,
    shopAddress: shop?.address,
    company: address?.company,
    region: address?.region,
    city: address?.city,
    street: address?.street,
    house: address?.house,
    postalCode: address?.postalCode,
    promoCode: isCodeSpent ? promoCode.code : null,
    promoCodeId: isCodeSpent ? promoCodeId : null,
    promoDiscount: promoCode?.discount ?? 0,
    deliveryPrice,
  }
}

export function toPaymentStatus(
  method: PaymentMethod,
  total: number,
): PaymentStatus | null {
  const isPaidOnline =
    method === PAYMENT_METHOD.ONLINE && total >= MIN_ONLINE_PAYMENT

  if (!isPaidOnline) return null

  return PAYMENT_STATUS.UNPAID
}

export function toNewAccount(
  { email, firstName, lastName, phone, address }: OrderInput,
  passwordHash: string,
): NewAccount {
  const name = `${firstName} ${lastName}`

  return { email, passwordHash, name, phone, address: address ?? undefined }
}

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

export function toOrder({ order, items }: OrderWithItems): Order {
  const lines = items.map(toOrderItem)

  return { ...toOrderFields(order, items), items: lines }
}

export function toOrderDetails(
  { order, items }: OrderWithItems,
  slugByProductId: Map<string, string>,
): OrderDetails {
  const lines = items.map((item) => ({
    ...toOrderItem(item),
    productSlug: slugByProductId.get(item.productId) ?? null,
  }))

  const { company, region, city, street, house, postalCode } = order

  const isCourier = order.deliveryMethod === DELIVERY_METHOD.COURIER

  const address = isCourier
    ? { company, region, city, street, house, postalCode }
    : null

  return { ...toOrderFields(order, items), items: lines, address }
}

export function toOrdersWithItems(
  orders: OrderRow[],
  items: OrderItemRow[],
): OrderWithItems[] {
  const itemsByOrderId = Map.groupBy(items, ({ orderId }) => orderId)

  return orders.map((order) => ({
    order,
    items: itemsByOrderId.get(order.id) ?? [],
  }))
}

function toOrderFields(order: OrderRow, items: OrderItemRow[]) {
  const { shopName, shopAddress, promoDiscount, deliveryPrice } = order

  const shop =
    shopName && shopAddress ? { name: shopName, address: shopAddress } : null

  const sums = toOrderSums(items, promoDiscount, deliveryPrice)

  return { ...order, ...sums, shop }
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

export function toOrderAccount(userId: string | undefined): OrderAccount {
  if (userId) return ORDER_ACCOUNT.CREATED

  return ORDER_ACCOUNT.TAKEN
}

export function toOrderLetter(
  saved: OrderWithItems,
  account: OrderAccount | undefined,
): OrderRecipient {
  const { email, accessToken } = saved.order

  const order = toOrder(saved)

  return {
    to: email,
    token: accessToken,
    number: order.number,
    createdAt: order.createdAt.toISOString(),
    items: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    promoCode: order.promoCode,
    promoDiscount: order.promoDiscount,
    deliveryPrice: order.deliveryPrice,
    total: order.total,
    delivery: DELIVERY_LABELS[order.deliveryMethod],
    payment: PAYMENT_LABELS[order.paymentMethod],
    shop: order.shop,
    isPaymentDue: order.paymentStatus === PAYMENT_STATUS.UNPAID,
    account,
  }
}

export function toStatusGuard(target: OrderStatus): StatusGuard {
  return {
    sources: findStatusSources(target),
    barredPaymentStatuses: [...PAYMENT_STATUSES_BARRING[target]],
  }
}
