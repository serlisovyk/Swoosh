import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { SessionProvider } from '@/shared/session/providers'
import { JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import { createApiClient, mockRouterReplace } from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'

const replace = mockRouterReplace()

const { AccountLayout } = await import('../../account-layout')

const { AccountScreen } = await import('../../account-screen')

function renderAccount() {
  window.history.replaceState(null, '', '/account')

  const api = createApiClient()
  api.answer.mockReturnValueOnce(JANE_ANSWER)

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <AccountLayout>
          <AccountScreen />
        </AccountLayout>
      </SessionProvider>
    </ApolloProvider>,
  )

  return api
}

async function clickLogOut() {
  await screen.findByText('Welcome, Jane Doe!')

  const menu = screen.getByRole('navigation', { name: 'Account menu' })

  fireEvent.click(within(menu).getByRole('button', { name: 'Log out' }))
}

describe('LogOutButton', () => {
  afterEach(() => {
    cleanup()
    replace.mockClear()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('empties the cache and leads to the sign-in', async () => {
    const { answer, client } = renderAccount()

    answer.mockReturnValueOnce({ data: { logout: true } })
    answer.mockReturnValue(REFUSED_ANSWER)

    await clickLogOut()

    await waitFor(() =>
      expect(replace.mock.calls).toEqual([['/sign-in?returnTo=%2Faccount']]),
    )

    expect(client.cache.extract()).toEqual({})
    expect(screen.queryByText('Welcome, Jane Doe!')).toBeNull()
    expect(getToasts()).toEqual([])
  })

  test('keeps the person signed in when the API does not answer', async () => {
    const { answer } = renderAccount()

    answer.mockReturnValue(new TypeError('Failed to fetch'))

    await clickLogOut()

    await waitFor(() =>
      expect(getToasts().map(({ text }) => text)).toEqual([
        'The shop cannot be reached. Check the connection and retry.',
      ]),
    )

    expect(screen.getByText('Welcome, Jane Doe!')).toBeDefined()
    expect(replace).not.toHaveBeenCalled()
  })
})
