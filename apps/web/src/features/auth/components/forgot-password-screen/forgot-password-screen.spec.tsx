import { Activity } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createApiClient, createRefusal, mockTurnstile } from '@/tests/utils'

mockTurnstile()

const { ForgotPasswordScreen } = await import('./forgot-password-screen')

const SENT_ANSWER = { data: { requestPasswordReset: true } }

const SENT_TEXT = /If there is an account with this email/

function renderScreen() {
  const api = createApiClient()

  const page = (mode: 'visible' | 'hidden') => (
    <ApolloProvider client={api.client}>
      <Activity mode={mode}>
        <ForgotPasswordScreen />
      </Activity>
    </ApolloProvider>
  )

  const { rerender } = render(page('visible'))

  function leaveAndReturn() {
    rerender(page('hidden'))
    rerender(page('visible'))
  }

  return { ...api, leaveAndReturn }
}

function getEmail() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
}

function getButton() {
  return screen.getByRole('button', { name: 'Reset password' })
}

function submit(email = 'jane@example.com') {
  fireEvent.change(getEmail(), { target: { value: email } })
  fireEvent.click(getButton())
}

describe('ForgotPasswordScreen', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
  })

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('sends nothing against the rules and says what is wrong', async () => {
    const page = renderScreen()

    submit('jane')

    expect(
      await screen.findByText(
        'Enter a correct email, such as jane@example.com.',
      ),
    ).toBeDefined()
    expect(page.request).not.toHaveBeenCalled()
  })

  test('replaces the form with one text for any email', async () => {
    const page = renderScreen()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit('nobody@example.com')

    const status = await screen.findByRole('status')

    expect(status.textContent).toMatch(SENT_TEXT)
    expect(status.textContent).toContain('The link lives one hour.')
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(page.request.mock.calls).toEqual([
      [
        { input: { email: 'nobody@example.com' } },
        { 'cf-turnstile-token': 'token-1' },
      ],
    ])
  })

  test('shows the form again on the next visit', async () => {
    const page = renderScreen()
    page.answer.mockReturnValue(SENT_ANSWER)
    submit()

    await screen.findByRole('status')

    page.leaveAndReturn()

    expect(getEmail()).toBeDefined()
    expect(screen.queryByText(SENT_TEXT)).toBeNull()
  })

  test('sends once when pressed twice', async () => {
    const page = renderScreen()
    page.answer.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    submit()
    fireEvent.click(getButton())

    await screen.findByRole('alert')

    expect(page.request).toHaveBeenCalledTimes(1)
  })

  test.each([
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
    const page = renderScreen()
    page.answer.mockReturnValue(answer)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(getEmail().value).toBe('jane@example.com')
  })
})
