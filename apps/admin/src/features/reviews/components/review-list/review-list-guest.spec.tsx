import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { ReviewStatus } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createGuestReview,
  createGuestReviewsAnswer,
  createReviewPhoto,
  findCard,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubGuestReviewsApi,
} from '@/tests/utils'

const REASON = 'A guest can not change a review.'

const HIDDEN = 'The author and the text are hidden from a guest.'

describe('ReviewList for a guest', () => {
  beforeAll(() => {
    installPopoverStubs()
    installDialogStubs()
  })

  beforeEach(enterGuestView)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows only the product, the stars and the date of a waiting one', async () => {
    const api = stubGuestReviewsApi()

    renderPanel('/reviews')

    const card = within(await findCard('Harbor Low'))

    expect(card.getByText(HIDDEN)).toBeDefined()
    expect(card.getByText('Rated 4 out of 5')).toBeDefined()
    expect(card.queryByRole('img', { name: /Photo/ })).toBeNull()
    expect(api.reviews).toHaveBeenCalledWith({
      input: { status: ReviewStatus.PENDING, page: 1, pageSize: 10 },
    })
    expect(api.getOperationNames()).not.toContain('AdminReviews')
  })

  test('shows what the shop shows of a published one', async () => {
    const api = stubGuestReviewsApi()
    const published = {
      __typename: 'GuestReviewContent',
      text: 'Light and soft.',
      authorName: 'Jane D.',
      photos: [
        {
          __typename: 'ReviewPhoto',
          sizes: createReviewPhoto('side').sizes,
        },
      ],
    }
    const review = createGuestReview({
      status: ReviewStatus.PUBLISHED,
      published,
    })
    api.reviews.mockReturnValue(createGuestReviewsAnswer([review]))

    renderPanel('/reviews?status=published')

    const card = within(await findCard('Harbor Low'))

    expect(card.getByText('Jane D.')).toBeDefined()
    expect(card.getByText('Light and soft.')).toBeDefined()
    expect(card.queryByText(HIDDEN)).toBeNull()

    fireEvent.click(
      card.getByRole('button', { name: 'Photo 1 of the review by Jane D.' }),
    )

    expect(screen.getByRole('dialog', { name: 'Review photo' })).toBeDefined()
  })

  test('shows the buttons off and says why', async () => {
    stubGuestReviewsApi()

    renderPanel('/reviews')

    const card = within(await findCard('Harbor Low'))
    const reason = screen.getByText(REASON)

    for (const name of ['Publish', 'Reject']) {
      const button = card.getByRole<HTMLButtonElement>('button', { name })

      expect(button.disabled).toBe(true)
      expect(button.getAttribute('aria-describedby')).toBe(reason.id)
    }
  })
})
