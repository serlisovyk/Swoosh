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
  createAttentionAnswer,
  createRefusal,
  createStatisticsAnswer,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
  stubScroll,
} from '@/tests/utils'

const MONTH = createStatisticsAnswer({
  today: { orderCount: 2, revenue: 25_000 },
  totals: { orderCount: 84, revenue: 1_248_000, requestCount: 19 },
  previousTotals: { orderCount: 70, revenue: 1_040_000 },
})

function openHome(
  address: string,
  statistics:
    | Record<string, unknown>
    | Promise<Record<string, unknown>> = MONTH,
) {
  const api = stubApi()

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer('ADMIN')
    if (operationName === 'Attention') return createAttentionAnswer()

    return statistics
  })

  const { router } = renderPanel(address)

  return { api, router }
}

async function findSection() {
  return within(
    await screen.findByRole('region', { name: 'How the shop is doing' }),
  )
}

async function findCurrentPeriod() {
  const section = await findSection()
  const period = within(section.getByRole('navigation', { name: 'Period' }))

  return period.getByRole('link', { current: 'page' }).textContent
}

function expectDaysAsked(api: ReturnType<typeof stubApi>, days: number) {
  return waitFor(() => {
    expect(api.request).toHaveBeenLastCalledWith(
      expect.objectContaining({
        operationName: 'Statistics',
        variables: { days },
      }),
    )
  })
}

describe('Statistics', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows the sums and compares them with the days before', async () => {
    openHome('/')

    const section = await findSection()

    for (const text of [
      '$12,480',
      'Previous 30 days: $10,400 (+20%)',
      '84',
      'Previous 30 days: 70 (+20%)',
      '19',
      'Previous 30 days: 0',
      'Days are in UTC.',
    ]) {
      expect(await section.findByText(text)).toBeDefined()
    }
  })

  test('says that nothing was sold in the days of a new shop', async () => {
    openHome('/', createStatisticsAnswer({ days: 7 }))

    const section = await findSection()

    for (const text of [
      'No revenue in these 7 days',
      'No orders in these 7 days',
      'No requests in these 7 days',
      'Days are in UTC.',
    ]) {
      expect(await section.findByText(text)).toBeDefined()
    }

    expect(
      section.queryByText('The striped bar is today, which is not over yet.'),
    ).toBeNull()
  })

  test.each([
    ['/', 30, '30 days'],
    ['/?days=7', 7, '7 days'],
    ['/?days=90', 90, '90 days'],
    ['/?days=year', 30, '30 days'],
  ])('reads the period of %s', async (address, days, label) => {
    const { api } = openHome(address)

    await expectDaysAsked(api, days)

    expect(await findCurrentPeriod()).toBe(label)
  })

  test('keeps the chosen period in the address, so that Back works', async () => {
    const { api, router } = openHome('/')

    const section = await findSection()
    const scrollTo = stubScroll()

    fireEvent.click(section.getByRole('link', { name: '90 days' }))

    await expectDaysAsked(api, 90)

    expect(router.state.location.search).toBe('?days=90')
    expect(scrollTo).not.toHaveBeenCalled()

    await act(() => router.navigate(-1))

    expect(router.state.location.search).toBe('')
    expect(await findCurrentPeriod()).toBe('30 days')
  })

  test('keeps the old numbers while another period loads, and says so', async () => {
    const { api } = openHome('/')

    const section = await findSection()
    await section.findByText('$12,480')

    api.answer.mockReturnValue(new Promise(() => {}))
    fireEvent.click(section.getByRole('link', { name: '7 days' }))

    expect(await section.findByText('Loading')).toBeDefined()
    expect(section.getByText('$12,480')).toBeDefined()
  })

  test('says why the numbers were not loaded and reads them again', async () => {
    const { api } = openHome('/', createRefusal('INTERNAL_SERVER_ERROR'))

    const section = await findSection()
    const retryButton = await section.findByRole('button', {
      name: 'Try again',
    })

    expect(screen.getByText('Nothing is waiting for you.')).toBeDefined()

    api.answer.mockReturnValue(MONTH)
    fireEvent.click(retryButton)

    expect(await section.findByText('$12,480')).toBeDefined()
  })

  test('has the same numbers in a table, the newest day first', async () => {
    openHome('/')

    const section = await findSection()

    fireEvent.click(await section.findByText('Show the numbers as a table'))

    const table = within(section.getByRole('table', { name: 'Numbers by day' }))
    const [, newest, previous] = table.getAllByRole('row')

    expect(table.getAllByRole('row')).toHaveLength(31)
    expect(newest?.textContent).toContain('Jan 1 · Today, not over yet')
    expect(newest?.textContent).toContain('$250')
    expect(previous?.textContent).toContain('Dec 31')
    expect(previous?.textContent).toContain('$0')
  })
})
