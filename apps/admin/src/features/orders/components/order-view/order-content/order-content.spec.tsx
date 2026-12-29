import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/graphql/generated'
import type { OrderOverrides } from '@/tests/types'
import {
  createAdminItem,
  createOrderAnswer,
  installPopoverStubs,
  renderPanel,
  stubOrderApi,
} from '@/tests/utils'

async function openOrder(overrides: OrderOverrides = {}) {
  stubOrderApi(createOrderAnswer(overrides))
  renderPanel('/orders/order-10214')

  await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

  return screen.getByRole('main')
}

function getSection(name: string) {
  return within(screen.getByRole('region', { name }))
}

function getPairs() {
  const table = screen.getByRole('table', { name: 'Pairs' })
  const [, ...rows] = within(table).getAllByRole('row')

  return rows
}

function getSums() {
  const terms = screen.getAllByRole('term')
  const values = screen.getAllByRole('definition')

  return terms.map((term, index) => [
    term.textContent,
    values[index]?.textContent,
  ])
}

describe('OrderContent', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows the status and the time of the order', async () => {
    const main = within(await openOrder())

    expect(main.getByText('Processing')).toBeDefined()
    expect(main.getByText(/^Dec 27, 2026, 10:42\sAM$/)).toBeDefined()
    expect(main.queryByText(/ by /)).toBeNull()
  })

  test.each([
    [
      { name: 'Maria', email: 'maria@example.com' },
      /^Completed Dec 28, 2026, 2:10\sPM by Maria$/,
    ],
    [
      { name: null, email: 'maria@example.com' },
      /^Completed Dec 28, 2026, 2:10\sPM by maria@example\.com$/,
    ],
    [null, /^Completed Dec 28, 2026, 2:10\sPM$/],
  ])('says who changed the status: %j', async (author, line) => {
    const main = within(
      await openOrder({
        status: 'COMPLETED',
        statusChangedAt: new Date('2026-12-28T14:10:00').toISOString(),
        statusChangedBy: author && {
          __typename: 'OrderStatusAuthor',
          ...author,
        },
      }),
    )

    expect(main.getByText(line)).toBeDefined()
  })

  test('names a sent pickup order ready for pickup', async () => {
    const main = within(
      await openOrder({
        deliveryMethod: DeliveryMethod.PICKUP,
        status: OrderStatus.SENT,
        statusChangedAt: new Date('2026-12-28T14:10:00').toISOString(),
      }),
    )

    expect(main.getByText('Ready for pickup')).toBeDefined()
    expect(
      main.getByText(/^Ready for pickup Dec 28, 2026, 2:10\sPM$/),
    ).toBeDefined()
    expect(main.queryByText(/^Sent/)).toBeNull()
  })

  test('shows the pairs with their prices and sums', async () => {
    await openOrder({
      items: [
        createAdminItem('Harbor Low', {
          size: 42.5,
          quantity: 2,
          price: 8_900,
          oldPrice: 9_900,
          sum: 17_800,
        }),
        createAdminItem('Lantern Low', { photo: null, price: 6_900 }),
      ],
    })

    const [first, second] = getPairs()

    if (!first || !second) throw new Error('Two pairs are expected')

    for (const text of [
      'Harbor Low',
      'White, size 42.5',
      '$89',
      '$99',
      '2',
      '$178',
    ]) {
      expect(within(first).getByText(text)).toBeDefined()
    }

    expect(within(first).getByText('$99').tagName).toBe('S')
    expect(first.querySelector('img')?.getAttribute('aria-hidden')).toBe('true')
    expect(second.querySelector('img')).toBeNull()
    expect(within(second).getByText('Lantern Low')).toBeDefined()
  })

  test('adds up the order with its discounts', async () => {
    await openOrder({
      subtotal: 26_700,
      discount: 2_000,
      promoCode: 'SPRING',
      promoDiscount: 2_500,
      deliveryPrice: 0,
      total: 22_200,
    })

    expect(getSums()).toEqual([
      ['Subtotal', '$267'],
      ['Sale', '-$20'],
      ['Promo code SPRING', '-$25'],
      ['Delivery', 'Free'],
      ['Total', '$222'],
    ])
  })

  test('leaves out the discounts that took nothing off', async () => {
    await openOrder({
      promoCode: null,
      deliveryPrice: 900,
      total: 14_800,
    })

    expect(getSums()).toEqual([
      ['Subtotal', '$139'],
      ['Delivery', '$9'],
      ['Total', '$148'],
    ])
  })

  test('shows the buyer and the address of the courier', async () => {
    await openOrder()

    const customer = getSection('Customer')
    const courier = getSection('Courier')

    expect(customer.getByText('Anna Smith')).toBeDefined()
    expect(
      customer
        .getByRole('link', { name: 'anna@example.com' })
        .getAttribute('href'),
    ).toBe('mailto:anna@example.com')
    expect(
      customer.getByRole('link', { name: '5550100' }).getAttribute('href'),
    ).toBe('tel:5550100')
    expect(
      courier.getByText('Garden Street, 8, Springfield, 00000'),
    ).toBeDefined()
    expect(screen.queryByRole('region', { name: 'Pickup' })).toBeNull()
    expect(
      screen.queryByRole('region', { name: 'Comment of the buyer' }),
    ).toBeNull()
  })

  test('shows the shop of a pickup and the comment', async () => {
    await openOrder({
      deliveryMethod: 'PICKUP',
      address: null,
      shop: {
        __typename: 'OrderShop',
        name: 'Swoosh Center',
        address: '1 Main Street',
      },
      comment: 'Please ring the bell twice.\nThank you.',
    })

    const pickup = getSection('Pickup')
    const comment = getSection('Comment of the buyer')

    expect(pickup.getByText('Swoosh Center')).toBeDefined()
    expect(pickup.getByText('1 Main Street')).toBeDefined()
    expect(screen.queryByRole('region', { name: 'Courier' })).toBeNull()
    expect(comment.getByText(/ring the bell/).textContent).toBe(
      'Please ring the bell twice.\nThank you.',
    )
  })

  test.each([
    [
      PaymentMethod.ONLINE,
      PaymentStatus.PAID,
      OrderStatus.PROCESSING,
      'Paid online',
      null,
    ],
    [
      PaymentMethod.ONLINE,
      PaymentStatus.UNPAID,
      OrderStatus.PROCESSING,
      'Not paid',
      null,
    ],
    [
      PaymentMethod.ONLINE,
      PaymentStatus.REFUND_FAILED,
      OrderStatus.CANCELLED,
      'Refund failed',
      null,
    ],
    [PaymentMethod.CASH, null, OrderStatus.PROCESSING, 'Cash', 'To pay: $139'],
    [
      PaymentMethod.CARD_ON_RECEIPT,
      null,
      OrderStatus.PROCESSING,
      'Card on receipt',
      'To pay: $139',
    ],
    [PaymentMethod.CASH, null, OrderStatus.SENT, 'Cash', 'To pay: $139'],
    [
      PaymentMethod.CARD_ON_RECEIPT,
      null,
      OrderStatus.SENT,
      'Card on receipt',
      'To pay: $139',
    ],
    [
      PaymentMethod.ONLINE,
      PaymentStatus.PAID,
      OrderStatus.SENT,
      'Paid online',
      null,
    ],
    [PaymentMethod.CASH, null, OrderStatus.COMPLETED, 'Cash', null],
  ])(
    'shows the payment %s %s of an order %s',
    async (paymentMethod, paymentStatus, status, label, due) => {
      await openOrder({ paymentMethod, paymentStatus, status })

      const payment = getSection('Payment')

      expect(payment.getByText(label)).toBeDefined()
      expect(payment.queryByText(/^To pay/)?.textContent ?? null).toBe(due)
    },
  )
})
