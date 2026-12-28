import type {
  AdminOrdersInput,
  GuestOrdersInput,
} from '@/shared/graphql/generated'
import { readSearch } from '@/shared/list'
import {
  DELIVERY_OPTIONS,
  ORDER_NUMBER_PATTERN,
  ORDERS_PAGE_SIZE,
  PAYMENT_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from '../../constants'
import type { FilterOption, OrdersAddress } from '../../types'

export function findOption<Option extends FilterOption>(
  options: Option[],
  value: string | null,
) {
  return options.find((option) => option.value === value)
}

function readChoice(options: FilterOption[], value: string | null) {
  return findOption(options, value)?.value ?? ''
}

export function readOrdersAddress(
  searchParams: URLSearchParams,
): OrdersAddress {
  const search = readSearch(searchParams.get('search') ?? '')

  return {
    status: readChoice(STATUS_OPTIONS, searchParams.get('status')),
    search,
    payment: readChoice(PAYMENT_OPTIONS, searchParams.get('payment')),
    delivery: readChoice(DELIVERY_OPTIONS, searchParams.get('delivery')),
    sort: readChoice(SORT_OPTIONS, searchParams.get('sort')),
  }
}

export function toOrdersInput(
  address: OrdersAddress,
  page: number,
): AdminOrdersInput {
  const { search } = address

  const status = findOption(STATUS_OPTIONS, address.status)?.status
  const payment = findOption(PAYMENT_OPTIONS, address.payment)?.filter
  const deliveryMethod = findOption(
    DELIVERY_OPTIONS,
    address.delivery,
  )?.deliveryMethod
  const sort = findOption(SORT_OPTIONS, address.sort)?.sort

  return {
    page,
    pageSize: ORDERS_PAGE_SIZE,
    ...payment,
    ...(sort && { sort }),
    ...(status && { status }),
    ...(search && { search }),
    ...(deliveryMethod && { deliveryMethod }),
  }
}

export function toGuestOrdersInput(
  address: OrdersAddress,
  page: number,
): GuestOrdersInput {
  const { search, ...input } = toOrdersInput(address, page)

  const isNumber = ORDER_NUMBER_PATTERN.test(search ?? '')

  return { ...input, ...(isNumber && { number: Number(search) }) }
}
