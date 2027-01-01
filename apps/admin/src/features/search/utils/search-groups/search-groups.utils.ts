import {
  formatPrice,
  ORDER_STATUS_LABELS_BY_DELIVERY,
  REQUEST_STATUS_LABELS,
} from '@swoosh/shared'
import { STATE_LABELS, toProductState } from '@/features/products'
import { ROUTES } from '@/shared/config'
import { formatDateTime } from '@/shared/utils'
import { SEARCH_SECTIONS } from '../../constants'
import type {
  AdminSearchData,
  FoundCustomer,
  FoundOrder,
  FoundProduct,
  FoundRequest,
  GuestSearchData,
  SearchGroup,
  SearchGroupParts,
  SearchResult,
} from '../../types'

function toDetail(parts: string[]) {
  return parts.join(' · ')
}

function toOrderResult(order: FoundOrder): SearchResult {
  const { id, number, createdAt, status, deliveryMethod, total } = order

  const buyer =
    'firstName' in order ? [`${order.firstName} ${order.lastName}`] : []
  const detail = toDetail([
    ...buyer,
    ORDER_STATUS_LABELS_BY_DELIVERY[deliveryMethod][status],
    formatPrice(total),
    formatDateTime(createdAt),
  ])

  return { id, href: ROUTES.ORDER(id), title: `Order ${number}`, detail }
}

function toOrderResults(orders: FoundOrder[], text: string) {
  const exact = orders.filter(({ number }) => String(number) === text)
  const others = orders.filter(({ number }) => String(number) !== text)

  return [...exact, ...others].map(toOrderResult)
}

function toCustomerResult({
  id,
  name,
  email,
  createdAt,
}: FoundCustomer): SearchResult {
  const shownEmail = name ? [email] : []
  const detail = toDetail([...shownEmail, formatDateTime(createdAt)])

  return { id, href: ROUTES.CUSTOMER(id), title: name ?? email, detail }
}

function toRequestResult(
  { id, name, email, status, createdAt }: FoundRequest,
  toPath: (requestId: string) => string,
): SearchResult {
  const detail = toDetail([
    REQUEST_STATUS_LABELS[status],
    email,
    formatDateTime(createdAt),
  ])

  return { id, href: toPath(id), title: name, detail }
}

function toProductResult(product: FoundProduct): SearchResult {
  const { id, name, price, category } = product

  const state = toProductState(product)
  const detail = toDetail([
    STATE_LABELS[state],
    formatPrice(price),
    category.name,
  ])

  return { id, href: ROUTES.PRODUCT(id), title: name, detail }
}

function toGroup({
  section,
  results,
  total,
  text,
}: SearchGroupParts): SearchGroup {
  const { key, heading, allNoun, listPath } = section

  if (total <= results.length) return { key, heading, results }

  const query = new URLSearchParams({ search: text })
  const all = {
    id: `all-${key}`,
    href: `${listPath}?${query}`,
    title: `All ${total} ${allNoun}`,
    isWholeList: true,
  }

  return { key, heading, results: [...results, all] }
}

function dropEmptyGroups(groups: SearchGroup[]) {
  return groups.filter(({ results }) => results.length > 0)
}

export function toAdminGroups(
  {
    orders,
    customers,
    individualOrders,
    contactRequests,
    products,
  }: AdminSearchData,
  text: string,
): SearchGroup[] {
  const customOrderResults = individualOrders.items.map((request) =>
    toRequestResult(request, ROUTES.CUSTOM_ORDER),
  )
  const messageResults = contactRequests.items.map((request) =>
    toRequestResult(request, ROUTES.MESSAGE),
  )

  const groups = [
    toGroup({
      section: SEARCH_SECTIONS.ORDERS,
      results: toOrderResults(orders.items, text),
      total: orders.total,
      text,
    }),
    toGroup({
      section: SEARCH_SECTIONS.CUSTOMERS,
      results: customers?.items.map(toCustomerResult) ?? [],
      total: customers?.total ?? 0,
      text,
    }),
    toGroup({
      section: SEARCH_SECTIONS.CUSTOM_ORDERS,
      results: customOrderResults,
      total: individualOrders.total,
      text,
    }),
    toGroup({
      section: SEARCH_SECTIONS.MESSAGES,
      results: messageResults,
      total: contactRequests.total,
      text,
    }),
    toGroup({
      section: SEARCH_SECTIONS.PRODUCTS,
      results: products?.items.map(toProductResult) ?? [],
      total: products?.total ?? 0,
      text,
    }),
  ]

  return dropEmptyGroups(groups)
}

export function toGuestGroups(
  { orders, products }: GuestSearchData,
  text: string,
): SearchGroup[] {
  const groups = [
    toGroup({
      section: SEARCH_SECTIONS.ORDERS,
      results: toOrderResults(orders.items, text),
      total: orders.total,
      text,
    }),
    toGroup({
      section: SEARCH_SECTIONS.PRODUCTS,
      results: products.items.map(toProductResult),
      total: products.total,
      text,
    }),
  ]

  return dropEmptyGroups(groups)
}
