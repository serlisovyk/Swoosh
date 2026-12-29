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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  ADMIN_PRODUCT,
  UNKNOWN_ID,
} from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'

describe('a product by its id', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let categoryId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await removeProducts(app)
    await setRole(app, 'ADMIN')

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterAll(() => app.close())

  async function addPhoto(productId: string): Promise<void> {
    await database.db.$client.query(
      `with file as (
         insert into files (key, content_type, size)
         values ('files/photo', 'image/png', 1) returning id
       )
       insert into product_photos (product_id, file_id, alt, position)
       select $1, id, 'Side view', 0 from file`,
      [productId],
    )
  }

  test.each([
    ['a guest', ''],
    ['a manager', 'MANAGER'],
    ['an administrator', 'ADMIN'],
  ])('gives %s a withdrawn product with its photos', async (_, role) => {
    const id = await createProduct(app, cookie, categoryId)

    await addPhoto(id)
    await database.db.$client.query(
      'update products set is_withdrawn = true where id = $1',
      [id],
    )
    await database.db.$client.query(
      'update product_sizes set stock = 3 where size = 42',
    )
    await setRole(app, role || 'USER')

    const answer = await askAs(app, role && cookie, ADMIN_PRODUCT, { id })

    expect(answer).toMatchObject({
      data: {
        adminProduct: {
          id,
          isWithdrawn: true,
          colors: [{ sizes: [{ size: 42, stock: 3 }] }, { name: 'White' }],
          photos: [{ alt: 'Side view', state: 'PENDING' }],
        },
      },
    })
  })

  test('says that there is no product with an id', async () => {
    expect(
      await sendQuery(app, ADMIN_PRODUCT, { id: UNKNOWN_ID }),
    ).toMatchObject(refusal('NOT_FOUND'))
  })

  test('refuses an id that is no UUID', async () => {
    expect(
      await sendQuery(app, ADMIN_PRODUCT, { id: 'air-max' }),
    ).toMatchObject(refusal('BAD_REQUEST'))
  })
})
