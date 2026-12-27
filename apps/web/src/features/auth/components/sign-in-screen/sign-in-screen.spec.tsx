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
import { SessionProvider } from '@/shared/session/providers'
import { JANE, JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import {
  createApiClient,
  createRefusal,
  mockRouterReplace,
  mockTurnstile,
} from '@/tests/utils'

const replace = mockRouterReplace()
mockTurnstile()

const { SignInScreen } = await import('./sign-in-screen')

const LOGGED_IN_ANSWER = { data: { login: JANE } }

function renderScreen(address = '/sign-in') {
  window.history.replaceState(null, '', address)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(REFUSED_ANSWER)

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <SignInScreen />
      </SessionProvider>
    </ApolloProvider>,
  )

  return api
}

async function renderForm(address?: string) {
  const page = renderScreen(address)

  await screen.findByRole('button', { name: 'Sign in to account' })

  return page
}

function getEmail() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
}

function getPassword() {
  return screen.getByLabelText<HTMLInputElement>(/^Password \*$/)
}

function submit(email = 'jane@example.com', password = 'qwerty1235') {
  fireEvent.change(getEmail(), { target: { value: email } })
  fireEvent.change(getPassword(), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in to account' }))
}

function sentOperations({ answer }: ReturnType<typeof createApiClient>) {
  return answer.mock.calls.map(([name]) => name)
}

describe('SignInScreen', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
  })

  afterEach(() => {
    cleanup()
    replace.mockClear()
    jest.restoreAllMocks()
  })

  test('shows no form before it is known who is here', async () => {
    renderScreen()

    expect(screen.queryByRole('button', { name: /Sign in/ })).toBeNull()
    expect(screen.getByLabelText('Loading the form')).toBeDefined()
    expect(
      await screen.findByLabelText('Email', { exact: false }),
    ).toBeDefined()
    expect(replace).not.toHaveBeenCalled()
  })

  test.each([
    ['/sign-in', '/account'],
    ['/sign-in?returnTo=%2Fcart', '/cart'],
    ['/sign-in?returnTo=%2F%2Fevil.example', '/account'],
    ['/sign-in?returnTo=%2Fregister', '/account'],
  ])('leads a signed-in person from %s to %s', async (address, target) => {
    window.history.replaceState(null, '', address)

    const api = createApiClient()
    api.answer.mockReturnValue(JANE_ANSWER)

    render(
      <ApolloProvider client={api.client}>
        <SessionProvider>
          <SignInScreen />
        </SessionProvider>
      </ApolloProvider>,
    )

    await waitFor(() => expect(replace.mock.calls).toEqual([[target]]))

    expect(screen.queryByRole('textbox')).toBeNull()
  })

  test('leads to the page of a forgotten password', async () => {
    await renderForm()

    const link = screen.getByRole('link', { name: 'Forgot password?' })

    expect(link.getAttribute('href')).toBe('/forgot-password')
  })

  test('keeps the return address on the way to the registration', async () => {
    await renderForm('/sign-in?returnTo=%2Fcart')

    const link = screen.getByRole('link', { name: 'Register' })

    expect(link.getAttribute('href')).toBe('/register?returnTo=%2Fcart')
  })

  test('signs in with the token of the captcha and goes back', async () => {
    const page = await renderForm('/sign-in?returnTo=%2Fcart')
    page.answer.mockReturnValueOnce(LOGGED_IN_ANSWER)
    page.answer.mockReturnValue(JANE_ANSWER)

    submit()

    await waitFor(() => expect(replace.mock.calls).toEqual([['/cart']]))

    expect(page.request.mock.calls[1]).toEqual([
      { input: { email: 'jane@example.com', password: 'qwerty1235' } },
      { 'cf-turnstile-token': 'token-1' },
    ])
  })

  test('sends once when pressed twice', async () => {
    const page = await renderForm()
    page.answer.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    submit()

    const button = screen.getByRole('button', { name: 'Sign in to account' })
    const isBlocked = button.getAttribute('aria-disabled')

    fireEvent.click(button)

    await screen.findByRole('alert')

    expect(isBlocked).toBe('true')
    expect(sentOperations(page)).toEqual(['CurrentUser', 'Login'])
  })

  test('sends nothing against the rules and says what is wrong', async () => {
    const page = await renderForm()

    submit('jane', '')

    expect(
      await screen.findByText(
        'Enter a correct email, such as jane@example.com.',
      ),
    ).toBeDefined()
    expect(screen.getByText('Enter your password.')).toBeDefined()
    expect(document.activeElement).toBe(getEmail())
    expect(getEmail().value).toBe('jane')
    expect(sentOperations(page)).toEqual(['CurrentUser'])
  })

  test.each([
    [
      'wrong credentials',
      createRefusal('UNAUTHORIZED'),
      'Wrong email or password.',
    ],
    [
      'too many attempts',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests.',
    ],
    [
      'a refused captcha',
      createRefusal('CAPTCHA_FAILED'),
      'not a robot failed',
    ],
    ['no API', new TypeError('Failed to fetch'), 'cannot be reached'],
  ])('announces %s and keeps the email', async (_name, answer, message) => {
    const page = await renderForm()
    page.answer.mockReturnValue(answer)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(getEmail().value).toBe('jane@example.com')
    expect(getPassword().value).toBe('')
    expect(replace).not.toHaveBeenCalled()
  })

  test('shows an error of the API under its field', async () => {
    const page = await renderForm()

    page.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { email: 'INVALID' }),
    )

    submit()

    await screen.findByText('Enter a correct email, such as jane@example.com.')

    expect(getEmail().getAttribute('aria-invalid')).toBe('true')

    await waitFor(() => expect(document.activeElement).toBe(getEmail()))
  })

  test('says that the buyer is unknown after a sign-in and asks again', async () => {
    const page = await renderForm('/sign-in?returnTo=%2Fcart')
    page.answer.mockReturnValueOnce(LOGGED_IN_ANSWER)
    page.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))
    page.answer.mockReturnValue(JANE_ANSWER)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain('cannot be reached')
    expect(replace).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(replace.mock.calls).toEqual([['/cart']]))
  })

  test('has the form when the shop cannot be reached', async () => {
    window.history.replaceState(null, '', '/sign-in')

    const api = createApiClient()
    api.answer.mockReturnValue(new TypeError('Failed to fetch'))

    render(
      <ApolloProvider client={api.client}>
        <SessionProvider>
          <SignInScreen />
        </SessionProvider>
      </ApolloProvider>,
    )

    expect(
      await screen.findByRole('button', { name: 'Sign in to account' }),
    ).toBeDefined()
  })
})
