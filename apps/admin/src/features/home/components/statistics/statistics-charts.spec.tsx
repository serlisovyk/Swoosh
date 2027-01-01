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
  createStatisticsAnswer,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'
import './metric-list/metric-block/metric-chart/metric-chart'

function openHome(statistics: Record<string, unknown>) {
  stubApi().answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer('ADMIN')
    if (operationName === 'Attention') return createAttentionAnswer()

    return statistics
  })

  renderPanel('/')
}

function findChart(name: string) {
  return screen.findByRole('application', { name }, { timeout: 4000 })
}

const EVERY_METRIC = createStatisticsAnswer({
  days: 7,
  today: { orderCount: 2, revenue: 25_000, requestCount: 1 },
  totals: { orderCount: 2, revenue: 25_000, requestCount: 1 },
})

describe('Statistics charts', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('draws a chart of each number, named and open to the keyboard', async () => {
    openHome(EVERY_METRIC)

    for (const name of ['Revenue by day', 'Orders by day', 'Requests by day']) {
      const chart = await findChart(name)

      expect(chart.getAttribute('tabindex')).toBe('0')
    }

    expect(
      screen.getByText('The striped bar is today, which is not over yet.'),
    ).toBeDefined()
  })

  test('draws no chart for a number that is zero', async () => {
    openHome(
      createStatisticsAnswer({
        days: 7,
        today: { orderCount: 2 },
        totals: { orderCount: 2 },
      }),
    )

    await findChart('Orders by day')

    expect(screen.getAllByRole('application')).toHaveLength(1)
    expect(screen.getByText('No revenue in these 7 days')).toBeDefined()
  })

  test('stripes today with a pattern of its own in each chart', async () => {
    openHome(EVERY_METRIC)
    await findChart('Requests by day')

    const patterns = [...document.querySelectorAll('pattern')]
    const ids = patterns.map((pattern) => pattern.id)

    expect(new Set(ids).size).toBe(3)

    await waitFor(() => {
      for (const id of ids) {
        const striped = document.querySelector(`[fill="url(#${id})"]`)

        expect(striped).not.toBeNull()
      }
    })
  })

  test('reads the days by the arrows and says which is today', async () => {
    openHome(EVERY_METRIC)

    const chart = await findChart('Orders by day')
    const block = within(chart.closest('.recharts-wrapper') ?? document.body)

    fireEvent.focus(chart)

    const tooltip = await block.findByRole('status')

    await waitFor(() => expect(tooltip.textContent).toContain('Dec 26'))

    expect(tooltip.textContent).toContain('Orders: 0')

    for (let step = 0; step < 6; step += 1) {
      fireEvent.keyDown(chart, { key: 'ArrowRight' })
    }

    await waitFor(() => {
      expect(tooltip.textContent).toContain('Jan 1 · Today, not over yet')
    })

    expect(tooltip.textContent).toContain('Orders: 2')
    expect(tooltip.getAttribute('aria-live')).toBe('assertive')
  })
})
