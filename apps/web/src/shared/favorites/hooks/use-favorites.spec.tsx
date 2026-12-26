import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import {
  FIRST_PRODUCT_ID,
  GUEST,
  LOADING,
  LOGGED_IN,
  SECOND_PRODUCT_ID,
  UNAVAILABLE,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
} from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import { writeGuestFavorites } from '../utils'
import { GUEST_FAVORITES_KEY } from '../constants'
import { useFavorites } from './use-favorites'

const ADDED = { data: { addFavorites: true } }

const REMOVED = { data: { removeFavorite: true } }

function listIds(favoriteProductIds: string[]) {
  return { data: { favoriteProductIds } }
}

function renderFavorites(session = GUEST, api = createApiClient()) {
  const view = renderHook(() => useFavorites(), {
    wrapper: createSessionWrapper(session, api),
  })

  return { ...view, api }
}

function renderAccount(savedIds: string[], change: ApiAnswer = ADDED) {
  const api = createApiClient()

  api.answer.mockImplementation((operationName) =>
    operationName === 'FavoriteProductIds' ? listIds(savedIds) : change,
  )

  return renderFavorites(LOGGED_IN, api)
}

function getCalls({ answer }: ReturnType<typeof createApiClient>) {
  return answer.mock.calls.map(([operationName]) => operationName)
}

function waitForCount(
  result: { current: ReturnType<typeof useFavorites> },
  count: number,
) {
  return waitFor(() => expect(result.current.favoriteIds).toHaveLength(count), {
    interval: 1,
  })
}

function wait() {
  return act(() => new Promise((resolve) => setTimeout(resolve, 30)))
}

describe('useFavorites', () => {
  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
    writeGuestFavorites([])
    localStorage.clear()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('keeps the favorites of a guest in the browser, newest first', () => {
    const { result, api } = renderFavorites()

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    act(() => result.current.toggleFavorite(SECOND_PRODUCT_ID))

    expect(result.current.favoriteIds).toEqual([
      SECOND_PRODUCT_ID,
      FIRST_PRODUCT_ID,
    ])
    expect(localStorage.getItem(GUEST_FAVORITES_KEY)).toBe(
      JSON.stringify([SECOND_PRODUCT_ID, FIRST_PRODUCT_ID]),
    )
    expect(getCalls(api)).toEqual([])

    act(() => result.current.toggleFavorite(SECOND_PRODUCT_ID))

    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
  })

  test.each([
    'not json',
    '{}',
    '"text"',
    '[1]',
    `["${FIRST_PRODUCT_ID}","shoe"]`,
  ])('takes the stored %j for an empty list', (stored) => {
    localStorage.setItem(GUEST_FAVORITES_KEY, stored)

    const { result } = renderFavorites()

    expect(result.current.favoriteIds).toEqual([])
  })

  test('keeps the favorites until a reload without storage', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked')
    })

    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked')
    })

    const { result } = renderFavorites()

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))

    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
  })

  test('sees a change made in another tab', () => {
    const { result } = renderFavorites()

    act(() => {
      localStorage.setItem(
        GUEST_FAVORITES_KEY,
        JSON.stringify([FIRST_PRODUCT_ID]),
      )
      window.dispatchEvent(new StorageEvent('storage'))
    })

    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
  })

  test('shows the list of the browser while the session loads', () => {
    writeGuestFavorites([FIRST_PRODUCT_ID])

    const { result, api } = renderFavorites(LOADING)

    expect(result.current.isLoading).toBe(true)
    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
    expect(getCalls(api)).toEqual([])
  })

  test('says why the session is unknown', () => {
    const { result } = renderFavorites(UNAVAILABLE)

    expect(result.current.errorMessage).toBe('The shop cannot be reached.')
  })

  test('reads the ids of a signed-in person, not those of the browser', async () => {
    writeGuestFavorites([SECOND_PRODUCT_ID])

    const { result } = renderAccount([FIRST_PRODUCT_ID])

    expect(result.current.isLoading).toBe(true)

    await waitFor(() =>
      expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID]),
    )

    expect(result.current.isLoading).toBe(false)
  })

  test('changes a favorite of the account at once', async () => {
    const { result, api } = renderAccount([])

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    api.delay.mockReturnValue(20)

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))

    await waitFor(() =>
      expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID]),
    )

    expect(api.request).toHaveBeenLastCalledWith(
      { input: { productIds: [FIRST_PRODUCT_ID] } },
      undefined,
    )

    await wait()

    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
  })

  test('brings a refused change back and says why', async () => {
    const { result } = renderAccount(
      [FIRST_PRODUCT_ID],
      createRefusal('TOO_MANY_REQUESTS'),
    )

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))

    await waitFor(() => expect(getToasts()).toHaveLength(1))

    expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID])
  })

  test('ends quick presses on one heart in what is seen', async () => {
    const { result, api } = renderAccount([])

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    api.delay.mockReturnValue(100)
    api.answer.mockReturnValueOnce(ADDED)
    api.answer.mockReturnValueOnce(REMOVED)

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    await waitForCount(result, 1)
    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    await waitForCount(result, 0)
    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    await waitForCount(result, 1)
    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    await waitForCount(result, 0)
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)))

    expect(result.current.favoriteIds).toEqual([])
    expect(getCalls(api)).toEqual([
      'FavoriteProductIds',
      'AddFavorites',
      'RemoveFavorite',
    ])
  })

  test('changes two hearts without one waiting for the other', async () => {
    const { result, api } = renderAccount([])

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    api.delay.mockReturnValueOnce(40)

    act(() => result.current.toggleFavorite(FIRST_PRODUCT_ID))
    await waitFor(() => expect(result.current.favoriteIds).toHaveLength(1))
    act(() => result.current.toggleFavorite(SECOND_PRODUCT_ID))
    await waitFor(() => expect(result.current.favoriteIds).toHaveLength(2))
    await act(() => new Promise((resolve) => setTimeout(resolve, 60)))

    expect(result.current.favoriteIds).toEqual([
      SECOND_PRODUCT_ID,
      FIRST_PRODUCT_ID,
    ])
  })

  test('tries the ids again', async () => {
    const api = createApiClient()
    api.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))
    api.answer.mockReturnValue(listIds([FIRST_PRODUCT_ID]))
    const { result } = renderFavorites(LOGGED_IN, api)

    await waitFor(() => expect(result.current.errorMessage).toBeDefined())

    await act(() => result.current.retry())

    await waitFor(() =>
      expect(result.current.favoriteIds).toEqual([FIRST_PRODUCT_ID]),
    )
  })
})
