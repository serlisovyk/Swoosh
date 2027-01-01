import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { DeliveryMethod, OrderStatus } from '@/shared/graphql/generated'
import {
  createOrder,
  createOrderItem,
  createOrdersAnswer,
  createRefusal,
  findRow,
  getRows,
  installPopoverStubs,
  renderPanel,
  stubOrdersApi,
} from '@/tests/utils'

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

function getTabs() {
  const tabs = within(screen.getByRole('navigation', { name: 'Status' }))

  return tabs.getAllByRole('link')
}

describe('OrderList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('shows what an order holds', async () => {
    stubOrdersApi(
      createOrdersAnswer({
        items: [
          createOrder({
            items: [createOrderItem('Harbor Low'), createOrderItem('Lantern')],
          }),
        ],
      }),
    )

    renderPanel('/orders')

    const row = await findRow('10214')

    for (const text of [
      /Dec 27, 2026, 10:42\sAM/,
      'Harbor Low',
      'White',
      'and 1 more',
      'Anna Smith',
      'anna@example.com',
      'Courier',
      'Paid online',
      'Processing',
      '$139',
    ]) {
      expect(within(row).getByText(text)).toBeDefined()
    }

    expect(row.querySelectorAll('img')).toHaveLength(2)
    expect(row.querySelector('img')?.getAttribute('src')).toBe(
      'http://localhost:8334/Harbor%20Low-360.webp',
    )
    expect(screen.getByText('1 to 1 of 1')).toBeDefined()
  })

  test('counts every pair past the first and has no photo to show', async () => {
    const item = { ...createOrderItem('Harbor Low', 3), photo: null }
    stubOrdersApi(
      createOrdersAnswer({ items: [createOrder({ items: [item] })] }),
    )

    renderPanel('/orders')

    const row = await findRow('10214')

    expect(within(row).getByText('and 2 more')).toBeDefined()
    expect(row.querySelector('img')).toBeNull()
  })

  test.each([
    [DeliveryMethod.COURIER, 'Sent'],
    [DeliveryMethod.PICKUP, 'Ready for pickup'],
  ])('names a sent %s order "%s"', async (deliveryMethod, label) => {
    const order = createOrder({ deliveryMethod, status: OrderStatus.SENT })
    stubOrdersApi(createOrdersAnswer({ items: [order] }))

    renderPanel('/orders')

    const row = await findRow('10214')

    expect(within(row).getByText(label)).toBeDefined()
  })

  test.each([
    ['ONLINE', 'UNPAID', 'Not paid'],
    ['ONLINE', 'REFUNDING', 'Refunding'],
    ['ONLINE', 'REFUNDED', 'Refunded'],
    ['ONLINE', 'REFUND_FAILED', 'Refund failed'],
    ['ONLINE', null, 'Online'],
    ['CASH', null, 'Cash'],
    ['CARD_ON_RECEIPT', null, 'Card on receipt'],
  ])(
    'names the payment %s %s "%s"',
    async (paymentMethod, paymentStatus, label) => {
      const order = createOrder({ paymentMethod, paymentStatus })
      stubOrdersApi(createOrdersAnswer({ items: [order] }))

      renderPanel('/orders')

      const row = await findRow('10214')

      expect(within(row).getByText(label)).toBeDefined()
    },
  )

  test('counts the orders of each tab', async () => {
    stubOrdersApi(
      createOrdersAnswer({
        total: 214,
        processing: 8,
        sent: 4,
        completed: 183,
        cancelled: 19,
      }),
    )

    renderPanel('/orders?search=anna&page=2')

    await findRow('10214')

    expect(
      getTabs().map((tab) => [tab.textContent, tab.getAttribute('href')]),
    ).toEqual([
      ['All 214', '/orders?search=anna'],
      ['Processing 8', '/orders?search=anna&status=processing'],
      ['Sent 4', '/orders?search=anna&status=sent'],
      ['Completed 183', '/orders?search=anna&status=completed'],
      ['Cancelled 19', '/orders?search=anna&status=cancelled'],
    ])
    expect(getTabs()[0]?.getAttribute('aria-current')).toBe('page')
    expect(screen.getByText('21 to 21 of 214')).toBeDefined()
    expect(
      screen.getByRole('link', { name: 'Page 3' }).getAttribute('href'),
    ).toBe('/orders?search=anna&page=3')
  })

  test('shows a skeleton first and the old rows until the new ones come', async () => {
    const api = stubOrdersApi()
    api.orders.mockReturnValue(new Promise(() => {}))

    const { router } = renderPanel('/orders')

    const table = await screen.findByRole('table', { name: 'Orders' })

    expect(table.getAttribute('aria-busy')).toBe('true')
    expect(getTabs().map((tab) => tab.textContent)).toEqual([
      'All',
      'Processing',
      'Sent',
      'Completed',
      'Cancelled',
    ])

    api.orders.mockReturnValue(createOrdersAnswer())
    await act(() => router.navigate('/orders?delivery=courier'))
    await findRow('10214')

    api.orders.mockReturnValue(new Promise(() => {}))
    await act(() => router.navigate('/orders?delivery=pickup'))

    expect(table.getAttribute('aria-busy')).toBe('true')
    expect(getRows()).toHaveLength(1)
    expect(screen.queryByText(/ of 1$/)).toBeNull()
  })

  test('does not let a late answer replace a newer one', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const late = Promise.withResolvers<ReturnType<typeof createOrdersAnswer>>()
    const api = stubOrdersApi()
    api.orders.mockReturnValue(late.promise)

    const { router } = renderPanel('/orders?search=ann')

    await screen.findByRole('table', { name: 'Orders' })

    api.orders.mockReturnValue(
      createOrdersAnswer({ items: [createOrder({ number: 10_002 })] }),
    )
    await act(() => router.navigate('/orders?search=anna'))
    await findRow('10002')

    await act(async () => {
      late.resolve(
        createOrdersAnswer({
          items: [createOrder({ id: 'order-10001', number: 10_001 })],
        }),
      )
      await late.promise
    })
    await act(() => jest.advanceTimersByTimeAsync(0))

    expect(getRows()).toHaveLength(1)
    expect(getRows()[0]?.textContent).toContain('10002')
  })

  test('clears the search and the filters when nothing is found', async () => {
    const api = stubOrdersApi(createOrdersAnswer({ items: [] }))

    const { router } = renderPanel(
      '/orders?status=completed&search=zz&payment=cash&delivery=pickup&sort=oldest',
    )

    expect(await screen.findByText('No orders match')).toBeDefined()

    api.orders.mockReturnValue(createOrdersAnswer())
    fireEvent.click(
      screen.getByRole('button', { name: 'Clear search and filters' }),
    )

    await findRow('10214')
    await waitFor(() => expect(getSearch().value).toBe(''))

    expect(router.state.location.search).toBe('?status=completed&sort=oldest')
    expect(document.activeElement).toBe(getSearch())
  })

  test('offers nothing to clear in an empty tab', async () => {
    stubOrdersApi(
      createOrdersAnswer({ items: [], processing: 0, completed: 3 }),
    )

    renderPanel('/orders?status=processing')

    expect(await screen.findByText('No orders match')).toBeDefined()
    expect(
      screen.queryByRole('button', { name: 'Clear search and filters' }),
    ).toBeNull()
  })

  test('says that there are no orders yet', async () => {
    stubOrdersApi(createOrdersAnswer({ items: [] }))

    renderPanel('/orders')

    expect(await screen.findByText('No orders yet')).toBeDefined()
    expect(screen.queryByText('No orders match')).toBeNull()
  })

  test('shows a failure in place of the rows and retries', async () => {
    const api = stubOrdersApi(createRefusal('INTERNAL'))

    renderPanel('/orders?delivery=pickup')

    const button = await screen.findByRole('button', { name: 'Try again' })

    expect(screen.getByText('Something went wrong. Try again.').role).toBe(
      'alert',
    )
    expect(getTabs()).toHaveLength(5)
    expect(screen.getByRole('combobox', { name: 'Delivery' })).toBeDefined()

    api.orders.mockReturnValue(createOrdersAnswer())
    fireEvent.click(button)

    await findRow('10214')

    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Results' }),
    )
  })

  test('asks the API again when the list is opened again', async () => {
    const api = stubOrdersApi()

    const { router } = renderPanel('/orders')

    await findRow('10214')
    await act(() => router.navigate('/nothing'))

    api.orders.mockReturnValue(
      createOrdersAnswer({
        items: [createOrder({ id: 'order-10215', number: 10_215 })],
      }),
    )
    await act(() => router.navigate('/orders'))

    await findRow('10215')
    await waitFor(() => expect(getRows()).toHaveLength(1))
  })
})
