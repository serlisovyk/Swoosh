import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createCategory(name: string) {
  const slug = name.toLowerCase()

  return { __typename: 'Category' as const, id: slug, name, slug }
}

export const RUNNING = createCategory('Running')

export const BOOTS = createCategory('Boots')

export const COURT = createCategory('Court')

export const SHOP_CATEGORIES = [RUNNING, BOOTS, COURT]

export function createCategoriesAnswer(categories = SHOP_CATEGORIES) {
  return { data: { categories } }
}

export function stubCategoriesApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const categories = jest.fn<() => ApiAnswer>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  categories.mockReturnValue(createCategoriesAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'Categories') return categories()

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, categories, change, getOperationNames }
}

export async function findCategoryRow(name: string) {
  const link = await screen.findByRole('link', { name })
  const row = link.closest('tr')

  if (!row) throw new Error(`No row of ${name}`)

  return within(row)
}

export function getCategoryNames() {
  const table = screen.getByRole('table', { name: 'Categories' })

  return within(table)
    .getAllByRole('link')
    .map((link) => link.textContent)
}

export function getButtonByName(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}
