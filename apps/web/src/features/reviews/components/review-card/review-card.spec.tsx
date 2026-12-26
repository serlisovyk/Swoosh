import { beforeAll, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { JANE_REVIEW, RUNNER_PHOTO_SIZES } from '@/tests/constants'
import { installDialogStubs, mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ReviewCard } = await import('./review-card')

const PHOTO = {
  __typename: 'ReviewPhoto' as const,
  sizes: RUNNER_PHOTO_SIZES.map((size) => ({
    __typename: 'PhotoSize' as const,
    ...size,
  })),
}

const PHOTOGRAPHED_REVIEW = { ...JANE_REVIEW, photos: [PHOTO] }

beforeAll(installDialogStubs)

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

  test('opens a photo large and closes it', () => {
    render(<ReviewCard review={PHOTOGRAPHED_REVIEW} />)

    const name = 'Photo 1 of the review by Jane D.'

    fireEvent.click(screen.getByRole('button', { name }))

    const dialog = screen.getByRole('dialog', { name: 'Review photo' })

    expect(within(dialog).getByRole('img', { name })).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })
})
