import { ApolloProvider } from '@apollo/client/react'
import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { createApiClient } from '@/tests/utils'
import { NewsletterCard } from './newsletter-card'

function renderCard() {
  const api = createApiClient()

  render(
    <ApolloProvider client={api.client}>
      <NewsletterCard />
    </ApolloProvider>,
  )

  return api
}

describe('NewsletterCard', () => {
  test('asks for the email in a light field under its own heading', () => {
    renderCard()

    const heading = screen.getByRole('heading', { level: 2 })
    const field = screen.getByRole('textbox', { name: 'Email' })
    const link = screen.getByRole('link', { name: 'privacy policy' })

    expect(heading.textContent).toBe('Subscribe to the newsletter')
    expect([...field.classList]).toEqual(['line'])
    expect(link.getAttribute('href')).toBe('/privacy')
  })

  test('sends the email and thanks for it', async () => {
    const api = renderCard()
    api.answer.mockReturnValue({ data: { subscribeToNewsletter: true } })

    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'jane@example.com' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }))

    const status = await screen.findByRole('status')

    expect(status.textContent).toBe('Thank you for subscribing!')
    expect(api.request.mock.calls).toEqual([
      [{ input: { email: 'jane@example.com' } }, undefined],
    ])
  })
})
