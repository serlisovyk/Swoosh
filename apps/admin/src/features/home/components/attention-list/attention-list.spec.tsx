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
import {
  createAttentionAnswer,
  createRefusal,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

const EVERY_COUNT = {
  processingOrderCount: 3,
  failedRefundCount: 1,
  pendingReviewCount: 5,
  newIndividualOrderCount: 2,
  newContactRequestCount: 4,
  soldOutProductCount: 6,
  lowStockProductCount: 7,
}

function openHome(role: string, attention: Record<string, unknown>) {
  const api = stubApi()

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)
    if (operationName === 'Attention') return attention

    return createRefusal('INTERNAL_SERVER_ERROR')
  })

  renderPanel('/')

  return api
}

async function findList() {
  return within(await screen.findByRole('region', { name: 'Needs attention' }))
}

async function findLineNames() {
  const list = await findList()
  const links = await list.findAllByRole('link')

  return links.map((link) => link.textContent)
}

describe('AttentionList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('names every line with its number', async () => {
    openHome('ADMIN', createAttentionAnswer(EVERY_COUNT))

    expect(await findLineNames()).toEqual([
      '3 Orders to send',
      '1 Refunds that failed',
      '5 Reviews to check',
      '2 New custom orders',
      '4 New messages',
      '6 Products sold out',
      '7 Products running low',
    ])
  })

  test('leaves out a line with nothing', async () => {
    openHome('ADMIN', createAttentionAnswer({ pendingReviewCount: 5 }))

    expect(await findLineNames()).toEqual(['5 Reviews to check'])
  })

  test('says that nothing waits', async () => {
    openHome('ADMIN', createAttentionAnswer())

    const list = await findList()

    expect(await list.findByText('Nothing is waiting for you.')).toBeDefined()
    expect(list.queryByRole('link')).toBeNull()
  })

  test('leaves the lines about products from a manager', async () => {
    openHome('MANAGER', createAttentionAnswer(EVERY_COUNT))

    expect(await findLineNames()).toHaveLength(5)
    expect(screen.queryByRole('link', { name: /Products/ })).toBeNull()
  })

  test('tells a manager that nothing waits when only products do', async () => {
    openHome('MANAGER', createAttentionAnswer({ soldOutProductCount: 6 }))

    const list = await findList()

    expect(await list.findByText('Nothing is waiting for you.')).toBeDefined()
  })

  test.each([
    ['3 Orders to send', 'AdminOrders', { status: 'PROCESSING' }],
    [
      '1 Refunds that failed',
      'AdminOrders',
      { paymentStatus: 'REFUND_FAILED' },
    ],
    ['5 Reviews to check', 'AdminReviews', { status: 'PENDING' }],
    ['2 New custom orders', 'CustomOrders', { status: 'NEW' }],
    ['4 New messages', 'Messages', { status: 'NEW' }],
    [
      '6 Products sold out',
      'AdminProducts',
      { isWithdrawn: false, stock: 'SOLD_OUT' },
    ],
    [
      '7 Products running low',
      'AdminProducts',
      { isWithdrawn: false, stock: 'LOW' },
    ],
  ])('opens by "%s" what it counts', async (name, operationName, filter) => {
    const api = openHome('ADMIN', createAttentionAnswer(EVERY_COUNT))

    fireEvent.click(await screen.findByRole('link', { name }))

    await waitFor(() => {
      expect(api.request).toHaveBeenCalledWith(
        expect.objectContaining({
          operationName,
          variables: { input: expect.objectContaining(filter) },
        }),
      )
    })
  })

  test('says why it was not loaded and reads it again', async () => {
    const api = openHome('ADMIN', createRefusal('INTERNAL_SERVER_ERROR'))

    const list = await findList()
    const retryButton = await list.findByRole('button', { name: 'Try again' })

    api.answer.mockReturnValue(createAttentionAnswer({ pendingReviewCount: 5 }))
    fireEvent.click(retryButton)

    expect(
      await list.findByRole('link', { name: '5 Reviews to check' }),
    ).toBeDefined()
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Needs attention' }),
    )
  })
})
