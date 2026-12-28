import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { DeliveryMethod } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createGuestOrderAnswer,
  createRefusal,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
} from '@/tests/utils'

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function getSection(name: string) {
  return within(screen.getByRole('region', { name }))
}

async function openOrder() {
  renderPanel('/orders/order-10214')

  await findHeading('Order 10214')
}

describe('OrderContent for a guest', () => {
  beforeAll(installPopoverStubs)

  beforeEach(enterGuestView)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('hides the buyer and the address', async () => {
    const api = stubGuestApi()

    await openOrder()

    expect(getSection('Customer').getByText('Hidden')).toBeDefined()
    expect(getSection('Courier').getByText('Hidden')).toBeDefined()
    expect(getSection('Payment').getByText('Paid online')).toBeDefined()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(
      screen.queryByRole('region', { name: 'Comment of the buyer' }),
    ).toBeNull()
    expect(api.order).toHaveBeenCalledWith({ id: 'order-10214' })
    expect(api.getOperationNames()).not.toContain('AdminOrder')
  })

  test('names the shop of a pickup', async () => {
    const api = stubGuestApi()
    api.order.mockReturnValue(
      createGuestOrderAnswer({
        deliveryMethod: DeliveryMethod.PICKUP,
        shop: {
          __typename: 'OrderShop',
          name: 'Center store',
          address: '1 Main Street',
        },
      }),
    )

    await openOrder()

    expect(getSection('Pickup').getByText('Center store')).toBeDefined()
    expect(getSection('Pickup').queryByText('Hidden')).toBeNull()
  })

  test('tells what the promo code took off without its text', async () => {
    const api = stubGuestApi()
    api.order.mockReturnValue(createGuestOrderAnswer({ promoDiscount: 2500 }))

    await openOrder()

    expect(screen.getByText('Promo code')).toBeDefined()
    expect(screen.getByText('-$25')).toBeDefined()
  })

  test('says that an order is not found', async () => {
    const api = stubGuestApi()
    api.order.mockReturnValue(createRefusal(API_FAILURE_CODE.NOT_FOUND))

    renderPanel('/orders/order-1')

    expect(await findHeading('Order not found')).toBeDefined()
  })
})
