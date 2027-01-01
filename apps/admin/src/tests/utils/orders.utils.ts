import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, OrderOverrides, OrdersAnswerParts } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { AUTHOR_ID, createJournalAnswer } from './journal.utils'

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
  sent = 0,
  completed = 0,
  cancelled = 0,
}: OrdersAnswerParts = {}) {
  const counts = [
    ['PROCESSING', processing],
    ['SENT', sent],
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

  const csv = jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  orders.mockReturnValue(answer)
  csv.mockReturnValue({ data: { adminOrdersCsv: '\uFEFFNumber\r\n' } })
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer('ADMIN')
    if (operationName === 'AdminOrdersCsv') return csv(variables)

    return orders(variables)
  })

  return { ...api, orders, csv }
}

export function createAdminOrder(overrides: OrderOverrides = {}) {
  return {
    __typename: 'AdminOrder',
    id: 'order-10214',
    customerId: null,
    number: 10_214,
    createdAt: new Date('2026-12-27T10:42:00').toISOString(),
    status: 'PROCESSING',
    statusChangedAt: null,
    statusChangedBy: null,
    firstName: 'Anna',
    lastName: 'Smith',
    email: 'anna@example.com',
    phone: '5550100',
    comment: null,
    deliveryMethod: 'COURIER',
    address: {
      __typename: 'Address',
      company: null,
      street: 'Garden Street',
      house: '8',
      city: 'Springfield',
      region: null,
      postalCode: '00000',
    },
    shop: null,
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
    items: [createAdminItem('Harbor Low')],
    subtotal: 13_900,
    discount: 0,
    promoCode: null,
    promoDiscount: 0,
    deliveryPrice: 0,
    total: 13_900,
    note: null,
    noteVersion: 1,
    ...overrides,
  }
}

export function createAdminItem(name: string, overrides: OrderOverrides = {}) {
  return {
    ...createOrderItem(name),
    price: 13_900,
    oldPrice: null,
    sum: 13_900,
    ...overrides,
  }
}

export function createOrderAnswer(overrides: OrderOverrides = {}) {
  return { data: { adminOrder: createAdminOrder(overrides) } }
}

export function stubOrderApi(
  answer: ApiAnswer = createOrderAnswer(),
  role: UserRole = UserRole.ADMIN,
) {
  const api = stubApi()

  const orders = jest.fn<() => ApiAnswer>()
  const order =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()
  const changeNote =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const changeStatus =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()
  const refund =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const journal = jest.fn<(variables: unknown) => ApiAnswer>()
  const authors = [
    { __typename: 'JournalAuthor', id: AUTHOR_ID, name: 'Maria' },
  ]

  orders.mockReturnValue(createOrdersAnswer())
  order.mockReturnValue(answer)
  journal.mockReturnValue(createJournalAnswer([]))
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)
    if (operationName === 'AdminOrder') return order(variables)
    if (operationName === 'ChangeOrderNote') return changeNote(variables)
    if (operationName === 'ChangeOrderStatus') return changeStatus(variables)
    if (operationName === 'RefundOrder') return refund(variables)
    if (operationName === 'Journal') return journal(variables)
    if (operationName === 'JournalAuthors') {
      return { data: { journalAuthors: authors } }
    }

    return orders()
  })

  return { ...api, orders, order, changeNote, changeStatus, refund, journal }
}

export function getRows() {
  const table = screen.getByRole('table', { name: 'Orders' })
  const [, ...rows] = within(table).getAllByRole('row')

  return rows
}

export function findRow(number: string) {
  return screen.findByRole('row', { name: new RegExp(number) })
}
