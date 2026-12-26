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
  mockRouterReplace,
  mockTurnstile,
} from '@/tests/utils'

const replace = mockRouterReplace()
mockTurnstile()

const { RegisterScreen } = await import('./register-screen')

async function renderForm(address = '/register') {
  window.history.replaceState(null, '', address)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(REFUSED_ANSWER)

  render(
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <RegisterScreen />
      </SessionProvider>
    </ApolloProvider>,
  )

  await screen.findByRole('button', { name: 'Create account' })

  return api
}

function getInput(label: RegExp) {
  return screen.getByLabelText<HTMLInputElement>(label)
}

function type(label: RegExp, value: string) {
  fireEvent.change(getInput(label), { target: { value } })
}

function fillForm() {
  type(/^Email/, 'jane@example.com')
  type(/^Name/, 'Jane Doe')
  type(/^Phone/, '+1 (555) 010-20')
  type(/^Password \*$/, 'qwerty1235')
  type(/^Password again/, 'qwerty1235')
  fireEvent.click(screen.getByRole('checkbox'))
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('RegisterScreen', () => {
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

  test('names the fields for a password manager', async () => {
    await renderForm()

    const autoCompletes = [
      getInput(/^Email/),
      getInput(/^Name/),
      getInput(/^Phone/),
      getInput(/^Password \*$/),
      getInput(/^Password again/),
    ].map((input) => input.autocomplete)

    expect(autoCompletes).toEqual([
      'username',
      'name',
      'tel',
      'new-password',
      'new-password',
    ])
  })

  test('leads to the privacy policy and keeps the return address', async () => {
    await renderForm('/register?returnTo=%2Fcart')

    const privacy = screen.getByRole('link', { name: 'privacy policy' })
    const signIn = screen.getByRole('link', { name: 'Sign in' })

    expect(privacy.getAttribute('href')).toBe('/privacy')
    expect(signIn.getAttribute('href')).toBe('/sign-in?returnTo=%2Fcart')
  })

  test('creates the account and goes to it', async () => {
    const page = await renderForm()
    page.answer.mockReturnValueOnce({ data: { register: JANE } })
    page.answer.mockReturnValue(JANE_ANSWER)

    fillForm()

    submit()

    await waitFor(() => expect(replace.mock.calls).toEqual([['/account']]))

    expect(page.request.mock.calls[1]).toEqual([
      {
        input: {
          email: 'jane@example.com',
          password: 'qwerty1235',
          name: 'Jane Doe',
          phone: '155501020',
        },
      },
      { 'cf-turnstile-token': 'token-1' },
    ])
  })

  test('sends an empty name and phone as null', async () => {
    const page = await renderForm()
    page.answer.mockReturnValueOnce({ data: { register: JANE } })
    page.answer.mockReturnValue(JANE_ANSWER)

    fillForm()
    type(/^Name/, '  ')
    type(/^Phone/, '')

    submit()

    await waitFor(() => expect(replace).toHaveBeenCalled())

    expect(page.request.mock.calls[1]?.[0]).toEqual({
      input: {
        email: 'jane@example.com',
        password: 'qwerty1235',
        name: null,
        phone: null,
      },
    })
  })

  test('says that the email is taken and keeps all but the passwords', async () => {
    const page = await renderForm()

    page.answer.mockReturnValue({
      errors: [
        {
          message: 'Validation failed',
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { email: 'TAKEN' },
          },
        },
      ],
    })

    fillForm()

    submit()

    await screen.findByText('An account with this email already exists.')
    await waitFor(() => expect(document.activeElement).toBe(getInput(/^Email/)))

    expect(getInput(/^Email/).value).toBe('jane@example.com')
    expect(getInput(/^Name/).value).toBe('Jane Doe')
    expect(getInput(/^Phone/).value).toBe('155501020')
    expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(true)
    expect(getInput(/^Password \*$/).value).toBe('')
    expect(getInput(/^Password again/).value).toBe('')
  })

  test('sends once when pressed twice', async () => {
    const page = await renderForm()
    page.answer.mockReturnValue(new TypeError('Failed to fetch'))

    fillForm()

    submit()

    const button = screen.getByRole('button', { name: 'Create account' })
    const isBlocked = button.getAttribute('aria-disabled')

    fireEvent.click(button)

    await screen.findByRole('alert')

    expect(isBlocked).toBe('true')
    expect(page.answer.mock.calls).toEqual([['CurrentUser'], ['Register']])
  })

  test('asks for every required field of an empty form', async () => {
    const page = await renderForm()

    submit()

    await screen.findByText('Enter your email.')

    expect(screen.getByText('Enter your password.')).toBeDefined()
    expect(screen.getByText('Repeat the password.')).toBeDefined()
    expect(document.activeElement).toBe(getInput(/^Email/))
    expect(page.answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('refuses a too long name and passwords that differ', async () => {
    const page = await renderForm()

    fillForm()
    type(/^Name/, 'a'.repeat(101))
    type(/^Password again/, 'qwerty1236')

    submit()

    await screen.findByText('A name has up to 100 characters.')

    expect(screen.getByText('The passwords do not match.')).toBeDefined()
    expect(page.answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('says of a short password only under the password', async () => {
    await renderForm()

    fillForm()
    type(/^Password \*$/, '123')
    type(/^Password again/, '123')

    submit()

    const problems = await screen.findAllByText(
      'A password has at least 6 characters.',
    )

    expect(problems).toHaveLength(1)
  })

  test('does not register without a consent', async () => {
    const page = await renderForm()

    fillForm()
    fireEvent.click(screen.getByRole('checkbox'))

    submit()

    await screen.findByText('Agree to the processing of your data to register.')

    expect(document.activeElement).toBe(screen.getByRole('checkbox'))
    expect(page.answer.mock.calls).toEqual([['CurrentUser']])
  })
})
