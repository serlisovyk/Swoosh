import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import type { ApiAnswer, OrderOverrides, OrdersAnswerParts } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createOrder(overrides: OrderOverrides = {}) {
  return {
    __typename: 'OrderDetails',
    id: 'order-10214',
    number: 10_214,
    createdAt: new Date('2026-12-27T10:42:00').toISOString(),
    firstName: 'Anna',
    lastName: 'Smith',
    email: 'anna@example.com',
    deliveryMethod: 'COURIER',
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
    status: 'PROCESSING',
    total: 13_900,
    items: [createOrderItem('Harbor Low')],
    ...overrides,
  }
}

export function createOrderItem(name: string, quantity = 1) {
  return {
    __typename: 'OrderDetailsItem',
    name,
    slug: name.toLowerCase().replaceAll(' ', '-'),
    color: 'White',
    size: 42,
    quantity,
    photo: {
      __typename: 'CatalogPhoto',
      sizes: [
        {
          __typename: 'PhotoSize',
          url: `http://localhost:8334/${encodeURIComponent(name)}-360.webp`,
        },
      ],
    },
  }
}

export function createOrdersAnswer({
  items = [createOrder()],
  total = items.length,
  processing = total,
  completed = 0,
  cancelled = 0,
}: OrdersAnswerParts = {}) {
  const counts = [
    ['PROCESSING', processing],
    ['COMPLETED', completed],
    ['CANCELLED', cancelled],
  ]

  const statusCounts = counts.map(([status, count]) => ({
    __typename: 'OrderStatusCount',
    status,
    count,
  }))

  const adminOrders = {
    __typename: 'OrderDetailsPage',
    total,
    statusCounts,
    items,
  }

  return { data: { adminOrders } }
}

export function stubOrdersApi(answer: ApiAnswer = createOrdersAnswer()) {
  const api = stubApi()

  const orders =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  orders.mockReturnValue(answer)
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer('ADMIN')

    return orders(variables)
  })

  return { ...api, orders }
}

export function getRows() {
  const table = screen.getByRole('table', { name: 'Orders' })
  const [, ...rows] = within(table).getAllByRole('row')

  return rows
}

export function findRow(number: string) {
  return screen.findByRole('row', { name: new RegExp(number) })
}
