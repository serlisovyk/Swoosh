import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { PRODUCT_RATING } from '@/tests/constants'
import { ReviewSummary } from './review-summary'

describe('ReviewSummary', () => {
  test('shows the mean rating and the number of reviews', () => {
    render(<ReviewSummary rating={PRODUCT_RATING} />)

    expect(screen.getByText('4.3')).toBeTruthy()
    expect(screen.getByText('Rated 4.3 out of 5')).toBeTruthy()
    expect(screen.getByText('7 reviews')).toBeTruthy()
  })

  test('counts the reviews of each rating from 5 to 1', () => {
    render(<ReviewSummary rating={PRODUCT_RATING} />)

    const list = screen.getByRole('list', { name: 'Reviews by rating' })
    const rows = within(list).getAllByRole('listitem')

    expect(rows.map((row) => row.textContent)).toEqual([
      '5 stars4 reviews',
      '4 stars2 reviews',
      '3 stars0 reviews',
      '2 stars0 reviews',
      '1 star1 review',
    ])
  })

  test('shows nothing without a mean rating', () => {
    const rating = { ...PRODUCT_RATING, average: null, count: 0 }

    const { container } = render(<ReviewSummary rating={rating} />)

    expect(container.innerHTML).toBe('')
  })
})
