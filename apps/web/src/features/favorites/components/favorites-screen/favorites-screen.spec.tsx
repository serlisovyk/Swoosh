import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import {
  FIRST_PRODUCT_ID,
  GUEST,
  LOADING,
  LOGGED_IN,
  RUNNER,
  SECOND_PRODUCT_ID,
  UNAVAILABLE,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createSessionWrapper,
  mockNextImage,
  mockRouterReplace,
} from '@/tests/utils'

const replace = mockRouterReplace()
await mockNextImage()

const { FavoritesScreen } = await import('./favorites-screen')

const STORAGE_KEY = 'favoriteProductIds'

const RUNNER_CARD = { ...RUNNER, id: FIRST_PRODUCT_ID, name: 'Runner' }

const WALKER_CARD = {
  ...RUNNER,
  id: SECOND_PRODUCT_ID,
  slug: 'walker',
  name: 'Walker',
}

function makePage(items: unknown[], total = items.length) {
  return { __typename: 'ProductCardPage', total, items }
}

function answerAccount(
  savedIds: string[],
  favorites: () => ApiAnswer,
  api = createApiClient(),
) {
  api.answer.mockImplementation((operationName) => {
    if (operationName === 'FavoriteProductIds') {
      return { data: { favoriteProductIds: savedIds } }
    }

    if (operationName === 'Favorites') return favorites()

    return { data: { removeFavorite: true } }
  })

  return api
}

function renderScreen(session = GUEST, api = createApiClient()) {
  render(<FavoritesScreen />, {
    wrapper: createSessionWrapper(session, api),
  })

  return api
}

function storeGuestIds(...productIds: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(productIds))
}

function getCardNames() {
  return screen
    .queryAllByRole('article')
    .map((card) => card.querySelector('a')?.textContent)
}

function wait(milliseconds: number) {
  return act(() => jest.advanceTimersByTimeAsync(milliseconds))
}

function pressHeart(name: string) {
  fireEvent.click(
    screen.getByRole('button', { name: `Add ${name} to favorites` }),
  )
}

