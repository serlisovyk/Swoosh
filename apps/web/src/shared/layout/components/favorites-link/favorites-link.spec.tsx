import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { endSession } from '@/shared/apollo'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { SessionProvider } from '@/shared/session/providers'
import {
  FIRST_PRODUCT_ID,
  JANE_ANSWER,
  REFUSED_ANSWER,
  SECOND_PRODUCT_ID,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import { createApiClient, mockPathname } from '@/tests/utils'

mockPathname()

const { FavoritesLink } = await import('./favorites-link')

const STORAGE_KEY = 'favoriteProductIds'

const ADDED = { data: { addFavorites: true } }

function listIds(favoriteProductIds: string[]) {
  return { data: { favoriteProductIds } }
}

function storeGuestIds(...productIds: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(productIds))
}

function renderLink(me: ApiAnswer, savedIds: string[] = []) {
  const api = createApiClient()
  const answers: Record<string, ApiAnswer> = {
    CurrentUser: me,
    FavoriteProductIds: listIds(savedIds),
    AddFavorites: ADDED,
  }

  api.answer.mockImplementation(
    (operationName) => answers[operationName] ?? REFUSED_ANSWER,
  )

  const view = render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <FavoritesLink />
      </SessionProvider>
    </ApolloProvider>,
  )

  return { ...view, ...api, answers }
}

function countCalls(
  { answer }: ReturnType<typeof createApiClient>,
  operation: string,
) {
  return answer.mock.calls.filter(([name]) => name === operation).length
}

function findLink(name: string) {
  return screen.findByRole('link', { name })
}

function wait() {
  return act(() => jest.advanceTimersByTimeAsync(30))
}

describe('FavoritesLink', () => {
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    localStorage.clear()
  })

  test('leads to the favorites and shows no number while there are none', async () => {
    jest.useFakeTimers()

    renderLink(REFUSED_ANSWER)

    await wait()

    const link = screen.getByRole('link', { name: 'Favorites' })

    expect(link.getAttribute('href')).toBe('/favorites')
    expect(link.textContent).toBe('')
  })

  test.each([
    [[FIRST_PRODUCT_ID], 'Favorites, 1 product', '1'],
    [[FIRST_PRODUCT_ID, SECOND_PRODUCT_ID], 'Favorites, 2 products', '2'],
  ])('counts the favorites of a guest', async (productIds, name, text) => {
    storeGuestIds(...productIds)

    jest.useFakeTimers()

    const api = renderLink(REFUSED_ANSWER)

    await wait()

    const link = screen.getByRole('link', { name })

    expect(link.textContent).toBe(text)
    expect(countCalls(api, 'AddFavorites')).toBe(0)
  })

  test('sends the list of the browser after a sign-in and removes it', async () => {
    storeGuestIds(FIRST_PRODUCT_ID)

    const api = renderLink(REFUSED_ANSWER)

    await findLink('Favorites, 1 product')

    api.answers.CurrentUser = JANE_ANSWER

    api.answers.FavoriteProductIds = listIds([
      FIRST_PRODUCT_ID,
      SECOND_PRODUCT_ID,
    ])

    await act(() =>
      api.client.refetchQueries({ include: [CurrentUserDocument] }),
    )

    await findLink('Favorites, 2 products')
    await waitFor(() => expect(localStorage.getItem(STORAGE_KEY)).toBe('[]'))

    expect(api.request).toHaveBeenCalledWith(
      { input: { productIds: [FIRST_PRODUCT_ID] } },
      undefined,
    )
    expect(countCalls(api, 'AddFavorites')).toBe(1)
  })

  test('keeps the list after a failure and sends it at the next load', async () => {
    storeGuestIds(FIRST_PRODUCT_ID)

    jest.useFakeTimers()

    const failed = renderLink(JANE_ANSWER)

    failed.answers.AddFavorites = new TypeError('Failed to fetch')

    await wait()

    expect(countCalls(failed, 'AddFavorites')).toBe(1)
    expect(localStorage.getItem(STORAGE_KEY)).toContain(FIRST_PRODUCT_ID)

    cleanup()

    const next = renderLink(JANE_ANSWER, [FIRST_PRODUCT_ID])

    await wait()

    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
    expect(countCalls(next, 'AddFavorites')).toBe(1)
  })

  test('counts those of the browser again after a sign-out', async () => {
    const api = renderLink(JANE_ANSWER, [FIRST_PRODUCT_ID, SECOND_PRODUCT_ID])

    await findLink('Favorites, 2 products')

    api.answers.CurrentUser = REFUSED_ANSWER
    await act(() => endSession(api.client))

    expect(await findLink('Favorites')).toBeTruthy()
  })
})
