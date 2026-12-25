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
import {
  createTestApp,
  postQuery,
  sendQuery,
} from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const REGISTER = `mutation {
  register(input: { email: "buyer@example.com", password: "secret123" }) {
    id
  }
}`

const CREATE = `mutation ($input: CategoryInput!) {
  createCategory(input: $input) { id name slug position }
}`

const UPDATE = `mutation ($id: ID!, $input: UpdateCategoryInput!) {
  updateCategory(id: $id, input: $input) { name slug position }
}`

const DELETE = 'mutation ($id: ID!) { deleteCategory(id: $id) }'

const SNEAKERS = { name: 'Café sneakers', slug: 'sneakers', position: 1 }

const BOOTS = { name: 'Boots', slug: 'boots', position: 2 }

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('categories', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await register()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from products')
    await database.db.$client.query('delete from categories')
    await changeRole('ADMIN')
  })

  afterAll(async () => {
    await app.close()
  })

  async function register(): Promise<string> {
    acceptCaptcha()

    const headers = { 'cf-turnstile-token': 'a-token' }

    const response = await postQuery(app, REGISTER, undefined, headers)

    jest.restoreAllMocks()

    const [pair = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    return pair
  }

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query('update users set role = $1', [role])
  }

  async function ask(query: string, variables?: object): Promise<unknown> {
    const response = await postQuery(app, query, variables, { cookie })

    return response.json()
  }

  async function create(input: typeof SNEAKERS): Promise<string> {
    await ask(CREATE, { input })

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from categories where slug = $1',
      [input.slug],
    )

    return rows[0]?.id ?? ''
  }

  async function findAll(): Promise<unknown> {
    return sendQuery(app, '{ categories { name slug position } }')
  }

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
    await insert('Running', 'for-running', 2)
    await insert('boots', 'winter-boots', 2)
    await insert('Sandals', 'sandals', 1)

    expect(await sendQuery(app, '{ categories { slug } }')).toEqual({
      data: {
        categories: [
          { slug: 'sandals' },
          { slug: 'winter-boots' },
          { slug: 'for-running' },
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

  test('lets an administrator create, change and delete', async () => {
    expect(await ask(CREATE, { input: SNEAKERS })).toEqual({
      data: { createCategory: { id: expect.any(String), ...SNEAKERS } },
    })

    const id = await create(BOOTS)

    expect(await ask(UPDATE, { id, input: { position: 0 } })).toEqual({
      data: { updateCategory: { ...BOOTS, position: 0 } },
    })
    expect(await ask(DELETE, { id })).toEqual({
      data: { deleteCategory: true },
    })
    expect(await findAll()).toEqual({ data: { categories: [SNEAKERS] } })
  })

  test('changes nothing for an empty input', async () => {
    const id = await create(SNEAKERS)

    expect(await ask(UPDATE, { id, input: {} })).toEqual({
      data: { updateCategory: SNEAKERS },
    })
  })

  test('trims the name', async () => {
    await create({ ...SNEAKERS, name: '  Café sneakers  ' })

    expect(await findAll()).toEqual({ data: { categories: [SNEAKERS] } })
  })

  test.each([
    ['name', { ...BOOTS, name: 'CAFÉ SNEAKERS' }],
    ['slug', { ...BOOTS, slug: 'sneakers' }],
  ])('refuses a taken %s', async (field, input) => {
    await create(SNEAKERS)

    const taken = refusal({
      code: 'VALIDATION_FAILED',
      fields: { [field]: 'TAKEN' },
    })

    expect(await ask(CREATE, { input })).toMatchObject(taken)

    const id = await create(BOOTS)

    expect(await ask(UPDATE, { id, input })).toMatchObject(taken)
    expect(await findAll()).toEqual({
      data: { categories: [SNEAKERS, BOOTS] },
    })
  })

  test.each([
    ['name', { ...BOOTS, name: 'café sneakers' }],
    ['slug', { ...BOOTS, slug: 'sneakers' }],
  ])(
    'creates one category when two with one %s come at once',
    async (field, other) => {
      const answers = await Promise.all([
        ask(CREATE, { input: SNEAKERS }),
        ask(CREATE, { input: other }),
      ])

      expect(JSON.stringify(answers)).toContain(`"fields":{"${field}":"TAKEN"}`)
      expect(await findAll()).toHaveProperty('data.categories.length', 1)
    },
  )

  test.each([
    ['an empty name', { name: ' ' }, { name: 'REQUIRED' }],
    ['a long name', { name: 'a'.repeat(101) }, { name: 'TOO_LONG' }],
    ['a wrong slug', { slug: 'Air Max' }, { slug: 'INVALID' }],
    ['a long slug', { slug: 'a'.repeat(101) }, { slug: 'TOO_LONG' }],
    ['a negative position', { position: -1 }, { position: 'INVALID' }],
    ['a large position', { position: 1001 }, { position: 'INVALID' }],
  ])('refuses %s', async (_, change, fields) => {
    const refused = refusal({ code: 'VALIDATION_FAILED', fields })

    expect(
      await ask(CREATE, { input: { ...SNEAKERS, ...change } }),
    ).toMatchObject(refused)

    const id = await create(BOOTS)

    expect(await ask(UPDATE, { id, input: change })).toMatchObject(refused)
  })

  test.each([
    ['name', 'REQUIRED'],
    ['slug', 'REQUIRED'],
    ['position', 'INVALID'],
  ])('refuses null as the new %s', async (field, error) => {
    const id = await create(SNEAKERS)

    expect(await ask(UPDATE, { id, input: { [field]: null } })).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED', fields: { [field]: error } }),
    )
  })

  test.each([
    ['a product', false],
    ['a withdrawn product', true],
  ])('refuses to delete a category with %s', async (_, isWithdrawn) => {
    const id = await create(SNEAKERS)

    await database.db.$client.query(
      `insert into products
         (name, slug, description, price, gender, category_id, is_hit, is_new, is_withdrawn)
       values ('Air Max', 'air-max', 'Shoes', 100, 'MEN', $1, false, false, $2)`,
      [id, isWithdrawn],
    )

    expect(await ask(DELETE, { id })).toMatchObject(
      refusal({ code: 'CONFLICT' }),
    )
    expect(await findAll()).toEqual({ data: { categories: [SNEAKERS] } })
  })

  test.each([
    ['changed', UPDATE, { input: { position: 1 } }],
    ['deleted', DELETE, {}],
  ])(
    'says that there is no category to be %s',
    async (_, mutation, variables) => {
      expect(
        await ask(mutation, { id: UNKNOWN_ID, ...variables }),
      ).toMatchObject(refusal({ code: 'NOT_FOUND' }))
      expect(
        await ask(mutation, { id: 'sneakers', ...variables }),
      ).toMatchObject(refusal({ code: 'BAD_REQUEST' }))
    },
  )

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s change categories', async (_, role, code) => {
    const id = await create(SNEAKERS)

    if (role) await changeRole(role)

    const headers = role ? { cookie } : undefined

    for (const [mutation, variables] of [
      [CREATE, { input: BOOTS }],
      [UPDATE, { id, input: { position: 5 } }],
      [DELETE, { id }],
    ] as const) {
      const response = await postQuery(app, mutation, variables, headers)

      expect(await response.json()).toMatchObject(refusal({ code }))
    }

    expect(await findAll()).toEqual({ data: { categories: [SNEAKERS] } })
  })
})
