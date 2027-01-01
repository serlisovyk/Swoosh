import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen } from '@testing-library/react'

jest.unstable_mockModule(
  './metric-list/metric-block/metric-chart/metric-chart',
  () => {
    throw new TypeError('Failed to fetch dynamically imported module')
  },
)

const {
  createAttentionAnswer,
  createStatisticsAnswer,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} = await import('@/tests/utils')

describe('Statistics without its charts', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('says that they could not be shown and keeps the numbers', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    stubApi().answer.mockImplementation((operationName) => {
      if (operationName === 'CurrentUser') return createUserAnswer('ADMIN')
      if (operationName === 'Attention') return createAttentionAnswer()

      return createStatisticsAnswer({
        days: 7,
        totals: { orderCount: 84 },
        previousTotals: { orderCount: 70 },
      })
    })

    renderPanel('/')

    expect(
      await screen.findByText('The charts could not be shown.'),
    ).toBeDefined()
    expect(screen.getByText('84')).toBeDefined()
    expect(screen.getByText('Previous 7 days: 70 (+20%)')).toBeDefined()
    expect(screen.getByText('Show the numbers as a table')).toBeDefined()
    expect(screen.getByText('Days are in UTC.')).toBeDefined()
    expect(
      screen.queryByText('The striped bar is today, which is not over yet.'),
    ).toBeNull()
  })
})
