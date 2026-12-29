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
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'

const CREATE = `mutation ($input: CategoryInput!) {
  createCategory(input: $input) { id }
}`

const UPDATE = `mutation ($id: ID!, $input: UpdateCategoryInput!) {
  updateCategory(id: $id, input: $input) { id }
}`

const MOVE = `mutation ($id: ID!, $place: Int!) {
  moveCategory(id: $id, place: $place) { id }
}`

const DELETE = 'mutation ($id: ID!) { deleteCategory(id: $id) }'

function change(field: string, before: string | null, after: string) {
  return { field, detail: null, before, after }
}

describe('journal of categories', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let manager: string
  let id: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    manager = await registerStaff(app, 'm@example.com', 'MANAGER')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from categories')
    await database.db.$client.query(
      `insert into categories (name, slug, position)
       values ('Boots', 'boots', 1)`,
    )
    await ask(CREATE, { input: { name: 'Running', slug: 'running' } })

    const { rows } = await database.db.$client.query<{ id: string }>(
      `select id from categories where slug = 'running'`,
    )

    id = rows[0]?.id ?? ''
    await forgetJournal(app)
  })

  afterAll(() => app.close())

  function ask(query: string, variables: object): Promise<unknown> {
    return askAs(app, admin, query, variables)
  }

  function entry(
    action: string,
    subjectName: string,
    changes: object[],
  ): object {
    return {
      id: expect.any(String),
      createdAt: expect.any(String),
      section: 'CATEGORIES',
      action,
      subjectId: id,
      subjectName,
      author: {
        id: expect.any(String),
        name: 'admin@example.com',
        role: 'ADMIN',
      },
      changes,
    }
  }

  test('records a new category with its address', async () => {
    await ask(CREATE, { input: { name: 'Court', slug: 'court' } })

    expect(await readEntries(app, admin)).toEqual([
      {
        ...entry('CATEGORY_CREATED', 'Court', [change('SLUG', null, 'court')]),
        subjectId: expect.any(String),
      },
    ])
  })

  test('records what of a category became different', async () => {
    await ask(UPDATE, { id, input: { name: 'Trail', slug: 'trail' } })

    expect(await readEntries(app, admin)).toEqual([
      entry('CATEGORY_CHANGED', 'Trail', [
        change('NAME', 'Running', 'Trail'),
        change('SLUG', 'running', 'trail'),
      ]),
    ])
  })

  test('records the place of the category that was moved', async () => {
    await ask(MOVE, { id, place: 1 })

    expect(await readEntries(app, admin)).toEqual([
      entry('CATEGORY_CHANGED', 'Running', [change('POSITION', '2', '1')]),
    ])
  })

  test('records a deletion', async () => {
    await ask(DELETE, { id })

    expect(await readEntries(app, admin)).toEqual([
      entry('CATEGORY_DELETED', 'Running', []),
    ])
  })

  test('records nothing without a difference', async () => {
    await ask(UPDATE, { id, input: { name: 'Running', slug: 'running' } })
    await ask(MOVE, { id, place: 2 })
    await ask(UPDATE, { id, input: {} })

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('does not show a manager the categories', async () => {
    await ask(DELETE, { id })

    expect(await readEntries(app, manager)).toEqual([])
  })

  test.each([
    ['created', CREATE, { input: { name: 'Court', slug: 'court' } }],
    ['changed', UPDATE, { input: { name: 'Trail' } }],
    ['moved', MOVE, { place: 1 }],
    ['deleted', DELETE, {}],
  ])(
    'keeps a category that can not be %s in the journal',
    async (_, mutation, variables) => {
      await database.db.$client.query(
        'alter table journal_entries add constraint no_entries check (false) not valid',
      )

      const answer = await ask(mutation, { id, ...variables })

      await database.db.$client.query(
        'alter table journal_entries drop constraint no_entries',
      )

      const { rows } = await database.db.$client.query(
        'select name, position from categories order by position',
      )

      expect(answer).toMatchObject({ errors: expect.any(Array) })
      expect(rows).toEqual([
        { name: 'Boots', position: 1 },
        { name: 'Running', position: 2 },
      ])
    },
  )
})
