import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { createTestApp, sendQuery } from '@/tests/utils/app.utils'
import { resetDatabase } from '@/tests/utils/database.utils'

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('reading categories', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)
  })

  beforeEach(async () => {
    await database.db.$client.query('truncate categories')
  })

  afterAll(async () => {
    await app.close()
  })

  async function insert(
    name: string,
    slug: string,
    position: number,
  ): Promise<void> {
    await database.db.$client.query(
      'insert into categories (name, slug, position) values ($1, $2, $3)',
      [name, slug, position],
    )
  }

  test('gives an empty list of an empty shop', async () => {
    expect(await sendQuery(app, '{ categories { slug } }')).toEqual({
      data: { categories: [] },
    })
  })

  test('orders the list by position, then by name', async () => {
    await insert('Sneakers', 'sneakers', 2)
    await insert('boots', 'boots', 2)
    await insert('Sandals', 'sandals', 1)

    expect(await sendQuery(app, '{ categories { slug } }')).toEqual({
      data: {
        categories: [
          { slug: 'sandals' },
          { slug: 'boots' },
          { slug: 'sneakers' },
        ],
      },
    })
  })

  test('gives no more than 100 categories', async () => {
    await database.db.$client.query(
      `insert into categories (name, slug, position)
       select 'name ' || number, 'slug-' || number, 0
       from generate_series(1, 101) as number`,
    )

    const response = await sendQuery(app, '{ categories { slug } }')

    expect(response).toHaveProperty('data.categories.length', 100)
  })

  test('gives one category by its slug', async () => {
    await insert('Sneakers', 'sneakers', 3)

    const response = await sendQuery(
      app,
      '{ category(slug: "sneakers") { id name slug position } }',
    )

    expect(response).toEqual({
      data: {
        category: {
          id: expect.any(String),
          name: 'Sneakers',
          slug: 'sneakers',
          position: 3,
        },
      },
    })
  })

  test('says that there is no category with a slug', async () => {
    expect(
      await sendQuery(app, '{ category(slug: "boots") { id } }'),
    ).toMatchObject(refusal({ code: 'NOT_FOUND' }))
  })

  test.each([
    ['of a wrong format', 'Air Max'],
    ['that is too long', 'a'.repeat(101)],
  ])('refuses a slug %s', async (_, slug) => {
    const response = await sendQuery(
      app,
      'query ($slug: String!) { category(slug: $slug) { id } }',
      { slug },
    )

    expect(response).toMatchObject(refusal({ code: 'VALIDATION_FAILED' }))
  })
})
