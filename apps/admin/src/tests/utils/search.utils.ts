import { jest } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, SearchAnswerParts } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { createCustomOrder, createMessage } from './leads.utils'
import { createOrder, createOrdersAnswer } from './orders.utils'
import { createProduct } from './products.utils'

function createGroup(__typename: string, items: object[], total?: number) {
  return { __typename, total: total ?? items.length, items }
}

export function createSearchAnswer({
  orders = [createOrder()],
  customers = [],
  individualOrders = [createCustomOrder()],
  contactRequests = [createMessage()],
  products = [createProduct()],
  totals = {},
}: SearchAnswerParts = {}) {
  const adminSearch = {
    __typename: 'AdminSearch',
    orders: createGroup('OrderDetailsPage', orders, totals.orders),
    customers:
      customers && createGroup('UsersPage', customers, totals.customers),
    individualOrders: createGroup(
      'IndividualOrdersPage',
      individualOrders,
      totals.individualOrders,
    ),
    contactRequests: createGroup(
      'ContactRequestsPage',
      contactRequests,
      totals.contactRequests,
    ),
    products:
      products && createGroup('ProductsPage', products, totals.products),
  }

  return { data: { adminSearch } }
}

export function createNoMatchAnswer() {
  return createSearchAnswer({
    orders: [],
    individualOrders: [],
    contactRequests: [],
    products: [],
  })
}

export function stubSearchApi(role: UserRole = UserRole.ADMIN) {
  const api = stubApi()

  const search =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  search.mockReturnValue(createSearchAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)
    if (operationName === 'AdminSearch') return search(variables)

    return createOrdersAnswer()
  })

  return { ...api, search }
}

export async function openSearch() {
  const button = await screen.findByRole('button', { name: /^Search/ })

  fireEvent.click(button)

  return screen.getByRole<HTMLInputElement>('combobox', { name: 'Search for' })
}

export function typeSearch(field: HTMLElement, text: string) {
  fireEvent.change(field, { target: { value: text } })
}
