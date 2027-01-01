import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

jest.unstable_mockModule('@/features/contacts', () => ({
  WriteToUs: () => 'write to us at shop@example.com',
}))

const { PrivacyScreen } = await import('./privacy-screen')

describe('PrivacyScreen', () => {
  test('is divided into sections', () => {
    render(<PrivacyScreen />)

    const sections = screen.getAllByRole('heading', { level: 2 })

    expect(sections.map((section) => section.textContent)).toEqual([
      'What we keep about you',
      'What we use it for',
      'Cookies and browser storage',
      'Services that receive data',
      'How long we keep it',
      'Your choices',
    ])
  })

  test('lists everything the shop leaves in the browser', () => {
    render(<PrivacyScreen />)

    const rows = screen.getAllByRole('row').slice(1)

    expect(rows.map((row) => row.firstChild?.textContent)).toEqual([
      'swoosh_session',
      'swoosh_cart',
      'favoriteProductIds',
      'cookie-notice-closed',
      'swoosh.orderPageAddress',
      'swoosh.plannedPayment',
    ])
  })

  test('says what visitors of the admin panel see', () => {
    render(<PrivacyScreen />)

    expect(
      screen.getByText(
        'Visitors of the admin panel see what was ordered and for how much, never who ordered it. They see when a message or a request was sent and how far it is, never who sent it.',
      ),
    ).toBeDefined()
  })

  test.each([
    'Messages from the contact form: your name, email and the message, how far it is, and a note the staff may add.',
    'Custom order requests: your name, phone, email and message, if you write one, how far the request is, and a note the staff may add.',
  ])('says what the staff add to a request', (line) => {
    render(<PrivacyScreen />)

    expect(screen.getByText(line)).toBeDefined()
  })

  test.each([
    'If you have a question about your data, write to us at shop@example.com.',
    'Messages, requests and newsletter addresses are not removed with an account. To have them removed, or to see what we keep about you, write to us at shop@example.com.',
  ])('says how to write to the shop', (sentence) => {
    render(<PrivacyScreen />)

    const sentences = [...document.querySelectorAll('p, li')]

    expect(sentences.map((element) => element.textContent)).toContain(sentence)
  })
})
