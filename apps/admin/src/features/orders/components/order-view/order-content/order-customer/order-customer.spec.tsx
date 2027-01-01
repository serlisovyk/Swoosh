import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createOrderAnswer,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
  stubOrderApi,
} from '@/tests/utils'

const LINK_NAME = 'All orders of this customer'

async function findCustomer() {
  await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

  return within(screen.getByRole('region', { name: 'Customer' }))
}

async function openOrder(customerId: string | null, role?: UserRole) {
  stubOrderApi(createOrderAnswer({ customerId }), role)
  renderPanel('/orders/order-10214')

  return findCustomer()
}

describe('OrderCustomer', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('leads an administrator to the orders of the account', async () => {
    const customer = await openOrder('anna')

    expect(
      customer.getByRole('link', { name: LINK_NAME }).getAttribute('href'),
    ).toBe('/customers/anna')
  })

  test('has no such link for an order without an account', async () => {
    const customer = await openOrder(null)

    expect(customer.queryByRole('link', { name: LINK_NAME })).toBeNull()
  })

  test('has no such link for a manager', async () => {
    const customer = await openOrder('anna', UserRole.MANAGER)

    expect(customer.queryByRole('link', { name: LINK_NAME })).toBeNull()
  })

  test('has no such link for a guest', async () => {
    stubGuestApi()
    enterGuestView()
    renderPanel('/orders/order-10214')

    const customer = await findCustomer()

    expect(customer.queryByRole('link', { name: LINK_NAME })).toBeNull()
  })
})
