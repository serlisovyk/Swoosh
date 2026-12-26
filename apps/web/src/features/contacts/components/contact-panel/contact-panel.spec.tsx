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

const turnstile = mockTurnstile()

const { ContactPanel } = await import('./contact-panel')

const SENT_ANSWER = { data: { createContactRequest: true } }

const QUESTION = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  message: 'Do you have size 38?',
}

function renderForm() {
  const api = createApiClient()

  const page = (mode: 'visible' | 'hidden') => (
    <ApolloProvider client={api.client}>
      <Activity mode={mode}>
        <ContactPanel />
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

function getField(name: RegExp) {
  return screen.getByRole<HTMLInputElement>('textbox', { name })
}

function getButton() {
  return screen.getByRole('button', { name: 'Send' })
}

function submit({ name, email, message } = QUESTION) {
  fireEvent.change(getField(/Your name/), { target: { value: name } })
  fireEvent.change(getField(/Your email/), { target: { value: email } })
  fireEvent.change(getField(/Your message/), { target: { value: message } })
  fireEvent.click(getButton())
}

describe('ContactPanel', () => {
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

  test('asks for every field and moves to the first of them', async () => {
    const page = renderForm()

    submit({ name: ' ', email: '', message: ' ' })

    expect(await screen.findByText('Enter your name.')).toBeDefined()
    expect(screen.getByText('Enter your email.')).toBeDefined()
    expect(screen.getByText('Enter your message.')).toBeDefined()
    expect(document.activeElement).toBe(getField(/Your name/))
    expect(page.request).not.toHaveBeenCalled()
  })

  test('refuses a name and a message that are too long', async () => {
    const page = renderForm()

    submit({
      ...QUESTION,
      name: 'a'.repeat(101),
      message: 'a'.repeat(1001),
    })

    expect(
      await screen.findByText('A name has up to 100 characters.'),
    ).toBeDefined()
    expect(
      screen.getByText('A message has up to 1000 characters.'),
    ).toBeDefined()
    expect(page.request).not.toHaveBeenCalled()
  })

  test.each(['jane', 'jané@example.com', '"jane"@example.com'])(
    'refuses the email %s',
    async (email) => {
      const page = renderForm()

      submit({ ...QUESTION, email })

      expect(
        await screen.findByText(
          'Enter a correct email, such as jane@example.com.',
        ),
      ).toBeDefined()
      expect(page.request).not.toHaveBeenCalled()
    },
  )

  test('sends the question with the captcha and thanks for it', async () => {
    const page = renderForm()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit()

    const status = await screen.findByRole('status')

    expect(status.textContent).toBe(
      'We have received your message and will answer it by email soon.',
    )
    expect(screen.getByRole('heading', { name: 'Thank you!' })).toBeDefined()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(page.request.mock.calls).toEqual([
      [{ input: QUESTION }, { 'cf-turnstile-token': 'token-1' }],
    ])
  })

  test('is empty again on the next visit', async () => {
    const page = renderForm()
    page.answer.mockReturnValue(SENT_ANSWER)
    submit()

    await screen.findByRole('status')

    page.leaveAndReturn()

    expect(getField(/Your message/).value).toBe('')
    expect(screen.queryByRole('status')).toBeNull()
  })

  test('sends nothing before the captcha has passed', async () => {
    const page = renderForm()
    turnstile.getResponse.mockReturnValueOnce(undefined)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain('has not passed yet')
    expect(page.request).not.toHaveBeenCalled()
  })

  test.each([
    [
      'too many tries',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests.',
    ],
    [
      'a refused captcha',
      createRefusal('CAPTCHA_FAILED'),
      'not a robot failed',
    ],
    ['no API', new TypeError('Failed to fetch'), 'cannot be reached'],
  ])('announces %s and keeps the text', async (_name, answer, message) => {
    const page = renderForm()
    page.answer.mockReturnValue(answer)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(getField(/Your name/).value).toBe(QUESTION.name)
    expect(getField(/Your email/).value).toBe(QUESTION.email)
    expect(getField(/Your message/).value).toBe(QUESTION.message)
  })

  test('puts the refusal of a field under it', async () => {
    const page = renderForm()
    page.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { email: 'INVALID' }),
    )

    submit()

    expect(
      await screen.findByRole('textbox', {
        name: /Your email/,
        description: 'Enter a correct email, such as jane@example.com.',
      }),
    ).toBeDefined()
    expect(getField(/Your message/).value).toBe(QUESTION.message)
  })

  test('sends once when pressed twice', async () => {
    const page = renderForm()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit()
    fireEvent.click(getButton())

    await screen.findByRole('status')

    expect(page.request).toHaveBeenCalledTimes(1)
  })
})
