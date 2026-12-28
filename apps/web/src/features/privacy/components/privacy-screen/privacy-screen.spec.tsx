import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { PrivacyScreen } from './privacy-screen'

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
    ])
  })

  test('says what visitors of the admin panel see', () => {
    render(<PrivacyScreen />)

    expect(
      screen.getByText(
        'Visitors of the admin panel see what was ordered and for how much, never who ordered it.',
      ),
    ).toBeDefined()
  })

  test('gives the email of the shop to write to', () => {
    render(<PrivacyScreen />)

    const [link] = screen.getAllByRole('link', { name: 'hello@example.com' })

    expect(link?.getAttribute('href')).toBe('mailto:hello@example.com')
  })
})