describe('FavoritesScreen', () => {
  beforeEach(() => {
    replace.mockClear()
    window.history.replaceState(null, '', '/favorites')
  })

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    localStorage.clear()
  })

  test('has the title and its place among the pages', () => {
    renderScreen(LOADING)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Favorites')
    expect(
      screen.getByRole('navigation', { name: 'Breadcrumbs' }),
    ).toBeDefined()
    expect(screen.getByRole('list', { name: 'Loading products' })).toBeDefined()
  })

  test('says that there is nothing yet and leads to the catalog', () => {
    const api = renderScreen()

    const link = screen.getByRole('link', { name: 'Go to the catalog' })

    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Your wish list is empty',
    )
    expect(link.getAttribute('href')).toBe('/catalog')
    expect(api.answer).not.toHaveBeenCalled()
  })

  test('shows the cards of a guest by their ids', async () => {
    storeGuestIds(FIRST_PRODUCT_ID, SECOND_PRODUCT_ID)

    const api = createApiClient()

    api.answer.mockReturnValue({
      data: { productsByIds: makePage([RUNNER_CARD, WALKER_CARD]) },
    })

    renderScreen(GUEST, api)

    await waitFor(() => expect(getCardNames()).toEqual(['Runner', 'Walker']))

    expect(api.request).toHaveBeenCalledWith(
      {
        input: {
          productIds: [FIRST_PRODUCT_ID, SECOND_PRODUCT_ID],
          page: 1,
          pageSize: 12,
        },
      },
      undefined,
    )
  })

  test('takes a card off the list of a guest by its heart', async () => {
    storeGuestIds(FIRST_PRODUCT_ID, SECOND_PRODUCT_ID)

    const api = createApiClient()

    api.answer.mockReturnValueOnce({
      data: { productsByIds: makePage([RUNNER_CARD, WALKER_CARD]) },
    })

    api.answer.mockReturnValue({
      data: { productsByIds: makePage([WALKER_CARD]) },
    })

    renderScreen(GUEST, api)

    await waitFor(() => expect(getCardNames()).toHaveLength(2))

    pressHeart('Runner')

    expect(getCardNames()).toEqual(['Walker'])

    await waitFor(() => expect(api.answer).toHaveBeenCalledTimes(2))

    expect(getCardNames()).toEqual(['Walker'])
  })

  test('shows the cards of the account and links its pages', async () => {
    const api = answerAccount([FIRST_PRODUCT_ID], () => ({
      data: { favorites: makePage([RUNNER_CARD], 13) },
    }))

    renderScreen(LOGGED_IN, api)

    await waitFor(() => expect(getCardNames()).toEqual(['Runner']))

    const link = screen.getByRole('link', { name: 'Page 2' })

    expect(link.getAttribute('href')).toBe('/favorites?page=2')
  })

  test('takes a card off the list of the account by its heart', async () => {
    let cards = [RUNNER_CARD, WALKER_CARD]

    const api = answerAccount([FIRST_PRODUCT_ID, SECOND_PRODUCT_ID], () => ({
      data: { favorites: makePage(cards) },
    }))

    jest.useFakeTimers()

    renderScreen(LOGGED_IN, api)

    await wait(30)

    expect(getCardNames()).toHaveLength(2)

    cards = [WALKER_CARD]
    pressHeart('Runner')
    await wait(30)

    expect(getCardNames()).toEqual(['Walker'])

    expect(
      api.answer.mock.calls.filter(([name]) => name === 'Favorites'),
    ).toHaveLength(2)
  })

  test('reads the page of the address', async () => {
    window.history.replaceState(null, '', '/favorites?page=2')

    const api = answerAccount([FIRST_PRODUCT_ID], () => ({
      data: { favorites: makePage([RUNNER_CARD], 13) },
    }))

    renderScreen(LOGGED_IN, api)

    await waitFor(() => expect(getCardNames()).toEqual(['Runner']))

    expect(api.request).toHaveBeenCalledWith(
      { input: { page: 2, pageSize: 12 } },
      undefined,
    )
    expect(replace).not.toHaveBeenCalled()
  })

  test('goes back from the last page when its last product is taken off', async () => {
    window.history.replaceState(null, '', '/favorites?page=2')

    let favorites = makePage([RUNNER_CARD], 13)

    const api = answerAccount([FIRST_PRODUCT_ID, SECOND_PRODUCT_ID], () => ({
      data: { favorites },
    }))

    renderScreen(LOGGED_IN, api)

    await waitFor(() => expect(getCardNames()).toHaveLength(1))

    favorites = makePage([], 12)
    pressHeart('Runner')

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/favorites'))
  })

  test('goes to the last page from one past it', async () => {
    window.history.replaceState(null, '', '/favorites?page=9')
    storeGuestIds(FIRST_PRODUCT_ID)

    const api = createApiClient()
    api.answer.mockReturnValue({ data: { productsByIds: makePage([], 13) } })

    renderScreen(GUEST, api)

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/favorites?page=2'),
    )
  })

  test('is empty when every favorite is withdrawn', async () => {
    storeGuestIds(FIRST_PRODUCT_ID)

    const api = createApiClient()
    api.answer.mockReturnValue({ data: { productsByIds: makePage([]) } })

    renderScreen(GUEST, api)

    expect(await screen.findByText('Your wish list is empty')).toBeTruthy()
  })

  test('says that the cards cannot be read and tries again', async () => {
    storeGuestIds(FIRST_PRODUCT_ID)

    const api = createApiClient()
    api.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))

    api.answer.mockReturnValue({
      data: { productsByIds: makePage([RUNNER_CARD]) },
    })

    renderScreen(GUEST, api)

    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(getCardNames()).toEqual(['Runner']))
  })

  test('tries the session again while it is unknown', () => {
    const retry = jest.fn<() => Promise<void>>(() => Promise.resolve())
    renderScreen({ ...UNAVAILABLE, retry })

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(retry).toHaveBeenCalledTimes(1)
  })
})
