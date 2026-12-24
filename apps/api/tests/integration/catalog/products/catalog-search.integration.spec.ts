import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'

const SEARCH = `query ($input: ProductsInput!) {
  products(input: $input) {
    total
    items { name }
  }
}`

function found(...names: string[]): object {
  return {
    data: {
      products: {
        total: names.length,
        items: names.map((name) => ({ name })),
      },
    },
  }
}

describe('search of the catalog', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()

    const database = app.get(DatabaseService)

    await resetDatabase(database)

    const cookie = await registerAdmin(app)

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    const names = [
      'Air Jordan 1',
      'Adidas Samba',
      'Puma Suede',
      'Retro Court',
      'Retro Trail',
    ]

    for (const [number, name] of names.entries()) {
      const changes = { name, slug: `shoe-${number}`, isHit: number === 0 }

      await createProduct(app, cookie, categoryId, changes)
    }

    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function search(text: string, filters: object = {}): Promise<unknown> {
    return sendQuery(app, SEARCH, { input: { search: text, ...filters } })
  }

  test.each([
    ['as it is written', 'Jordan', 'Air Jordan 1'],
    ['in another case', 'aIR jORDAN', 'Air Jordan 1'],
    ['by a part', 'jord', 'Air Jordan 1'],
    ['with a wrong letter', 'Jorden', 'Air Jordan 1'],
    ['with a wrong first letter', 'Gordan', 'Air Jordan 1'],
    ['with a missing letter', 'Jrdan', 'Air Jordan 1'],
    ['with an extra letter', 'Jorrdan', 'Air Jordan 1'],
    ['with a wrong letter in five', 'Saqba', 'Adidas Samba'],
    ['with a typo in two words', 'Puma Sueda', 'Puma Suede'],
  ])('finds a name %s', async (_, text, name) => {
    expect(await search(text)).toEqual(found(name))
  })

  test.each([{}, { sort: null }])(
    'puts the most alike name first, given %j',
    async (filters) => {
      expect(await search('Retro Court', filters)).toEqual(
        found('Retro Court', 'Retro Trail'),
      )
    },
  )

  test('puts the newest first among equally alike names', async () => {
    expect(await search('Retro')).toEqual(found('Retro Trail', 'Retro Court'))
  })

  test('keeps a chosen order over likeness', async () => {
    expect(await search('Retro Court', { sort: 'NEWEST' })).toEqual(
      found('Retro Trail', 'Retro Court'),
    )
  })

  test('finds nothing for another word', async () => {
    expect(await search('Reebok')).toEqual(found())
  })

  test('takes spaces alone for no search', async () => {
    expect(await search('  ', { sort: 'OLDEST' })).toEqual(
      found(
        'Air Jordan 1',
        'Adidas Samba',
        'Puma Suede',
        'Retro Court',
        'Retro Trail',
      ),
    )
  })

  test('searches among the filtered products', async () => {
    expect(await search('Samba', { isHit: true })).toEqual(found())
    expect(await search('Jordan', { isHit: true })).toEqual(
      found('Air Jordan 1'),
    )
  })

  test('refuses a text that is too long', async () => {
    expect(await search('a'.repeat(101))).toMatchObject({
      errors: [{ extensions: { fields: { search: 'TOO_LONG' } } }],
    })
  })
})
