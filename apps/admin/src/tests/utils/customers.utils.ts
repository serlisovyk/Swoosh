import { jest } from '@jest/globals'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

const REGISTERED_AT = new Date('2026-11-02T09:15:00').toISOString()

export function createListedCustomer(
  id: string,
  name: string | null,
  emailConfirmedAt: string | null = REGISTERED_AT,
) {
  return {
    __typename: 'User' as const,
    id,
    name,
    email: `${id}@example.com`,
    emailConfirmedAt,
    createdAt: REGISTERED_AT,
  }
}

export const BUYER = createListedCustomer('anna', 'Anna Smith')

export const NAMELESS_BUYER = createListedCustomer('sam', null, null)

export function createCustomersAnswer(
  items = [BUYER, NAMELESS_BUYER],
  total = items.length,
) {
  return { data: { users: { __typename: 'UsersPage', total, items } } }
}

export function stubCustomersApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const list = jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  list.mockReturnValue(createCustomersAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    return list(variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, list, getOperationNames }
}
