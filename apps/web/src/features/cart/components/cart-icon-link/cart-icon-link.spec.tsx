import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { act, cleanup, render, screen } from '@testing-library/react'
import { endSession } from '@/shared/apollo'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { SessionProvider } from '@/shared/session/providers'
import {
  CART,
  EMPTY_CART,
  JANE_ANSWER,
  REFUSED_ANSWER,
  TRAINER_LINE,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import { createApiClient, mockPathname } from '@/tests/utils'

mockPathname()

const { CartIconLink } = await import('./cart-icon-link')

const GUEST_CART = { ...CART, items: [TRAINER_LINE] }

function renderLink(me: ApiAnswer, cart: ApiAnswer) {
  const api = createApiClient()
  const answers = { me, cart }

  api.answer.mockImplementation((operationName) =>
    operationName === 'Cart' ? answers.cart : answers.me,
  )

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <CartIconLink />
      </SessionProvider>
    </ApolloProvider>,
  )

  return { ...api, answers }
}

function wait(milliseconds: number) {
  return act(() => jest.advanceTimersByTimeAsync(milliseconds))
}

describe('CartIconLink', () => {
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
  })

  test('counts the pairs of all lines and says their number', async () => {
    renderLink(REFUSED_ANSWER, { data: { cart: CART } })

    const link = await screen.findByRole('link', { name: 'Cart, 3 pairs' })

    expect(link.getAttribute('href')).toBe('/cart')
    expect(link.textContent).toBe('3')
  })

  test('says one pair', async () => {
    renderLink(REFUSED_ANSWER, { data: { cart: GUEST_CART } })

    const link = await screen.findByRole('link', { name: 'Cart, 1 pair' })

    expect(link.textContent).toBe('1')
  })

  test.each([
    ['empty', { data: { cart: EMPTY_CART } }],
    ['unreachable', new TypeError('Failed to fetch')],
  ])('shows no number while the cart is %s', async (_state, answer) => {
    jest.useFakeTimers()

    const { request } = renderLink(REFUSED_ANSWER, answer)

    await wait(10)

    expect(request).toHaveBeenCalledTimes(2)

    const link = screen.getByRole('link', { name: 'Cart' })

    expect(link.textContent).toBe('')
  })

  test('reads the cart again after a sign-in and after a sign-out', async () => {
    const { answers, client } = renderLink(REFUSED_ANSWER, {
      data: { cart: GUEST_CART },
    })

    await screen.findByRole('link', { name: 'Cart, 1 pair' })

    answers.me = JANE_ANSWER
    answers.cart = { data: { cart: CART } }
    await act(() => client.refetchQueries({ include: [CurrentUserDocument] }))

    expect(
      await screen.findByRole('link', { name: 'Cart, 3 pairs' }),
    ).toBeTruthy()

    answers.me = REFUSED_ANSWER
    answers.cart = { data: { cart: EMPTY_CART } }
    await act(() => endSession(client))

    expect(await screen.findByRole('link', { name: 'Cart' })).toBeTruthy()
  })

  test('reads the cart once when a signed-in person opens the page', async () => {
    jest.useFakeTimers()

    const { answer } = renderLink(JANE_ANSWER, { data: { cart: CART } })

    await wait(10)

    expect(screen.getByRole('link', { name: 'Cart, 3 pairs' })).toBeTruthy()

    expect(answer.mock.calls.filter(([name]) => name === 'Cart')).toHaveLength(
      1,
    )
  })
})
