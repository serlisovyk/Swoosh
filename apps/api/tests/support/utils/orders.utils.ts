import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { postQuery } from './app.utils'
import { addToCart } from './cart.utils'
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
): Promise<string> {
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

  return admin
}

export async function removeSalesData(app: INestApplication): Promise<void> {
  const { $client } = app.get(DatabaseService).db

  await $client.query('delete from orders')
  await $client.query('delete from carts')
  await $client.query('delete from promo_codes')
  await $client.query('delete from pgboss.job')
  await $client.query("delete from users where email <> 'admin@example.com'")
}

export async function fillOrderCart(
  app: INestApplication,
  reducedSizeId: string,
  fullSizeId: string,
  cookie = '',
): Promise<string> {
  const first = await addToCart(app, reducedSizeId, 2, cookie)

  await addToCart(app, fullSizeId, 1, first.cookie || cookie)

  return first.cookie || cookie
}

export function findOrderStock(
  app: INestApplication,
  reducedSizeId: string,
  fullSizeId: string,
): Promise<unknown[]> {
  return selectRows(
    app,
    `select stock from product_sizes
     where id in ('${reducedSizeId}', '${fullSizeId}') order by stock`,
  )
}

export async function placeCartOrder(
  app: INestApplication,
  input: object,
  cookie: string,
): Promise<string> {
  const requestId = randomUUID()

  const { body } = await sendOrder(app, { ...input, requestId }, cookie)

  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string }>(
      'select id from orders where request_id = $1',
      [requestId],
    )

  const [order] = rows

  if (!order) throw new Error(JSON.stringify(body))

  return order.id
}

export async function placeOrder(
  app: INestApplication,
  sizeId: string,
  input: object,
  cookie = '',
): Promise<string> {
  const cart = await addToCart(app, sizeId, 1, cookie)

  return placeCartOrder(app, input, cookie || cart.cookie)
}

export async function confirmEmail(
  app: INestApplication,
  email: string,
): Promise<void> {
  await app
    .get(DatabaseService)
    .db.$client.query(
      'update users set email_confirmed_at = now() where email = $1',
      [email],
    )
}

export async function findToken(
  app: INestApplication,
  id: string,
): Promise<string> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ token: string }>(
      'select access_token as token from orders where id = $1',
      [id],
    )

  return rows[0]?.token ?? ''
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

  const body = await response.json()

  return { body, cookie: pair, setCookie }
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
