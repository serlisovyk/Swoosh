import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { SessionProvider } from '@/shared/session/providers'
import { JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  mockRouterReplace,
} from '@/tests/utils'

const replace = mockRouterReplace()

const { ConfirmEmailScreen } = await import('./confirm-email-screen')

const { ConfirmEmailChangeScreen } =
  await import('../confirm-email-change-screen')

const PAGES = {
  email: {
    path: '/confirm-email',
    Screen: ConfirmEmailScreen,
    button: 'Confirm email',
    operation: 'ConfirmEmail',
    answer: { data: { confirmEmail: true } },
    done: 'Email confirmed',
    askAgain: '/account',
  },
  change: {
    path: '/confirm-email-change',
    Screen: ConfirmEmailChangeScreen,
    button: 'Confirm the new email',
    operation: 'ConfirmEmailChange',
    answer: { data: { confirmEmailChange: true } },
    done: 'Email changed',
    askAgain: '/account/profile',
  },
}

const DEAD_LINK_TITLE = 'The link no longer works'

function renderPage(
  { path, Screen }: Pick<(typeof PAGES)['email'], 'path' | 'Screen'>,
  session: ApiAnswer = JANE_ANSWER,
  query = '?token=secret',
) {
  window.history.replaceState(null, '', `${path}${query}`)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(session)

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <Screen />
      </SessionProvider>
    </ApolloProvider>,
  )

  return api
}

function sentOperations({ answer }: ReturnType<typeof createApiClient>) {
  return answer.mock.calls.map(([name]) => name)
}

describe.each(Object.values(PAGES))('the page $path', (page) => {
  afterEach(() => {
    cleanup()
    replace.mockReset()
    jest.restoreAllMocks()
  })

  test('sends nothing when it is opened', async () => {
    const api = renderPage(page)

    await screen.findByRole('button', { name: page.button })

    expect(sentOperations(api)).toEqual(['CurrentUser'])
  })

  test('shows no text of a guest before it is known who is here', () => {
    renderPage(page)

    expect(screen.getByLabelText('Loading the form')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
    expect(screen.queryByRole('button', { name: page.button })).toBeNull()
  })

  test('asks a guest to sign in and to come back with the token', async () => {
    const api = renderPage(page, REFUSED_ANSWER)

    const link = await screen.findByRole('link', { name: 'Sign in' })

    const returnTo = encodeURIComponent(`${page.path}?token=secret`)

    expect(link.getAttribute('href')).toBe(`/sign-in?returnTo=${returnTo}`)
    expect(screen.queryByRole('button', { name: page.button })).toBeNull()
    expect(sentOperations(api)).toEqual(['CurrentUser'])
  })

  test('confirms once, reads the session again and drops the token', async () => {
    replace.mockImplementation((address) =>
      window.history.replaceState(null, '', address),
    )

    const api = renderPage(page)
    api.answer.mockReturnValueOnce(page.answer)
    api.answer.mockReturnValue(JANE_ANSWER)

    const button = await screen.findByRole('button', { name: page.button })

    fireEvent.click(button)
    fireEvent.click(button)

    const link = await screen.findByRole('link', { name: 'Go to account' })

    expect(link.getAttribute('href')).toBe('/account')
    expect(screen.getByRole('heading', { name: page.done })).toBeDefined()
    expect(replace.mock.calls).toEqual([[page.path, { scroll: false }]])
    expect(api.request.mock.calls[1]?.[0]).toEqual({
      input: { token: 'secret' },
    })

    await waitFor(() =>
      expect(sentOperations(api)).toEqual([
        'CurrentUser',
        page.operation,
        'CurrentUser',
      ]),
    )
  })

  test.each([
    ['no token', '', undefined],
    ['a refused token', '?token=old', { token: 'INVALID' }],
  ])(
    'leads to a new link from a link with %s',
    async (_name, query, fields) => {
      const api = renderPage(page, JANE_ANSWER, query)
      api.answer.mockReturnValue(createRefusal('VALIDATION_FAILED', fields))

      if (fields) {
        fireEvent.click(
          await screen.findByRole('button', { name: page.button }),
        )
      }

      const link = await screen.findByRole('link', {
        name: 'Ask for a new link',
      })

      expect(link.getAttribute('href')).toBe(page.askAgain)
      expect(
        screen.getByRole('heading', { name: DEAD_LINK_TITLE }),
      ).toBeDefined()
      expect(screen.queryByRole('button', { name: page.button })).toBeNull()
    },
  )

  test.each([
    ['too many attempts', createRefusal('TOO_MANY_REQUESTS'), 'Too many'],
    ['no API', new TypeError('Failed to fetch'), 'cannot be reached'],
  ])('announces %s and keeps the button', async (_name, answer, message) => {
    const api = renderPage(page)
    api.answer.mockReturnValue(answer)

    fireEvent.click(await screen.findByRole('button', { name: page.button }))

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(screen.getByRole('button', { name: page.button })).toBeDefined()
    expect(replace).not.toHaveBeenCalled()
  })
})

describe('the page /confirm-email-change', () => {
  afterEach(() => {
    cleanup()
    replace.mockReset()
  })

  test('says that another account has taken the email', async () => {
    const api = renderPage(PAGES.change)

    api.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { email: 'TAKEN' }),
    )

    fireEvent.click(
      await screen.findByRole('button', { name: PAGES.change.button }),
    )

    const heading = await screen.findByRole('heading', {
      name: 'The email is taken',
    })

    const link = screen.getByRole('link', { name: 'Choose another email' })

    expect(heading).toBeDefined()
    expect(link.getAttribute('href')).toBe('/account/profile')
  })
})
