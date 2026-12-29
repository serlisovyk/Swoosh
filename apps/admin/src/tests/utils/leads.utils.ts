import { jest } from '@jest/globals'
import type { ApiAnswer, LeadOverrides, LeadsAnswerParts } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { createJournalAnswer } from './journal.utils'

export function createCustomOrder(overrides: LeadOverrides = {}) {
  return {
    __typename: 'IndividualOrder',
    id: 'request-1',
    createdAt: new Date('2026-12-27T10:42:00').toISOString(),
    status: 'NEW',
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '5550100',
    message: 'A pair in size 47, please.',
    note: null,
    noteVersion: 1,
    ...overrides,
  }
}

export function createMessage(overrides: LeadOverrides = {}) {
  const { phone, ...customOrder } = createCustomOrder()

  return {
    ...customOrder,
    __typename: 'ContactRequest',
    id: 'request-2',
    message: 'When do you open?',
    ...overrides,
  }
}

export function createLeadsAnswer({
  items = [createCustomOrder()],
  total = items.length,
  counts = { NEW: total },
}: LeadsAnswerParts = {}) {
  const statuses = [
    'NEW',
    'IN_PROGRESS',
    'CONTACTED',
    'COMPLETED',
    'SPAM',
    'ARCHIVED',
  ] as const

  const statusCounts = statuses.map((status) => ({
    __typename: 'RequestStatusCount',
    status,
    count: counts[status] ?? 0,
  }))

  const leads = { __typename: 'LeadsPage', total, statusCounts, items }

  return { data: { leads } }
}

export function stubLeadsApi(role = 'MANAGER') {
  const api = stubApi()

  const leads =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  leads.mockReturnValue(createLeadsAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)
    if (operationName === 'Journal') return createJournalAnswer([])

    return leads(variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, leads, getOperationNames }
}
