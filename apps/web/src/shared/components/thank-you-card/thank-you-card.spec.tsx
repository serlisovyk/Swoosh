import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { ThankYouCard } from './thank-you-card'

describe('ThankYouCard', () => {
  test('takes the focus, which the sent form took with it', () => {
    render(<ThankYouCard text="We will call you soon." />)

    const heading = screen.getByRole('heading', { level: 3 })

    expect(document.activeElement).toBe(heading.parentElement)
  })

  test('thanks and announces its text', () => {
    render(<ThankYouCard text="We will call you soon." />)

    const heading = screen.getByRole('heading', { level: 3 })

    expect(heading.textContent).toBe('Thank you!')
    expect(screen.getByRole('status').textContent).toBe(
      'We will call you soon.',
    )
  })
})
