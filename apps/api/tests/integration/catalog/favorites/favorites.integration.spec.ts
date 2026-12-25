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
import { FAVORITES_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const ADD = `mutation ($input: AddFavoritesInput!) {
  addFavorites(input: $input)
}`

const REMOVE = `mutation ($id: ID!) {
  removeFavorite(id: $id)
}`

const IDS = '{ favoriteProductIds }'

const CARD = `
  id name slug price oldPrice discountPercent isHit isNew isInStock
  category { name slug }
  colors { name hex }
  photos { alt sizes { url width height } }
`

const FAVORITES = `query ($input: FavoritesInput!) {
  favorites(input: $input) { total items { ${CARD} } }
}`

const CATALOG = `{
  favorites: products(input: {}) { total items { ${CARD} } }
}`

function marked(...ids: string[]): object {
  return { data: { favoriteProductIds: ids } }
}

function found(total: number, ...slugs: string[]): object {
  return {
    data: { favorites: { total, items: slugs.map((slug) => ({ slug })) } },
  }
}

describe('favorites', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let stranger: string
  let categoryId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    admin = await registerAdmin(app)
    buyer = await registerCustomer(app, 'buyer@example.com', 'secret123')
    stranger = await registerCustomer(app, 'other@example.com', 'secret123')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from favorites')
    await removeProducts(app)

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')
  })

  afterAll(async () => {
    await app.close()
  })

  function create(slug: string): Promise<string> {
    return createProduct(app, admin, categoryId, { slug })
  }

  function add(productIds: string[], cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, ADD, { input: { productIds } })
  }

  function remove(id: string, cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, REMOVE, { id })
  }

  function ids(cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, IDS)
  }

  function list(input: object = {}, cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, FAVORITES, { input })
  }

  async function withdraw(slug: string): Promise<void> {
    await database.db.$client.query(
      'update products set is_withdrawn = true where slug = $1',
      [slug],
    )
  }

  async function countFavorites(): Promise<number> {
    const { rows } = await database.db.$client.query('select from favorites')

    return rows.length
  }

  async function addPastLimit(): Promise<string> {
    await database.db.$client.query(
      `insert into products
         (name, slug, description, price, gender, category_id, is_hit, is_new)
       select 'Shoe', 'shoe-' || number, 'Light', 100, 'MEN', $1, false, false
       from generate_series(1, $2::int) as number`,
      [categoryId, FAVORITES_MAX + 1],
    )

    await database.db.$client.query(
      `insert into favorites (user_id, product_id, created_at)
       select users.id, products.id,
         now() - split_part(slug, '-', 2)::int * interval '1 minute'
       from products, users
       where users.email = 'buyer@example.com'`,
    )

    return findId(
      app,
      'select id from products where slug = $1',
      `shoe-${FAVORITES_MAX + 1}`,
    )
  }

  test.each([
    [ADD, { input: { productIds: [UNKNOWN_ID] } }],
    [REMOVE, { id: UNKNOWN_ID }],
    [IDS, {}],
    [FAVORITES, { input: {} }],
  ])('refuses a guest: %s', async (query, variables) => {
    expect(await sendQuery(app, query, variables)).toMatchObject({
      errors: [{ extensions: { code: 'UNAUTHORIZED' } }],
    })
  })

  test('adds products, the last added first', async () => {
    const first = await create('first')
    const second = await create('second')

    expect(await add([second])).toEqual({ data: { addFavorites: true } })

    await add([first])

    expect(await ids()).toEqual(marked(first, second))
  })

  test('moves a repeated product to the top', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first])
    await add([second])

    expect(await add([first, first])).toEqual({ data: { addFavorites: true } })
    expect(await ids()).toEqual(marked(first, second))
    expect(await countFavorites()).toBe(2)
  })

  test('takes an id in capital letters', async () => {
    const id = await create('first')

    await add([id.toUpperCase()])

    expect(await ids()).toEqual(marked(id))
  })

  test('takes two opposite orders of the same ids at once', async () => {
    const productIds = [
      await create('first'),
      await create('second'),
      await create('third'),
    ].toSorted((left, right) => left.localeCompare(right))

    await add(productIds)

    const holder = await database.db.$client.connect()

    await holder.query('begin')
    await holder.query(
      'select from favorites where product_id = $1 for update',
      [productIds[1]],
    )

    const answers = Promise.all([add(productIds), add(productIds.toReversed())])

    try {
      await waitForLockWaits(database.db, 2)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    const added = { data: { addFavorites: true } }

    expect(await answers).toEqual([added, added])
  })

  test('joins the favorites of a guest with the stored ones', async () => {
    const stored = await create('stored')
    const chosen = await create('chosen')
    const withdrawn = await create('withdrawn')

    await withdraw('withdrawn')
    await add([stored])

    expect(await add([stored, UNKNOWN_ID, withdrawn, chosen])).toEqual({
      data: { addFavorites: true },
    })
    expect(await ids()).toMatchObject({
      data: {
        favoriteProductIds: expect.arrayContaining([chosen, stored]),
      },
    })
    expect(await countFavorites()).toBe(2)
  })

  test.each([[[]], [[UNKNOWN_ID]]])(
    'adds nothing for %j',
    async (productIds) => {
      expect(await add(productIds)).toEqual({ data: { addFavorites: true } })
      expect(await countFavorites()).toBe(0)
    },
  )

  test.each([
    [
      'too many ids',
      Array<string>(FAVORITES_MAX + 1).fill(UNKNOWN_ID),
      'TOO_LONG',
    ],
    ['a wrong id', ['air-max'], 'INVALID'],
  ])('refuses %s', async (_, productIds, code) => {
    expect(await add(productIds)).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { productIds: code },
          },
        },
      ],
    })
  })

  test('removes a product, also one that is not a favorite', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first])
    await add([second])

    expect(await remove(first)).toEqual({ data: { removeFavorite: true } })
    expect(await remove(first)).toEqual({ data: { removeFavorite: true } })
    expect(await remove(UNKNOWN_ID)).toEqual({ data: { removeFavorite: true } })
    expect(await ids()).toEqual(marked(second))
  })

  test('refuses to remove a wrong id', async () => {
    expect(await remove('air-max')).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test('keeps the favorites of each user apart', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first])
    await add([second], stranger)
    await remove(first, stranger)

    expect(await ids()).toEqual(marked(first))
    expect(await ids(stranger)).toEqual(marked(second))
    expect(await list()).toMatchObject(found(1, 'first'))
    expect(await list({}, stranger)).toMatchObject(found(1, 'second'))
  })

  test('still names a withdrawn product', async () => {
    const id = await create('first')

    await add([id])
    await withdraw('first')

    expect(await ids()).toEqual(marked(id))
  })

  test('lists nothing before the first favorite', async () => {
    await create('first')

    expect(await list()).toEqual(found(0))
  })

  test('lists the cards of the catalog', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first])
    await add([second])

    expect(await list()).toEqual(await sendQuery(app, CATALOG))
  })

  test('hides a withdrawn product until it is on sale again', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first])
    await add([second])
    await withdraw('second')

    expect(await list()).toMatchObject(found(1, 'first'))

    await database.db.$client.query('update products set is_withdrawn = false')

    expect(await list()).toMatchObject(found(2, 'second', 'first'))
  })

  test('gives the favorites in pages, the last added first', async () => {
    const first = await create('first')
    const second = await create('second')
    const third = await create('third')

    await add([second])
    await add([third])
    await add([first])

    expect(await list({ pageSize: 2 })).toMatchObject(
      found(3, 'first', 'third'),
    )
    expect(await list({ page: 2, pageSize: 2 })).toMatchObject(
      found(3, 'second'),
    )
    expect(await list({ page: 3, pageSize: 2 })).toEqual(found(3))
  })

  test('refuses a page that is too large', async () => {
    expect(await list({ pageSize: 101 })).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { pageSize: 'INVALID' },
          },
        },
      ],
    })
  })

  test('gives only the favorites added last up to the limit', async () => {
    const oldest = await addPastLimit()

    const answer = await ids()

    expect(answer).toMatchObject({
      data: { favoriteProductIds: expect.not.arrayContaining([oldest]) },
    })
    expect(JSON.stringify(answer).match(/[0-9a-f-]{36}/g)).toHaveLength(
      FAVORITES_MAX,
    )
    expect(await list({ pageSize: 1 })).toMatchObject({
      data: { favorites: { total: FAVORITES_MAX } },
    })
  })

  test('brings back a favorite from past the limit', async () => {
    const oldest = await addPastLimit()

    await add([oldest])

    expect(await ids()).toMatchObject({
      data: { favoriteProductIds: expect.arrayContaining([oldest]) },
    })
  })

  test('goes with its user and its product', async () => {
    const first = await create('first')
    const second = await create('second')

    await add([first, second])
    await add([first], stranger)

    await database.db.$client.query('delete from products where id = $1', [
      second,
    ])

    expect(await countFavorites()).toBe(2)

    await database.db.$client.query(
      "delete from users where email = 'other@example.com'",
    )

    expect(await countFavorites()).toBe(1)
  })
})
