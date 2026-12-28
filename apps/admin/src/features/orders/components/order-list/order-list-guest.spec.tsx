import {
  afterEach,
  beforeAll,
  beforeEach,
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
  DeliveryMethod,
  OrderSort,
  OrderStatus,
} from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  findRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
} from '@/tests/utils'

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

describe('OrderList for a guest', () => {
  beforeAll(installPopoverStubs)

  beforeEach(enterGuestView)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('hides who ordered', async () => {
    stubGuestApi()

    renderPanel('/orders')

    const row = await findRow('10214')

    expect(within(row).getByText('Hidden')).toBeDefined()
    expect(within(row).getByText('Harbor Low')).toBeDefined()
    expect(within(row).getByText('$139')).toBeDefined()
  })

  test('takes the filters and the sorting of the address', async () => {
    const api = stubGuestApi()

    renderPanel('/orders?status=completed&delivery=pickup&sort=total-asc')

    await findRow('10214')

    expect(api.orders).toHaveBeenCalledWith({
      input: {
        page: 1,
        pageSize: 20,
        status: OrderStatus.COMPLETED,
        deliveryMethod: DeliveryMethod.PICKUP,
        sort: OrderSort.TOTAL_ASC,
      },
    })
  })

  test('searches by the number', async () => {
    const api = stubGuestApi()

    renderPanel('/orders')

    await findRow('10214')

    expect(getSearch().placeholder).toBe('Order number')

    fireEvent.change(getSearch(), { target: { value: '10214' } })

    await waitFor(() =>
      expect(api.orders).toHaveBeenLastCalledWith({
        input: {
          page: 1,
          pageSize: 20,
          sort: OrderSort.NUMBER_DESC,
          number: 10_214,
        },
      }),
    )
  })

  test.each(['anna@example.com', '10a', '0', '12345678901'])(
    'sends no search for %s',
    async (search) => {
      const api = stubGuestApi()

      renderPanel(`/orders?search=${encodeURIComponent(search)}`)

      await findRow('10214')

      expect(api.orders).toHaveBeenCalledWith({
        input: { page: 1, pageSize: 20, sort: OrderSort.NUMBER_DESC },
      })
    },
  )
})
