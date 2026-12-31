import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createAccount(
  id: string,
  name: string | null,
  role: UserRole = UserRole.MANAGER,
  email = `${id}@example.com`,
) {
  return { __typename: 'User' as const, id, name, email, role }
}

export const OWN_ACCOUNT = createAccount(
  'user-1',
  'Jane Doe',
  UserRole.ADMIN,
  'jane@example.com',
)

export const NINA = createAccount('nina', 'Nina Doe')

export const NAMELESS = createAccount('sam', null, UserRole.ADMIN)

export const SHOP_STAFF = [NINA, NAMELESS, OWN_ACCOUNT]

export function createInvitation(
  id: string,
  name: string,
  expiresAt = '2099-01-03T18:00:00',
  role: UserRole = UserRole.MANAGER,
) {
  return {
    __typename: 'StaffInvitation' as const,
    id,
    name,
    email: `${id}@example.com`,
    role,
    expiresAt,
  }
}

export const WAITING = createInvitation('mary', 'Mary Major')

export const ENDED = createInvitation(
  'john',
  'John Roe',
  '2026-01-03T18:00:00',
  UserRole.ADMIN,
)

export const SHOP_INVITATIONS = [WAITING, ENDED]

export function createStaffAnswer(items = SHOP_STAFF, total = items.length) {
  return { data: { users: { total, items } } }
}

export function createInvitationsAnswer(items = SHOP_INVITATIONS) {
  return { data: { staffInvitations: { items } } }
}

export function stubStaffApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()
  const account = { role }

  const staff =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()
  const invitations = jest.fn<() => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  staff.mockReturnValue(createStaffAnswer())
  invitations.mockReturnValue(createInvitationsAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!account.role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(account.role)
    }

    if (operationName === 'StaffAccounts') return staff(variables)

    if (operationName === 'StaffInvitations') return invitations()

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, account, staff, invitations, change, getOperationNames }
}

export function getTableRows(name: string) {
  const table = screen.getByRole('table', { name })

  return within(table).getAllByRole('row').slice(1)
}

export async function findStaffRow(text: string) {
  const table = await screen.findByRole('table', { name: 'Staff' })
  const cell = await within(table).findByText(text)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${text}`)

  return within(row)
}

export async function findInvitationRow(text: string) {
  const table = await screen.findByRole('table', { name: 'Invitations' })
  const cell = await within(table).findByText(text)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${text}`)

  return within(row)
}
