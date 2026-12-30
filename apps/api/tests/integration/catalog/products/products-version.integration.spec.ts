import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { CHANGE_STOCK } from '@tests/support/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'

const UPDATE_VERSIONED = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { name version }
}`

const VERSIONED = `query ($id: ID!) {
  adminProduct(id: $id) { name version }
}`

describe('version of a product', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let id: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await removeProducts(app)

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    id = await createProduct(app, cookie, categoryId)
  })

  afterAll(() => app.close())

  function update(input: object): Promise<unknown> {
    return askAs(app, cookie, UPDATE_VERSIONED, { id, input })
  }

  function read(): Promise<unknown> {
    return askAs(app, cookie, VERSIONED, { id })
  }

  test('starts at 1 and grows with every change that passes', async () => {
    expect(await read()).toHaveProperty('data.adminProduct.version', 1)

    expect(await update({ name: 'Air Force' })).toHaveProperty(
      'data.updateProduct.version',
      2,
    )
    expect(await update({})).toHaveProperty('data.updateProduct.version', 3)
  })

  test('takes the version that was read', async () => {
    const body = await update({ name: 'Air Force', version: 1 })

    expect(body).toHaveProperty('data.updateProduct', {
      name: 'Air Force',
      version: 2,
    })
  })

  test('refuses an older version and changes nothing', async () => {
    await update({ name: 'Air Force' })

    const body = await update({ name: 'Air Jordan', version: 1 })

    expect(body).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
    )
    expect(await read()).toHaveProperty('data.adminProduct', {
      name: 'Air Force',
      version: 2,
    })
  })

  test('does not grow with a change that was refused', async () => {
    await update({ oldPrice: 1 })

    expect(await read()).toHaveProperty('data.adminProduct.version', 1)
  })

  test.each([null, 0])('refuses %s as a version', async (version) => {
    const body = await update({ version })

    expect(body).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'INVALID' }),
    )
  })

  test('does not grow with the stock', async () => {
    const sizeId = await findId(
      app,
      'select id from product_sizes where size > $1 limit 1',
      0,
    )

    await askAs(app, cookie, CHANGE_STOCK, {
      input: { changes: [{ sizeId, change: 3 }] },
    })

    expect(await read()).toHaveProperty('data.adminProduct.version', 1)
  })
})
