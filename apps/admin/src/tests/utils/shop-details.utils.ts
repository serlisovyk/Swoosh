import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export const CONTACTS = {
  __typename: 'ShopContacts' as const,
  phone: '555-0147',
  email: 'hello@example.com',
}

export const DELIVERY = {
  __typename: 'Delivery' as const,
  courierPrice: 1000,
  freeCourierFrom: 15_000,
}

export function createShop(
  id: string,
  name: string,
  isOpen = true,
  openingHours = 'Daily from 10 AM to 10 PM',
) {
  return {
    __typename: 'AdminPickupShop' as const,
    id,
    name,
    address: `${id.length} ${name} Street`,
    openingHours,
    isOpen,
  }
}

export const CENTRAL = createShop('central', 'Swoosh Central')

export const GARDEN = createShop('garden', 'Swoosh Garden')

export const HARBOR = createShop('harbor', 'Swoosh Harbor', false)

export const SHOPS = [CENTRAL, GARDEN, HARBOR]

export function createShopDetailsAnswer(shops = SHOPS) {
  return {
    data: {
      shopContacts: CONTACTS,
      delivery: DELIVERY,
      adminPickupShops: shops,
    },
  }
}

export function stubShopDetailsApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const details = jest.fn<() => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  details.mockReturnValue(createShopDetailsAnswer())
  change.mockReturnValue(createRefusal('INTERNAL'))
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'ShopDetails') return details()

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, details, change, getOperationNames }
}

export async function findBlock(name: string) {
  return within(await screen.findByRole('region', { name }))
}

export async function findShopRow(name: string) {
  const table = await screen.findByRole('table', { name: 'Pickup shops' })
  const cell = await within(table).findByText(name)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${name}`)

  return within(row)
}
