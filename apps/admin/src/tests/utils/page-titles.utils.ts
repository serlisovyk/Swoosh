import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { SitePage, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createPageTitle(page: SitePage, title = '', description = '') {
  return { __typename: 'PageTitle' as const, page, title, description }
}

export function createPageTitlesAnswer(
  ...changed: ReturnType<typeof createPageTitle>[]
) {
  const pageTitles = Object.values(SitePage).map(
    (page) =>
      changed.find((pageTitle) => pageTitle.page === page) ??
      createPageTitle(page),
  )

  return { data: { pageTitles } }
}

export function stubPageTitlesApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const list = jest.fn<() => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  list.mockReturnValue(createPageTitlesAnswer())
  change.mockReturnValue(createRefusal('INTERNAL'))
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'PageTitles') return list()

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, list, change, getOperationNames }
}

export async function findPageRow(name: string) {
  const table = await screen.findByRole('table', { name: 'Page titles' })
  const link = await within(table).findByRole('link', { name })
  const row = link.closest('tr')

  if (!row) throw new Error(`No row of ${name}`)

  return within(row)
}
