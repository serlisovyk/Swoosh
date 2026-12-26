import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { JANE_REVIEW } from '@/tests/constants'
import { ReviewCard } from './review-card'

describe('ReviewCard', () => {
  test('shows the author, the stars, the date and the text', () => {
    render(<ReviewCard review={JANE_REVIEW} />)

    const date = screen.getByText('August 16, 2026')

    expect(screen.getByText('Jane D.')).toBeTruthy()
    expect(screen.getByText('Rated 4 out of 5')).toBeTruthy()
    expect(date.getAttribute('datetime')).toBe(JANE_REVIEW.createdAt)
    expect(screen.getByText('Light and soft.')).toBeTruthy()
  })

  test('calls an author without a name a buyer', () => {
    render(<ReviewCard review={{ ...JANE_REVIEW, authorName: null }} />)

    expect(screen.getByText('Buyer')).toBeTruthy()
  })

  test('keeps the line breaks of the text', () => {
    const review = { ...JANE_REVIEW, text: 'Light.\nSoft.' }

    render(<ReviewCard review={review} />)

    const text = screen.getByText(/Light/)

    expect(text.textContent).toBe('Light.\nSoft.')
  })

  test('shows HTML in the text as text', () => {
    const review = { ...JANE_REVIEW, text: '<b>Bold</b>' }

    const { container } = render(<ReviewCard review={review} />)

    expect(screen.getByText('<b>Bold</b>')).toBeTruthy()
    expect(container.querySelector('b')).toBeNull()
  })
})
