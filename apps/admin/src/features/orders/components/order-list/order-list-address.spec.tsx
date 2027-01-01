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
import {
  createOrdersAnswer,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubOrdersApi,
  stubScroll,
} from '@/tests/utils'

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

function type(text: string) {
  fireEvent.change(getSearch(), { target: { value: text } })
}

function choose(select: string, option: string) {
  fireEvent.click(screen.getByRole('combobox', { name: select }))
  const list = within(screen.getByRole('listbox', { name: select }))

  fireEvent.click(list.getByRole('option', { name: option }))
}

function findChosen(select: string, option: string) {
  return waitFor(() =>
    expect(
      screen.getByRole('combobox', { name: select }).textContent,
    ).toContain(option),
  )
}

function findSorted(column: string, direction: string) {
  return waitFor(() =>
    expect(screen.getByRole('columnheader', { name: column }).ariaSort).toBe(
      direction,
    ),
  )
}

function toInput(input: Record<string, unknown>) {
  return { input: { page: 1, pageSize: 20, sort: 'NUMBER_DESC', ...input } }
}

describe('OrderList and its address', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('asks for what the address says and shows it in the controls', async () => {
    const api = stubOrdersApi(createOrdersAnswer({ total: 100 }))

    renderPanel(
      '/orders?status=completed&search=anna&payment=cash&delivery=pickup&sort=total-desc&page=2',
    )

    await findRow('10214')

    expect(api.orders).toHaveBeenLastCalledWith(
      toInput({
        status: 'COMPLETED',
        search: 'anna',
        paymentMethod: 'CASH',
        deliveryMethod: 'PICKUP',
        sort: 'TOTAL_DESC',
        page: 2,
      }),
    )
    expect(getSearch().value).toBe('anna')
    expect(
      screen.getByRole('combobox', { name: 'Payment' }).textContent,
    ).toContain('Cash')
    expect(screen.getByRole('columnheader', { name: 'Total' }).ariaSort).toBe(
      'descending',
    )
  })

  test('ignores what it does not know', async () => {
    const api = stubOrdersApi()

    renderPanel('/orders?status=shipped&payment=bitcoin&page=first')

    await findRow('10214')

    expect(api.orders).toHaveBeenLastCalledWith(toInput({}))
  })

  test('opens the first page of the new list after a filter', async () => {
    stubOrdersApi(createOrdersAnswer({ total: 100 }))

    const { router } = renderPanel('/orders?page=2')

    await findRow('10214')

    choose('Payment', 'Refund failed')
    await findChosen('Payment', 'Refund failed')

    expect(router.state.location.search).toBe('?payment=refund-failed')

    choose('Delivery', 'Courier')
    await findChosen('Delivery', 'Courier')

    expect(router.state.location.search).toBe(
      '?payment=refund-failed&delivery=courier',
    )

    choose('Payment', 'All')
    await findChosen('Payment', 'All')

    expect(router.state.location.search).toBe('?delivery=courier')
  })

  test('asks the API once for each list that is chosen', async () => {
    const api = stubOrdersApi()

    renderPanel('/orders')

    await findRow('10214')
    api.orders.mockClear()

    for (const delivery of ['Courier', 'Pickup', 'Courier']) {
      choose('Delivery', delivery)
      await findChosen('Delivery', delivery)
    }

    expect(api.orders).toHaveBeenCalledTimes(3)
  })

  test('sorts by a header and by the list of a narrow screen', async () => {
    stubOrdersApi()

    const { router } = renderPanel('/orders')

    await findRow('10214')

    fireEvent.click(screen.getByRole('button', { name: 'Total' }))
    await findSorted('Total', 'descending')

    expect(router.state.location.search).toBe('?sort=total-desc')

    fireEvent.click(screen.getByRole('button', { name: 'Total' }))
    await findSorted('Total', 'ascending')

    expect(router.state.location.search).toBe('?sort=total-asc')

    fireEvent.click(screen.getByRole('button', { name: 'Order' }))
    await findSorted('Order', 'descending')

    expect(router.state.location.search).toBe('')

    fireEvent.click(screen.getByRole('button', { name: 'Order' }))
    await findSorted('Order', 'ascending')

    expect(router.state.location.search).toBe('?sort=oldest')

    choose('Sort', 'Total: high to low')
    await findSorted('Total', 'descending')

    expect(router.state.location.search).toBe('?sort=total-desc')
  })

  test('searches once after the last key, without a step of history', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubOrdersApi(createOrdersAnswer({ total: 100 }))

    const { router } = renderPanel('/orders?status=completed')

    await findRow('10214')
    await act(() => router.navigate('/orders?page=2'))
    await screen.findByText('21 to 21 of 100')
    api.orders.mockClear()

    type('a')
    await act(() => jest.advanceTimersByTimeAsync(200))
    type('an')
    await act(() => jest.advanceTimersByTimeAsync(200))
    type('ann ')
    await act(() => jest.advanceTimersByTimeAsync(200))

    expect(api.orders).not.toHaveBeenCalled()

    await waitFor(() => expect(api.orders).toHaveBeenCalled())

    expect(router.state.location.search).toBe('?search=ann')
    expect(api.orders.mock.calls).toEqual([[toInput({ search: 'ann' })]])
    expect(getSearch().value).toBe('ann ')

    await act(() => router.navigate(-1))

    await waitFor(() =>
      expect(router.state.location.search).toBe('?status=completed'),
    )

    expect(getSearch().value).toBe('')

    await act(() => router.navigate(1))

    await waitFor(() => expect(getSearch().value).toBe('ann'))
  })

  test('keeps a tab chosen while the search still waits', async () => {
    stubOrdersApi()

    const { router } = renderPanel('/orders')

    await findRow('10214')

    type('anna')
    fireEvent.click(screen.getByRole('link', { name: /Completed/ }))

    await waitFor(() =>
      expect(router.state.location.search).toBe(
        '?status=completed&search=anna',
      ),
    )
  })

  test('shows the last page in place of one after it', async () => {
    const api = stubOrdersApi()
    api.orders.mockImplementation((variables) => {
      const isPastLast = JSON.stringify(variables).includes('"page":9')

      return createOrdersAnswer(
        isPastLast ? { items: [], total: 41, processing: 41 } : { total: 41 },
      )
    })

    const { router } = renderPanel('/orders?delivery=courier')

    await findRow('10214')
    await act(() => router.navigate('/orders?page=9'))

    await waitFor(() => expect(router.state.location.search).toBe('?page=3'))

    await act(() => router.navigate(-1))

    await waitFor(() =>
      expect(router.state.location.search).toBe('?delivery=courier'),
    )
  })

  test('opens a new page at its top, and keeps the scroll for a filter', async () => {
    stubOrdersApi(createOrdersAnswer({ total: 100 }))

    const { router } = renderPanel('/orders')

    await findRow('10214')

    const scrollTo = stubScroll()

    choose('Delivery', 'Courier')
    await waitFor(() =>
      expect(router.state.location.search).toBe('?delivery=courier'),
    )

    expect(scrollTo).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }))

    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 0))
  })
})
