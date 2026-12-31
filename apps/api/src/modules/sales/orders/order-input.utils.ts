import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import type { NewAccount } from '@/modules/identity/users'
import type { PickupShopRow } from '@/modules/platform/shop'
import type { TakenCart } from '@/modules/sales/cart'
import { DELIVERY_METHOD } from '@/modules/sales/delivery'
import { createToken } from '@/shared/utils'
import type { OrderInput } from './orders.input'
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  type PaymentMethod,
  type PaymentStatus,
} from './orders.enums'
import { MIN_ONLINE_PAYMENT } from './orders.constants'
import type { NewOrderRow, OrderCharges, OrderLine } from './orders.types'

export function findOrderInputErrors(
  { deliveryMethod, shopId, address, password }: OrderInput,
  isSignedIn: boolean,
): FieldErrors {
  const isPickup = deliveryMethod === DELIVERY_METHOD.PICKUP

  const errors: FieldErrors = {}

  if (isPickup && !shopId) errors.shopId = FIELD_ERROR_CODE.REQUIRED

  if (!isPickup && shopId) errors.shopId = FIELD_ERROR_CODE.INVALID

  if (isPickup && address) errors.address = FIELD_ERROR_CODE.INVALID

  if (!isPickup && !address) errors.address = FIELD_ERROR_CODE.REQUIRED

  if (isSignedIn && password) errors.password = FIELD_ERROR_CODE.INVALID

  return errors
}

export function toOrderLines({
  cart,
  productIdBySizeId,
}: TakenCart): OrderLine[] {
  return cart.items.map((item, position) => {
    const { sizeId, name, slug, color, size, price, oldPrice, quantity } = item

    const productId = productIdBySizeId.get(sizeId)

    if (!productId) throw new Error('An ordered size is not locked')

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
  shop: PickupShopRow | undefined,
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
    shopId: shop?.id,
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
