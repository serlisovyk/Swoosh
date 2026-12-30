import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import {
  JournalAction,
  JournalField,
  JournalSection,
  UserRole,
} from '@/shared/graphql/generated'
import type { JournalOverrides } from '@/tests/types'
import {
  AUTHOR_ID,
  createJournalAnswer,
  createJournalChange,
  createJournalEntry,
  createRefusal,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubOrderApi,
} from '@/tests/utils'

function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole('combobox', { name: label }))

  const list = screen.getByRole('listbox', { name: label, hidden: true })

  fireEvent.click(
    within(list).getByRole('option', { name: option, hidden: true }),
  )
}

function stubJournalApi(role?: UserRole) {
  const api = stubOrderApi(undefined, role)
  api.journal.mockReturnValue(createJournalAnswer())

  return api
}

function createRequestEntry(overrides: JournalOverrides) {
  const sentAt = new Date('2026-12-27T14:05:00').toISOString()

  return createJournalEntry({
    section: JournalSection.REQUESTS,
    subjectId: 'request-1',
    subjectName: `${sentAt.slice(0, 10)} ${sentAt.slice(11, 16)} UTC`,
    ...overrides,
  })
}

describe('JournalList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows who did what with an order, and links to it', async () => {
    stubJournalApi()

    const { router } = renderPanel('/journal')

    const row = within(await findRow('10214'))

    expect(row.getByText(/^Dec 28, 2026, 2:10\sPM$/)).toBeDefined()
    expect(row.getByText('Maria')).toBeDefined()
    expect(row.getByText('Status changed')).toBeDefined()
    expect(row.getByText('Status: Processing → Completed')).toBeDefined()

    fireEvent.click(row.getByRole('link', { name: 'Order 10214' }))

    await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

    expect(router.state.location.pathname).toBe('/orders/order-10214')
  })

  test('links to a product and signs the shop', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createJournalEntry({
          author: null,
          action: JournalAction.PRODUCT_CHANGED,
          section: JournalSection.PRODUCTS,
          subjectName: 'Harbor Low',
          changes: [
            createJournalChange({
              field: JournalField.PRICE,
              before: '13900',
              after: '11900',
            }),
          ],
        }),
      ]),
    )

    renderPanel('/journal')

    const row = within(await findRow('Harbor Low'))

    expect(row.getByText('Shop')).toBeDefined()
    expect(row.getByText('Price: $139 → $119')).toBeDefined()
    expect(
      row.getByRole('link', { name: 'Harbor Low' }).getAttribute('href'),
    ).toMatch(/^\/products\//)
  })

  test('shows the codes that the panel does not know as they are', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createJournalEntry({
          action: 'ORDER_MERGED',
          section: 'PARCELS',
          subjectName: 'Parcel 7',
          changes: [
            createJournalChange({ field: 'WEIGHT', before: '1', after: '2' }),
            createJournalChange({ after: 'LOST' }),
          ],
        }),
      ]),
    )

    renderPanel('/journal')

    const row = within(await findRow('Parcel 7'))

    expect(row.getByText('ORDER_MERGED')).toBeDefined()
    expect(row.getByText('WEIGHT: 1 → 2')).toBeDefined()
    expect(row.getByText('Status: Processing → LOST')).toBeDefined()
    expect(row.queryByRole('link')).toBeNull()
  })

  test('keeps the name of the time of each entry of one person', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createJournalEntry({ id: '2', subjectName: '10215' }),
        createJournalEntry({
          author: { __typename: 'JournalAuthor', name: 'Maria Lee' },
        }),
      ]),
    )

    renderPanel('/journal')

    expect(within(await findRow('10214')).getByText('Maria Lee')).toBeDefined()
    expect(within(await findRow('10215')).getByText('Maria')).toBeDefined()
  })

  test('takes the filters and the page from the address', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(createJournalAnswer(undefined, 45))

    renderPanel(`/journal?section=orders&author=${AUTHOR_ID}&page=2`)

    await findRow('10214')

    expect(api.journal).toHaveBeenCalledWith({
      input: {
        page: 2,
        pageSize: 20,
        section: JournalSection.ORDERS,
        authorId: AUTHOR_ID,
      },
    })
    expect(screen.getByText('21 to 21 of 45')).toBeDefined()
  })

  test('keeps the chosen person and section in the address', async () => {
    const api = stubJournalApi()

    const { router } = renderPanel('/journal')

    await findRow('10214')
    choose('Person', 'Maria')
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?author=${AUTHOR_ID}`),
    )
    choose('Section', 'Products')

    await waitFor(() =>
      expect(api.journal).toHaveBeenLastCalledWith({
        input: {
          page: 1,
          pageSize: 20,
          section: JournalSection.PRODUCTS,
          authorId: AUTHOR_ID,
        },
      }),
    )

    expect(router.state.location.search).toBe(
      `?author=${AUTHOR_ID}&section=products`,
    )
  })

  test.each([
    [
      JournalAction.INDIVIDUAL_ORDER_STATUS_CHANGED,
      'Custom order',
      '/leads/custom-orders/request-1',
    ],
    [
      JournalAction.CONTACT_REQUEST_NOTE_CHANGED,
      'Message',
      '/leads/messages/request-1',
    ],
  ])(
    'names a request of %s in local time and links to it',
    async (action, noun, href) => {
      const api = stubJournalApi()
      api.journal.mockReturnValue(
        createJournalAnswer([createRequestEntry({ action })]),
      )

      renderPanel('/journal')

      const row = within(await findRow(`${noun} of`))
      const link = row.getByRole('link', {
        name: /of Dec 27, 2026, 2:05\sPM$/,
      })

      expect(link.getAttribute('href')).toBe(href)
    },
  )

  test('words the status of a request', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createRequestEntry({
          action: JournalAction.INDIVIDUAL_ORDER_STATUS_CHANGED,
          changes: [
            createJournalChange({ before: 'NEW', after: 'IN_PROGRESS' }),
          ],
        }),
      ]),
    )

    renderPanel('/journal')

    const row = within(await findRow('Custom order of'))

    expect(row.getByText('Custom order status changed')).toBeDefined()
    expect(row.getByText('Status: New → In progress')).toBeDefined()
  })

  test('names a review by its product and words its statuses', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createJournalEntry({
          action: JournalAction.REVIEW_STATUS_CHANGED,
          section: JournalSection.REVIEWS,
          subjectName: 'Harbor Low',
          changes: [
            createJournalChange({ before: 'PENDING', after: 'PUBLISHED' }),
          ],
        }),
      ]),
    )

    renderPanel('/journal')

    const row = within(await findRow('Harbor Low'))

    expect(row.getByText('Review status changed')).toBeDefined()
    expect(row.getByText('Status: Pending → Published')).toBeDefined()
    expect(
      row
        .getByRole('link', { name: 'Review of Harbor Low' })
        .getAttribute('href'),
    ).toBe('/reviews?status=published')
  })

  test('says that a deletion changed nothing, and links nowhere', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createRequestEntry({
          action: JournalAction.CONTACT_REQUEST_DELETED,
          changes: [],
        }),
      ]),
    )

    renderPanel('/journal')

    const row = within(await findRow('Message of'))

    expect(row.getByText('Message deleted')).toBeDefined()
    expect(row.getByText('None')).toBeDefined()
    expect(row.queryByRole('list')).toBeNull()
    expect(row.queryByRole('link')).toBeNull()
  })

  test('offers a manager no section of the products', async () => {
    const api = stubJournalApi(UserRole.MANAGER)

    renderPanel('/journal?section=products')

    await findRow('10214')

    expect(api.journal).toHaveBeenCalledWith({
      input: { page: 1, pageSize: 20 },
    })

    fireEvent.click(screen.getByRole('combobox', { name: 'Section' }))

    const list = screen.getByRole('listbox', { name: 'Section', hidden: true })
    const options = within(list).getAllByRole('option', { hidden: true })

    expect(options.map((option) => option.textContent)).toEqual([
      'All',
      'Orders',
      'Requests',
      'Reviews',
    ])
  })

  test('says that there are no entries yet', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(createJournalAnswer([]))

    renderPanel('/journal')

    expect(await screen.findByText('No entries yet')).toBeDefined()
  })

  test('clears the filters that match nothing', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValueOnce(createJournalAnswer([]))

    const { router } = renderPanel(`/journal?author=${AUTHOR_ID}`)

    await screen.findByText('No entries match')
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    await findRow('10214')

    expect(router.state.location.search).toBe('')
  })

  test('retries a list that failed', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValueOnce(createRefusal(API_FAILURE_CODE.INTERNAL))

    renderPanel('/journal')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findRow('10214')).toBeDefined()
  })

  test('goes back from a page past the last one', async () => {
    const api = stubJournalApi()
    api.journal.mockReturnValue(createJournalAnswer(undefined, 21))

    const { router } = renderPanel('/journal?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })
})
