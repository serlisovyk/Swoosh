import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { postQuery } from './app.utils'
import { createProduct, insertCategory, registerAdmin } from './products.utils'
import { ADD_TO_CART, CART } from './cart.constants'
import type { CartReply } from './cart.types'

export function refusal(code: string, fields?: object): object {
  const extensions = fields ? { code, fields } : { code }

  return { data: null, errors: [{ extensions }] }
}

export async function askCart(
  app: INestApplication,
  query: string,
  variables?: object,
  cookie = '',
): Promise<CartReply> {
  const response = await postQuery(app, query, variables, { cookie })

  const setCookie = response.headers.get('set-cookie') ?? ''

  const [pair = ''] = setCookie.split(';')

  return { body: await response.json(), cookie: pair, setCookie }
}

export function addToCart(
  app: INestApplication,
  sizeId: string,
  quantity: number,
  cookie = '',
): Promise<CartReply> {
  const input = { sizeId, quantity }

  return askCart(app, ADD_TO_CART, { input }, cookie)
}

export async function createCartProduct(app: INestApplication): Promise<void> {
  const admin = await registerAdmin(app)

  const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

  await createProduct(app, admin, categoryId)
}

export async function findSizeId(
  app: INestApplication,
  color: string,
  size: number,
): Promise<string> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string }>(
      `select product_sizes.id from product_sizes
       join product_colors on product_colors.id = color_id
       where name = $1 and size = $2`,
      [color, size],
    )

  return rows[0]?.id ?? ''
}

export async function setStock(
  app: INestApplication,
  sizeId: string,
  stock: number,
): Promise<void> {
  await app
    .get(DatabaseService)
    .db.$client.query('update product_sizes set stock = $1 where id = $2', [
      stock,
      sizeId,
    ])
}

export async function readCart(
  app: INestApplication,
  cookie: string,
): Promise<unknown> {
  const { body } = await askCart(app, CART, undefined, cookie)

  return body
}

export function cartOf(...items: object[]): object {
  return { items }
}

export async function findCarts(app: INestApplication): Promise<unknown[]> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<object>(
      'select user_id as "userId", token_hash as "tokenHash" from carts',
    )

  return rows
}

export async function findStock(
  app: INestApplication,
  sizeId: string,
): Promise<unknown[]> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<object>('select stock from product_sizes where id = $1', [
      sizeId,
    ])

  return rows
}
