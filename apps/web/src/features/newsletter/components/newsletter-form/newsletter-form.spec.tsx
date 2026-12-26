import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createApiClient, createRefusal } from '@/tests/utils'
import { NewsletterForm } from './newsletter-form'

const SUBSCRIBED_ANSWER = { data: { subscribeToNewsletter: true } }

const EMAIL = 'jane@example.com'

function renderForm() {
  const api = createApiClient()

  render(
    <ApolloProvider client={api.client}>
      <NewsletterForm />
    </ApolloProvider>,
  )

  return api
}

function getField() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
}

function getButton() {
  return screen.getByRole('button', { name: 'Subscribe' })
}

function submit(email = EMAIL) {
  fireEvent.change(getField(), { target: { value: email } })
  fireEvent.click(getButton())
}

describe('NewsletterForm', () => {
  afterEach(cleanup)

  test('asks for the email and moves to it', async () => {
    const api = renderForm()

    submit('')

    expect(await screen.findByText('Enter your email.')).toBeDefined()
    expect(document.activeElement).toBe(getField())
    expect(api.request).not.toHaveBeenCalled()
  })

  test.each(['jane', 'jané@example.com', '"jane"@example.com'])(
    'refuses the email %s',
    async (email) => {
      const api = renderForm()

      submit(email)

      expect(
        await screen.findByRole('textbox', {
          name: 'Email',
          description: 'Enter a correct email, such as jane@example.com.',
        }),
      ).toBeDefined()
      expect(api.request).not.toHaveBeenCalled()
    },
  )

  test('sends the email and thanks for it', async () => {
    const api = renderForm()
    api.answer.mockReturnValue(SUBSCRIBED_ANSWER)

    submit()

    const status = await screen.findByRole('status')

    expect(status.textContent).toBe('Thank you for subscribing!')
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(api.request.mock.calls).toEqual([
      [{ input: { email: EMAIL } }, undefined],
    ])
  })

  test.each([
    [
      'too many tries',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests.',
    ],
    ['no API', new TypeError('Failed to fetch'), 'cannot be reached'],
  ])('announces %s and keeps the email', async (_name, answer, message) => {
    const api = renderForm()
    api.answer.mockReturnValue(answer)

    submit()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain(message)
    expect(getField().value).toBe(EMAIL)
  })

  test('puts the refusal of the email under it', async () => {
    const api = renderForm()

    api.answer.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { email: 'INVALID' }),
    )

    submit()

    expect(
      await screen.findByRole('textbox', {
        name: 'Email',
        description: 'Enter a correct email, such as jane@example.com.',
      }),
    ).toBeDefined()
  })

  test('sends once when pressed twice', async () => {
    const api = renderForm()
    api.answer.mockReturnValue(SUBSCRIBED_ANSWER)
    api.delay.mockReturnValue(10)
    const warn = jest.spyOn(console, 'warn')

    submit()
    fireEvent.click(getButton())

    await screen.findByRole('status')

    expect(api.request).toHaveBeenCalledTimes(1)
    expect(warn).not.toHaveBeenCalled()
  })

  test('links the privacy policy', () => {
    renderForm()

    const link = screen.getByRole('link', { name: 'privacy policy' })

    expect(link.getAttribute('href')).toBe('/privacy')
    expect(link.parentElement?.textContent).toBe(
      'By subscribing you agree to the privacy policy',
    )
  })
})
