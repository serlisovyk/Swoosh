import { ApolloProvider } from '@apollo/client/react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { SessionProvider, useSession } from '@/shared/session'
import { JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import {
  createApiClient,
  createRefusal,
  mockRouterReplace,
  mockTurnstile,
} from '@/tests/utils'
import { getToasts } from '@ui/utils'

const replace = mockRouterReplace()
mockTurnstile()

const { ResetPasswordScreen } = await import('./reset-password-screen')

const RESET_ANSWER = { data: { resetPassword: true } }

const DEAD_LINK_TITLE = 'The link does not work any more'

function SessionProbe() {
  const { user, isGuest } = useSession()

  return (
    <p>
      {user && `signed in as ${user.name}`}
      {isGuest && 'guest'}
    </p>
  )
}

function renderScreen(address = '/reset-password?token=secret') {
  window.history.replaceState(null, '', address)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(REFUSED_ANSWER)

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <SessionProbe />
        <ResetPasswordScreen />
      </SessionProvider>
    </ApolloProvider>,
  )

  return api
}

function getPassword() {
  return screen.getByLabelText<HTMLInputElement>(/^New password \*$/)
}

function type(password: string, repeatPassword = password) {
  fireEvent.change(getPassword(), { target: { value: password } })
  fireEvent.change(screen.getByLabelText(/^New password again/), {
    target: { value: repeatPassword },
  })
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
}

function sentOperations({ answer }: ReturnType<typeof createApiClient>) {
  return answer.mock.calls.map(([name]) => name)
}

describe('ResetPasswordScreen', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
    replace.mockImplementation((address) =>
      window.history.replaceState(null, '', address),
    )
  })

  afterEach(() => {
    cleanup()
    replace.mockReset()
    jest.restoreAllMocks()
  })

  test('sends nothing against the rules and says what is wrong', async () => {
    const page = renderScreen()

    type('123', '1234')
    submit()

    expect(
      await screen.findByText('A password has at least 6 characters.'),
    ).toBeDefined()
    expect(screen.getByText('The passwords do not match.')).toBeDefined()
    expect(sentOperations(page)).toEqual(['CurrentUser'])
  })

  test('sends the token and takes it out of the address', async () => {
    const page = renderScreen()
    page.answer.mockReturnValueOnce(RESET_ANSWER)
    page.answer.mockReturnValue(REFUSED_ANSWER)

    type('qwerty1235')
    submit()

    const link = await screen.findByRole('link', { name: 'Sign in' })

    expect(link.getAttribute('href')).toBe('/sign-in')
    expect(screen.getByRole('status').textContent).toContain('new password')
    expect(page.request.mock.calls[1]).toEqual([
      { input: { token: 'secret', password: 'qwerty1235' } },
      { 'cf-turnstile-token': 'token-1' },
    ])
    expect(replace.mock.calls).toEqual([['/reset-password', { scroll: false }]])
    expect(screen.queryByText(DEAD_LINK_TITLE)).toBeNull()
  })

  test('shows a signed-in browser as a guest without a message', async () => {
    window.history.replaceState(null, '', '/reset-password?token=secret')
    const api = createApiClient()
    api.answer.mockReturnValueOnce(JANE_ANSWER)
    api.answer.mockReturnValueOnce(RESET_ANSWER)
    api.answer.mockReturnValue(REFUSED_ANSWER)
    render(
      <ApolloProvider client={api.client}>
        <SessionProvider>
          <SessionProbe />
          <ResetPasswordScreen />
        </SessionProvider>
      </ApolloProvider>,
    )

    await screen.findByText('signed in as Jane Doe')

    type('qwerty1235')
    submit()

    expect(await screen.findByText('guest')).toBeDefined()
    expect(screen.queryByText('signed in as Jane Doe')).toBeNull()
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeDefined()
    expect(getToasts()).toEqual([])
  })

  test('keeps the form after a weak password', async () => {
    const page = renderScreen()
    page.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { password: 'TOO_SHORT' }),
    )

    type('qwerty1235')
    submit()

    expect(
      await screen.findByText('A password has at least 6 characters.'),
    ).toBeDefined()
    expect(getPassword().getAttribute('aria-invalid')).toBe('true')
    expect(replace).not.toHaveBeenCalled()
  })

  test.each([
    ['no token', '/reset-password', undefined],
    ['a refused token', '/reset-password?token=old', { token: 'INVALID' }],
  ])(
    'leads to a new link from a link with %s',
    async (_name, address, fields) => {
      const page = renderScreen(address)
      page.answer.mockReturnValue(createRefusal('VALIDATION_FAILED', fields))

      if (fields) {
        type('qwerty1235')
        submit()
      }

      const link = await screen.findByRole('link', {
        name: 'Ask for a new link',
      })

      expect(link.getAttribute('href')).toBe('/forgot-password')
      expect(
        screen.getByRole('heading', { name: DEAD_LINK_TITLE }),
      ).toBeDefined()
      expect(screen.queryByLabelText(/^New password/)).toBeNull()
    },
  )

  test('announces that the API cannot be reached', async () => {
    const page = renderScreen()
    page.answer.mockReturnValue(new TypeError('Failed to fetch'))

    type('qwerty1235')
    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain('cannot be reached')

    await waitFor(() => expect(getPassword().value).toBe(''))
  })
})
