import type { ServerResponse } from 'node:http'
import { eq, type SQL } from 'drizzle-orm'
import { CART_ITEM_QUANTITY_MAX, CART_ITEMS_MAX } from '@swoosh/shared'
import type { SizeWithProduct } from '@/modules/catalog/products'
import type { AppliedPromoCode } from '@/modules/sales/promo-codes'
import { hashToken, readCookie, toSeconds, writeCookie } from '@/shared/utils'
import { carts } from './cart.tables'
import type { Cart, CartItem } from './cart.models'
import { CART_ITEM_STATE, type CartItemState } from './cart.enums'
import { CART_COOKIE_NAME, CART_LIFETIME_MS } from './cart.constants'
import type { CartItemRow, CartOwner, Visitor } from './cart.types'

export function toVisitor(
  userId: string | undefined,
  cookieHeader: string | undefined,
): Visitor {
  const token = readCookie(CART_COOKIE_NAME, cookieHeader)

  return { userId, token }
}

export function writeCartCookie(
  response: ServerResponse,
  token: string | undefined,
  isSecure: boolean,
): void {
  const maxAgeSeconds = token ? toSeconds(CART_LIFETIME_MS) : 0

  writeCookie(response, CART_COOKIE_NAME, token ?? '', maxAgeSeconds, isSecure)
}

export function toCartOwner({ userId, token }: Visitor): CartOwner | undefined {
  if (userId) return { userId }

  if (token) return { tokenHash: hashToken(token) }

  return
}

export function toOwnerCondition(owner: CartOwner): SQL {
  if ('userId' in owner) return eq(carts.userId, owner.userId)

  return eq(carts.tokenHash, owner.tokenHash)
}

export function toMaxQuantity({
  stock,
  isWithdrawn,
}: Pick<SizeWithProduct, 'stock' | 'isWithdrawn'>): number {
  if (isWithdrawn) return 0

  return Math.min(stock, CART_ITEM_QUANTITY_MAX)
}

export function joinItems(
  cartId: string,
  ownItems: CartItemRow[],
  guestItems: CartItemRow[],
  sizes: SizeWithProduct[],
): CartItemRow[] {
  const sizeById = new Map(sizes.map((size) => [size.id, size]))
  const ownBySizeId = new Map(ownItems.map((item) => [item.sizeId, item]))

  const joined: CartItemRow[] = []
  let freeLines = CART_ITEMS_MAX - ownItems.length

  for (const item of guestItems) {
    const own = ownBySizeId.get(item.sizeId)

    if (own) {
      const size = sizeById.get(item.sizeId)
      const max = size ? toMaxQuantity(size) : 0
      const quantity = addQuantities(own.quantity, item.quantity, max)

      joined.push({ ...own, quantity })
    } else if (freeLines > 0) {
      joined.push({ ...item, cartId })
      freeLines -= 1
    }
  }

  return joined
}

function addQuantities(first: number, second: number, max: number): number {
  const sum = Math.min(first + second, max)

  return Math.max(first, second, sum)
}

export function toCart(rows: CartItemRow[], sizes: SizeWithProduct[]): Cart {
  const sizeById = new Map(sizes.map((size) => [size.id, size]))

  const items: CartItem[] = []

  for (const { sizeId, quantity } of rows) {
    const size = sizeById.get(sizeId)

    if (size) items.push(toCartItem(size, quantity))
  }

  let total = 0
  let discount = 0

  for (const { price, oldPrice, quantity, maxQuantity, sum } of items) {
    const counted = Math.min(quantity, maxQuantity)

    total += sum
    discount += ((oldPrice ?? price) - price) * counted
  }

  const subtotal = total + discount

  return { items, subtotal, discount, total, promoCode: null }
}

export function toFullPriceSum(items: CartItem[]): number {
  let fullPriceSum = 0

  for (const { oldPrice, sum } of items) {
    if (oldPrice === null) fullPriceSum += sum
  }

  return fullPriceSum
}

export function withPromoCode(
  cart: Cart,
  promoCode: AppliedPromoCode | undefined,
): Cart {
  if (!promoCode) return cart

  const { items, subtotal, discount } = cart

  const total = cart.total - promoCode.discount

  return { items, subtotal, discount, total, promoCode }
}

function toCartItem(size: SizeWithProduct, quantity: number): CartItem {
  const { id, stock, isWithdrawn, ...shown } = size

  const maxQuantity = toMaxQuantity({ stock, isWithdrawn })

  return {
    ...shown,
    sizeId: id,
    quantity,
    maxQuantity,
    state: toItemState(quantity, size),
    sum: Math.min(quantity, maxQuantity) * size.price,
  }
}

function toItemState(
  quantity: number,
  { stock, isWithdrawn }: SizeWithProduct,
): CartItemState {
  if (isWithdrawn) return CART_ITEM_STATE.WITHDRAWN

  if (stock === 0) return CART_ITEM_STATE.OUT_OF_STOCK

  if (quantity > stock) return CART_ITEM_STATE.NOT_ENOUGH_STOCK

  return CART_ITEM_STATE.AVAILABLE
}
