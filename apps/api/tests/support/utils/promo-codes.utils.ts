import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { addToCart, askCart } from './cart.utils'
import { insertPromoCode } from './orders.utils'
import { APPLY_PROMO_CODE, PRICED_CART } from './promo-codes.constants'
import type { CartReply } from './cart.types'

export function appliedTo(
  code: string,
  discount: number,
  problem?: string,
): object {
  return { code, discount, problem: problem ?? null }
}

export function cartWith(operation: string, cart: object): object {
  return { data: { [operation]: cart } }
}

export async function changeCode(
  app: INestApplication,
  code: string,
  changes: string,
): Promise<void> {
  await app
    .get(DatabaseService)
    .db.$client.query(`update promo_codes set ${changes} where code = $1`, [
      code,
    ])
}

export async function insertCode(
  app: INestApplication,
  code: string,
  changes = '',
): Promise<void> {
  await insertPromoCode(app, { code })

  if (changes) await changeCode(app, code, changes)
}

export function applyCode(
  app: INestApplication,
  code: string,
  cookie: string,
): Promise<CartReply> {
  return askCart(app, APPLY_PROMO_CODE, { input: { code } }, cookie)
}

export async function readPricedCart(
  app: INestApplication,
  cookie: string,
): Promise<unknown> {
  const { body } = await askCart(app, PRICED_CART, undefined, cookie)

  return body
}

export async function fillPricedCart(
  app: INestApplication,
  reducedSizeId: string,
  fullSizeId: string,
  cookie = '',
): Promise<string> {
  const reply = await addToCart(app, reducedSizeId, 1, cookie)

  const kept = reply.cookie || cookie

  await addToCart(app, fullSizeId, 1, kept)

  return kept
}
