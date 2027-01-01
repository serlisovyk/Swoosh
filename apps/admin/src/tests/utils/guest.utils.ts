import { jest } from '@jest/globals'
import { createApiClient } from '@/shared/apollo'
import { leaveGuestView } from '@/shared/session'
import type { ApiAnswer, OrderOverrides, OrdersAnswerParts } from '../types'
import { createRefusal } from './answers.utils'
import { stubApi } from './api.utils'
import { createCustomOrder, createLeadsAnswer } from './leads.utils'
import {
  createAdminOrder,
  createOrder,
  createOrdersAnswer,
} from './orders.utils'

export function createGuestOrder(overrides: OrderOverrides = {}) {
  const { firstName, lastName, email, ...order } = createOrder()

  return { ...order, __typename: 'GuestOrder', ...overrides }
}

export function createGuestOrdersAnswer(parts: OrdersAnswerParts = {}) {
  const { items = [createGuestOrder()] } = parts
  const { data } = createOrdersAnswer({ ...parts, items })

  const guestOrders = { ...data.adminOrders, __typename: 'GuestOrdersPage' }

  return { data: { guestOrders } }
}

export function createGuestOrderAnswer(overrides: OrderOverrides = {}) {
  const {
    firstName,
    lastName,
    email,
    phone,
    comment,
    address,
    promoCode,
    note,
    noteVersion,
    statusChangedAt,
    statusChangedBy,
    customerId,
    ...order
  } = createAdminOrder()

  const guestOrder = { ...order, __typename: 'GuestOrder', ...overrides }

  return { data: { guestOrder } }
}

export function createGuestLeadsAnswer() {
  const { id, createdAt, status } = createCustomOrder()
  const items = [{ __typename: 'GuestRequest', id, createdAt, status }]

  const { data } = createLeadsAnswer({ items })

  const leads = { ...data.leads, __typename: 'GuestRequestsPage' }

  return { data: { leads } }
}

export function stubGuestApi(me: ApiAnswer = createRefusal('UNAUTHORIZED')) {
  const api = stubApi()

  const orders = jest.fn<(variables: unknown) => ApiAnswer>()

  const order = jest.fn<(variables: unknown) => ApiAnswer>()

  orders.mockReturnValue(createGuestOrdersAnswer())
  order.mockReturnValue(createGuestOrderAnswer())

  const leads = jest.fn<(variables: unknown) => ApiAnswer>()

  leads.mockReturnValue(createGuestLeadsAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return me
    if (operationName === 'GuestOrders') return orders(variables)
    if (operationName === 'GuestOrder') return order(variables)
    if (operationName === 'GuestCustomOrders') return leads(variables)
    if (operationName === 'GuestMessages') return leads(variables)

    return new Error(`A guest sent ${operationName}`)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, orders, order, leads, getOperationNames }
}

export async function forgetGuestView() {
  await leaveGuestView(createApiClient('http://localhost:4100', () => {}))
}
