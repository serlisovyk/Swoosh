import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { JANE_REVIEW, PRODUCT_RATING } from '@/tests/constants'
import { createApiClient, createApiWrapper } from '@/tests/utils'

const getFirstReviews = jest.fn<(productId: string) => Promise<unknown>>()

jest.unstable_mockModule('../../api', () => ({ getFirstReviews }))

const { ReviewsContent } = await import('./reviews-content')

function answerReviews(items: unknown[]) {
  getFirstReviews.mockResolvedValue({ total: items.length, items })
}

async function renderContent() {
  const { client } = createApiClient()

  render(await ReviewsContent({ productId: '1', rating: PRODUCT_RATING }), {
    wrapper: createApiWrapper(client),
  })
}

beforeEach(() => answerReviews([JANE_REVIEW]))

describe('ReviewsContent', () => {
  test('shows the rating and the reviews of the product', async () => {
    await renderContent()

    const list = screen.getByRole('list', { name: 'Reviews' })

    expect(getFirstReviews).toHaveBeenLastCalledWith('1')
    expect(screen.getByText('7 reviews')).toBeTruthy()
    expect(within(list).getByText('Light and soft.')).toBeTruthy()
  })

  test('says that there are no reviews yet, without a rating', async () => {
    answerReviews([])

    await renderContent()

    expect(screen.getByText('No reviews yet')).toBeTruthy()
    expect(screen.queryByText('7 reviews')).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
  })

  test('says that the reviews could not be loaded', async () => {
    getFirstReviews.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.getByRole('alert').textContent).toBe(
      'Reviews could not be loaded.',
    )
  })
})
