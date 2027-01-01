import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

const SUBSCRIBED_AT = new Date('2026-12-30T14:06:00').toISOString()

export function createSubscriber(id: string) {
  return {
    __typename: 'NewsletterSubscription' as const,
    id,
    email: `${id}@example.com`,
    createdAt: SUBSCRIBED_AT,
  }
}

export const NINA_SUBSCRIBER = createSubscriber('nina')

export const OMAR_SUBSCRIBER = createSubscriber('omar')

export function createSubscribersAnswer(
  items = [NINA_SUBSCRIBER, OMAR_SUBSCRIBER],
  total = items.length,
  wholeTotal = total,
) {
  const newsletterSubscriptions = {
    __typename: 'NewsletterSubscriptionsPage',
    total,
    items,
  }

  const wholeList = {
    __typename: 'NewsletterSubscriptionsPage',
    total: wholeTotal,
  }

  return { data: { newsletterSubscriptions, wholeList } }
}

export function stubSubscribersApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const list = jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  const csv = jest.fn<(variables: unknown) => ApiAnswer>()

  list.mockReturnValue(createSubscribersAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'NewsletterSubscriptions') return list(variables)

    if (operationName === 'NewsletterSubscriptionsCsv') return csv(variables)

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, list, change, csv, getOperationNames }
}

export function findSubscriberRow(email: string) {
  return screen.findByRole('row', { name: new RegExp(email) })
}

export function getSubscriberRows() {
  const table = screen.getByRole('table', { name: 'Subscribers' })

  return within(table).getAllByRole('row').slice(1)
}
