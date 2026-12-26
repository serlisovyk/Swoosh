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
import { SessionContext } from '@/shared/session/context'
import type { Session } from '@/shared/session/types'
import { GUEST, LOADING, LOGGED_IN, UNAVAILABLE } from '@/tests/constants'
import { createApiClient, createRefusal, mockTurnstile } from '@/tests/utils'

const turnstile = mockTurnstile()

const { CustomOrderPanel } = await import('./custom-order-panel')

const SENT_ANSWER = { data: { createIndividualOrder: true } }

const ORDER = {
  name: 'Jane Doe',
  phone: '+1 (202) 555-0123',
  email: 'jane@example.com',
  message: 'Size 38, white.',
}

const SENT_ORDER = { ...ORDER, phone: '12025550123' }

function renderPanel(session: Session = GUEST) {
  const api = createApiClient()

  const page = (current: Session, mode: 'visible' | 'hidden' = 'visible') => (
    <ApolloProvider client={api.client}>
      <SessionContext value={current}>
        <Activity mode={mode}>
          <CustomOrderPanel />
        </Activity>
      </SessionContext>
    </ApolloProvider>
  )

  const { rerender } = render(page(session))

  function changeSession(next: Session) {
    rerender(page(next))
  }

  function leaveAndReturn() {
    rerender(page(session, 'hidden'))
    rerender(page(session))
  }

  return { ...api, changeSession, leaveAndReturn }
}

function getField(name: RegExp) {
  return screen.getByRole<HTMLInputElement>('textbox', { name })
}

function getValues() {
  return {
    name: getField(/Your name/).value,
    phone: getField(/Phone number/).value,
    email: getField(/Email/).value,
    message: getField(/Message/).value,
  }
}

function getButton() {
  return screen.getByRole('button', { name: 'Send' })
}

function type(field: RegExp, value: string) {
  fireEvent.change(getField(field), { target: { value } })
}

function submit({ name, phone, email, message } = ORDER) {
  type(/Your name/, name)
  type(/Phone number/, phone)
  type(/Email/, email)
  type(/Message/, message)
  fireEvent.click(getButton())
}

describe('CustomOrderPanel', () => {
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

  test('holds the place of the form while the session is unknown', () => {
    renderPanel(LOADING)

    expect(screen.getByLabelText('Loading the form')).toBeDefined()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  test.each([
    ['a guest', GUEST],
    ['a session that cannot be read', UNAVAILABLE],
  ])('gives %s an empty form and the privacy policy', (_name, session) => {
    renderPanel(session)

    const link = screen.getByRole('link', { name: 'privacy policy' })

    expect(getValues()).toEqual({
      name: '',
      phone: '',
      email: '',
      message: '',
    })
    expect(link.getAttribute('href')).toBe('/privacy')
  })

  test('fills the form of a buyer from the account', () => {
    renderPanel(LOGGED_IN)

    expect(getValues()).toEqual({
      name: 'Jane Doe',
      phone: '12025550123',
      email: 'jane@example.com',
      message: '',
    })
  })

  test('keeps what was typed when the session is read later', () => {
    const page = renderPanel(UNAVAILABLE)
    type(/Your name/, 'John Doe')

    page.changeSession(LOGGED_IN)

    expect(getField(/Your name/).value).toBe('John Doe')
  })

  test('asks for the name, the phone and the email, not for a message', async () => {
    const page = renderPanel()

    submit({ name: ' ', phone: '', email: '', message: '' })

    expect(await screen.findByText('Enter your name.')).toBeDefined()
    expect(screen.getByText('Enter your phone number.')).toBeDefined()
    expect(screen.getByText('Enter your email.')).toBeDefined()
    expect(getField(/Message/).getAttribute('aria-invalid')).toBeNull()
    expect(document.activeElement).toBe(getField(/Your name/))
    expect(page.request).not.toHaveBeenCalled()
  })

  test('refuses texts and a phone that are too long', async () => {
    const page = renderPanel()

    submit({
      ...ORDER,
      name: 'a'.repeat(101),
      phone: '1'.repeat(21),
      message: 'a'.repeat(1001),
    })

    expect(
      await screen.findByText('A name has up to 100 characters.'),
    ).toBeDefined()
    expect(
      screen.getByText('Use up to 20 digits and nothing else.'),
    ).toBeDefined()
    expect(
      screen.getByText('A message has up to 1000 characters.'),
    ).toBeDefined()
    expect(page.request).not.toHaveBeenCalled()
  })

  test.each(['jane', 'jané@example.com', '"jane"@example.com'])(
    'refuses the email %s',
    async (email) => {
      const page = renderPanel()

      submit({ ...ORDER, email })

      expect(
        await screen.findByText(
          'Enter a correct email, such as jane@example.com.',
        ),
      ).toBeDefined()
      expect(page.request).not.toHaveBeenCalled()
    },
  )

  test('sends the digits of a pasted phone with the captcha', async () => {
    const page = renderPanel()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit()

    const status = await screen.findByRole('status')

    expect(status.textContent).toBe(
      'A manager will get in touch with you by phone or email.',
    )
    expect(screen.getByRole('heading', { name: 'Thank you!' })).toBeDefined()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(page.request.mock.calls).toEqual([
      [{ input: SENT_ORDER }, { 'cf-turnstile-token': 'token-1' }],
    ])
  })

  test.each(['', '   '])('sends the message "%s" as null', async (message) => {
    const page = renderPanel()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit({ ...ORDER, message })

    await screen.findByRole('status')

    expect(page.request.mock.calls[0]?.[0]).toEqual({
      input: { ...SENT_ORDER, message: null },
    })
  })

  test('is empty again on the next visit', async () => {
    const page = renderPanel()
    page.answer.mockReturnValue(SENT_ANSWER)
    submit()

    await screen.findByRole('status')

    page.leaveAndReturn()

    expect(getField(/Message/).value).toBe('')
    expect(screen.queryByRole('status')).toBeNull()
  })

  test('sends nothing before the captcha has passed', async () => {
    const page = renderPanel()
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
    const page = renderPanel()
    page.answer.mockReturnValue(answer)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(getValues()).toEqual(SENT_ORDER)
  })

  test('puts the refusal of a field under it', async () => {
    const page = renderPanel()
    page.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { phone: 'INVALID' }),
    )

    submit()

    expect(
      await screen.findByRole('textbox', {
        name: /Phone number/,
        description: 'Use up to 20 digits and nothing else.',
      }),
    ).toBeDefined()
    expect(getField(/Message/).value).toBe(ORDER.message)
  })

  test('sends once when pressed twice', async () => {
    const page = renderPanel()
    page.answer.mockReturnValue(SENT_ANSWER)

    submit()
    fireEvent.click(getButton())

    await screen.findByRole('status')

    expect(page.request).toHaveBeenCalledTimes(1)
  })
})
