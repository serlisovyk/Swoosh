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
import {
  createTestApp,
  postQuery,
  sendQuery,
} from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { registerAdmin, setRole } from '@tests/support/utils/products.utils'

const MOVE = `mutation ($id: ID!, $place: Int!) {
  moveCategory(id: $id, place: $place) { slug position }
}`

const CREATE = `mutation ($input: CategoryInput!) {
  createCategory(input: $input) { slug }
}`

function toAnswer(...slugs: string[]) {
  const moveCategory = slugs.map((slug, index) => ({
    slug,
    position: index + 1,
  }))

  return { data: { moveCategory } }
}

describe('the order of categories', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let ids: Record<string, string>

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from categories')
    await setRole(app, 'ADMIN')

    const { rows } = await database.db.$client.query<{
      id: string
      slug: string
    }>(
      `insert into categories (name, slug, position)
       values ('Running', 'running', 1), ('Boots', 'boots', 5),
              ('Sandals', 'sandals', 5), ('Court', 'court', 9)
       returning id, slug`,
    )

    ids = Object.fromEntries(rows.map(({ id, slug }) => [slug, id]))
  })

  afterAll(() => app.close())

  function move(slug: string, place: number): Promise<unknown> {
    return askAs(app, cookie, MOVE, { id: ids[slug], place })
  }

  function create(slug: string): Promise<unknown> {
    const input = { name: slug, slug }

    return askAs(app, cookie, CREATE, { input })
  }

  async function findSlugs(): Promise<unknown> {
    return sendQuery(app, '{ categories { slug position } }')
  }

  async function findPositions(): Promise<number[]> {
    const { rows } = await database.db.$client.query<{ position: number }>(
      'select position from categories order by position',
    )

    return rows.map(({ position }) => position)
  }

  test.each([
    ['up', 'court', 2, ['running', 'court', 'boots', 'sandals']],
    ['down', 'running', 3, ['boots', 'sandals', 'running', 'court']],
    [
      'to the first place',
      'sandals',
      1,
      ['sandals', 'running', 'boots', 'court'],
    ],
    ['past the end', 'running', 100, ['boots', 'sandals', 'court', 'running']],
  ])(
    'moves a category %s and numbers the rest again',
    async (_, slug, place, slugs) => {
      expect(await move(slug, place)).toEqual(toAnswer(...slugs))
      expect(await findPositions()).toEqual([1, 2, 3, 4])
    },
  )

  test('changes nothing for the place a category already has', async () => {
    expect(await move('boots', 2)).toMatchObject({
      data: { moveCategory: [{ slug: 'running' }, { slug: 'boots' }, {}, {}] },
    })
    expect(await findPositions()).toEqual([1, 5, 5, 9])
  })

  test('keeps a whole order after two moves at once', async () => {
    await Promise.all([move('court', 1), move('running', 4)])

    expect(await findPositions()).toEqual([1, 2, 3, 4])
    expect(await findSlugs()).toMatchObject({
      data: {
        categories: [
          { slug: 'court' },
          { slug: 'boots' },
          { slug: 'sandals' },
          { slug: 'running' },
        ],
      },
    })
  })

  test('gives two categories created at once two places', async () => {
    await database.db.$client.query('delete from categories')

    await Promise.all(['trail', 'court'].map(create))

    expect(await findPositions()).toEqual([1, 2])
  })

  test('refuses a place before the first one', async () => {
    expect(await move('boots', 0)).toMatchObject(
      refusal('VALIDATION_FAILED', { place: 'INVALID' }),
    )
    expect(await findPositions()).toEqual([1, 5, 5, 9])
  })

  test('moves a category by its id in capitals', async () => {
    const id = ids['court']?.toUpperCase()

    const answer = await askAs(app, cookie, MOVE, { id, place: 1 })

    expect(answer).toEqual(toAnswer('court', 'running', 'boots', 'sandals'))
  })

  test('refuses a place over the most that the list gives', async () => {
    expect(await move('boots', 101)).toMatchObject(
      refusal('VALIDATION_FAILED', { place: 'INVALID' }),
    )
    expect(await findPositions()).toEqual([1, 5, 5, 9])
  })

  test('says that there is no category to be moved', async () => {
    expect(
      await askAs(app, cookie, MOVE, { id: UNKNOWN_ID, place: 1 }),
    ).toMatchObject(refusal('NOT_FOUND'))
    expect(
      await askAs(app, cookie, MOVE, { id: 'sneakers', place: 1 }),
    ).toMatchObject(refusal('BAD_REQUEST'))
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('does not let %s move categories', async (_, role, code) => {
    if (role) await setRole(app, role)

    const headers = role ? { cookie } : undefined
    const variables = { id: ids['court'], place: 1 }

    const response = await postQuery(app, MOVE, variables, headers)

    expect(await response.json()).toMatchObject(refusal(code))
    expect(await findPositions()).toEqual([1, 5, 5, 9])
  })
})
