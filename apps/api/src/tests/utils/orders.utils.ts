import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { postQuery } from './app.utils'
import { createProduct, insertCategory, registerAdmin } from './products.utils'
import {
  CREATE_ORDER,
  FULL_PRICE,
  REDUCED_OLD_PRICE,
  REDUCED_PRICE,
} from './orders.constants'
import type { CartReply } from './cart.types'

export async function createOrderProducts(
  app: INestApplication,
): Promise<void> {
  const admin = await registerAdmin(app)

  const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

  await createProduct(app, admin, categoryId, {
    price: REDUCED_PRICE,
    oldPrice: REDUCED_OLD_PRICE,
  })

  await createProduct(app, admin, categoryId, {
    name: 'Forum',
    slug: 'forum',
    price: FULL_PRICE,
    oldPrice: null,
    colors: [{ name: 'Green', hex: '#00ff00', sizes: [40, 41, 42] }],
  })

  jest.restoreAllMocks()
}

export async function sendOrder(
  app: INestApplication,
  input: object,
  cookie = '',
): Promise<CartReply> {
  const headers = { cookie, 'cf-turnstile-token': 'a-token' }

  const variables = { input: { requestId: randomUUID(), ...input } }

  const response = await postQuery(app, CREATE_ORDER, variables, headers)

  const setCookie = response.headers.get('set-cookie') ?? ''

  const [pair = ''] = setCookie.split(';')

  return { body: await response.json(), cookie: pair, setCookie }
}

export async function selectRows(
  app: INestApplication,
  query: string,
): Promise<unknown[]> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<object>(query)

  return rows
}

export async function insertPromoCode(
  app: INestApplication,
  columns: object,
): Promise<void> {
  const row = { code: 'SALE', percent: 10, is_active: true, ...columns }

  await app.get(DatabaseService).db.$client.query(
    `insert into promo_codes (code, percent, is_active, max_uses)
       values ($1, $2, $3, $4)`,
    [
      row.code,
      row.percent,
      row.is_active,
      'max_uses' in row ? row.max_uses : null,
    ],
  )
}
