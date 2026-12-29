import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from './account.utils'
import { acceptCaptcha } from './captcha.utils'
import { AIR_MAX, CREATE_PRODUCT } from './products.constants'

export async function registerAdmin(app: INestApplication): Promise<string> {
  acceptCaptcha()

  const cookie = await registerCustomer(app, 'admin@example.com', 'secret123')

  await setRole(app, 'ADMIN')

  return cookie
}

export async function setRole(
  app: INestApplication,
  role: string,
): Promise<void> {
  await app
    .get(DatabaseService)
    .db.$client.query('update users set role = $1', [role])
}

export async function insertCategory(
  app: INestApplication,
  name: string,
  slug: string,
): Promise<string> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string }>(
      'insert into categories (name, slug, position) values ($1, $2, 0) returning id',
      [name, slug],
    )

  return rows[0]?.id ?? ''
}

export async function createProduct(
  app: INestApplication,
  cookie: string,
  categoryId: string,
  changes: object = {},
): Promise<string> {
  const input = { ...AIR_MAX, categoryId, ...changes }

  await askAs(app, cookie, CREATE_PRODUCT, { input })

  return findId(
    app,
    `update products set is_withdrawn = false, published_at = now()
     where slug = $1 returning id`,
    input.slug,
  )
}

export async function findId(
  app: INestApplication,
  query: string,
  value: unknown,
): Promise<string> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string }>(query, [value])

  return rows[0]?.id ?? ''
}

export async function removeProducts(app: INestApplication): Promise<void> {
  const { db } = app.get(DatabaseService)

  await db.$client.query('delete from products')
  await db.$client.query('delete from categories')
}

export async function countQueries(
  app: INestApplication,
  ask: () => Promise<unknown>,
): Promise<number> {
  const query = jest.spyOn(app.get(DatabaseService).db.$client, 'query')

  await ask()

  const count = query.mock.calls.length

  query.mockRestore()

  return count
}
