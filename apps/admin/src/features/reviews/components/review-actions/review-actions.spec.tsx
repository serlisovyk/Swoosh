import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { toast } from '@swoosh/ui'
import { ReviewStatus } from '@/shared/graphql/generated'
import {
  createRefusal,
  createReview,
  createReviewsAnswer,
  findCard,
  installPopoverStubs,
  renderPanel,
  stubReviewsApi,
} from '@/tests/utils'

const TRAIL = {
  __typename: 'ReviewedProduct',
  id: 'product-2',
  name: 'Trail Mid',
  slug: 'trail-mid',
}

const FIRST = createReview()

const SECOND = createReview({ id: 'review-2', product: TRAIL })

const CHANGED_NOTICE = 'This review changed while you read it. Check it again.'

const CHANGED_REFUSAL = createRefusal('VALIDATION_FAILED', {
  version: 'CHANGED',
})

async function press(cardName: string, button: string) {
  const card = within(await findCard(cardName))

  fireEvent.click(card.getByRole('button', { name: button }))
}

function getButtonNames(card: HTMLElement) {
  return within(card)
    .getAllByRole('button')
    .map((button) => button.textContent)
}

describe('ReviewActions', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test.each([
    ['/reviews', ReviewStatus.PENDING, ['Publish', 'Reject']],
    ['/reviews?status=published', ReviewStatus.PUBLISHED, ['Reject']],
    ['/reviews?status=rejected', ReviewStatus.REJECTED, ['Publish']],
  ])('offers on %s what changes the status', async (address, status, names) => {
    const api = stubReviewsApi()
    const items = [createReview({ status })]
    api.reviews.mockReturnValue(createReviewsAnswer({ items }))

    renderPanel(address)

    expect(getButtonNames(await findCard('Harbor Low'))).toEqual(names)
  })

  test.each([
    ['Publish', 'PublishReview', 'Review published'],
    ['Reject', 'RejectReview', 'Review rejected'],
  ])(
    'sends %s with the version that was read and moves on',
    async (button, operation, message) => {
      const api = stubReviewsApi()
      const success = jest.spyOn(toast, 'success')
      api.reviews
        .mockReturnValueOnce(createReviewsAnswer({ items: [FIRST, SECOND] }))
        .mockReturnValue(createReviewsAnswer({ items: [SECOND] }))

      renderPanel('/reviews')

      await press('Harbor Low', button)

      await waitFor(() => expect(success).toHaveBeenCalledWith(message))

      expect(api.decide).toHaveBeenCalledWith(operation, {
        id: 'review-1',
        input: { version: 1 },
      })

      const next = await findCard('Trail Mid')

      await waitFor(() => expect(document.activeElement).toBe(next))

      expect(screen.queryByRole('article', { name: 'Harbor Low' })).toBeNull()
    },
  )

  test('goes to the card before the one that was last', async () => {
    const api = stubReviewsApi()
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer({ items: [FIRST, SECOND] }))
      .mockReturnValue(createReviewsAnswer({ items: [FIRST] }))

    renderPanel('/reviews')

    await press('Trail Mid', 'Publish')

    const before = await findCard('Harbor Low')

    await waitFor(() => expect(document.activeElement).toBe(before))
  })

  test('goes to the list when nothing is left', async () => {
    const api = stubReviewsApi()
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer())
      .mockReturnValue(createReviewsAnswer({ items: [] }))

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    expect(await screen.findByText('Nothing to check')).toBeDefined()

    const list = screen.getByRole('region', { name: 'Results' })

    await waitFor(() => expect(document.activeElement).toBe(list))
  })

  test('opens the page before when the last of a page is decided', async () => {
    const api = stubReviewsApi()
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer({ total: 11 }))
      .mockReturnValueOnce(createReviewsAnswer({ items: [], total: 10 }))
      .mockReturnValue(createReviewsAnswer({ items: [SECOND], total: 10 }))

    const { router } = renderPanel('/reviews?page=2')

    await press('Harbor Low', 'Publish')

    await waitFor(() => expect(router.state.location.search).toBe(''))

    expect(await findCard('Trail Mid')).toBeDefined()
  })

  test('takes no second press while the first one is on its way', async () => {
    const api = stubReviewsApi()
    api.decide.mockReturnValue(new Promise(() => {}))

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')
    await press('Harbor Low', 'Publish')
    await press('Harbor Low', 'Reject')

    await waitFor(() => expect(api.decide).toHaveBeenCalledTimes(1))
  })

  test('shows the changed review and asks to check it again', async () => {
    const api = stubReviewsApi()
    const changed = createReview({ text: 'Another text.', version: 2 })
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer())
      .mockReturnValue(createReviewsAnswer({ items: [changed] }))
    api.decide.mockReturnValueOnce(CHANGED_REFUSAL)

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    const card = await findCard('Harbor Low')

    expect(await within(card).findByText(CHANGED_NOTICE)).toBeDefined()
    expect(within(card).getByText('Another text.')).toBeDefined()
    expect(document.activeElement).toBe(card)

    await press('Harbor Low', 'Publish')

    await waitFor(() =>
      expect(api.decide).toHaveBeenLastCalledWith('PublishReview', {
        id: 'review-1',
        input: { version: 2 },
      }),
    )
    await waitFor(() => expect(screen.queryByText(CHANGED_NOTICE)).toBeNull())
  })

  test('follows a review that the change took to Pending', async () => {
    const api = stubReviewsApi()
    const published = createReview({ status: ReviewStatus.PUBLISHED })
    const changed = createReview({ text: 'Another text.', version: 2 })
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer({ items: [published] }))
      .mockReturnValueOnce(createReviewsAnswer({ items: [] }))
      .mockReturnValue(createReviewsAnswer({ items: [changed] }))
    api.decide.mockReturnValueOnce(CHANGED_REFUSAL)

    const { router } = renderPanel('/reviews?status=published')

    await press('Harbor Low', 'Reject')

    await waitFor(() => expect(router.state.location.search).toBe(''))

    const card = await findCard('Harbor Low')

    expect(await within(card).findByText(CHANGED_NOTICE)).toBeDefined()
    expect(within(card).getByText('Another text.')).toBeDefined()
  })

  test('takes the focus again when it is refused a second time', async () => {
    const api = stubReviewsApi()
    api.decide.mockReturnValue(CHANGED_REFUSAL)

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    const card = await findCard('Harbor Low')

    await waitFor(() => expect(document.activeElement).toBe(card))

    card.blur()
    await press('Harbor Low', 'Publish')

    await waitFor(() => expect(document.activeElement).toBe(card))

    expect(within(card).getByText(CHANGED_NOTICE)).toBeDefined()
  })

  test('leaves the focus alone when the marked card is shown again', async () => {
    const api = stubReviewsApi()
    api.decide.mockReturnValue(CHANGED_REFUSAL)

    const { router } = renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    expect(await screen.findByText(CHANGED_NOTICE)).toBeDefined()

    api.reviews.mockReturnValue(createReviewsAnswer({ items: [SECOND] }))
    await act(() => router.navigate('/reviews?status=published'))
    await findCard('Trail Mid')
    api.reviews.mockReturnValue(createReviewsAnswer())
    await act(() => router.navigate('/reviews'))

    const card = await findCard('Harbor Low')

    expect(document.activeElement).not.toBe(card)
  })

  test('stays on the tab opened while the refusal was on its way', async () => {
    const api = stubReviewsApi()
    const refusal = Promise.withResolvers<typeof CHANGED_REFUSAL>()
    api.decide.mockReturnValue(refusal.promise)

    const { router } = renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    api.reviews.mockReturnValue(createReviewsAnswer({ items: [SECOND] }))
    await act(() => router.navigate('/reviews?status=published'))
    await findCard('Trail Mid')
    await act(async () => refusal.resolve(CHANGED_REFUSAL))

    expect(router.state.location.search).toBe('?status=published')
  })

  test('stays on the tab opened while the changed list was read', async () => {
    const api = stubReviewsApi()
    const list = Promise.withResolvers<ReturnType<typeof createReviewsAnswer>>()
    api.decide.mockReturnValue(CHANGED_REFUSAL)

    const { router } = renderPanel('/reviews')

    await findCard('Harbor Low')
    api.reviews.mockReturnValueOnce(list.promise)
    await press('Harbor Low', 'Publish')
    await waitFor(() => expect(api.reviews).toHaveBeenCalledTimes(2))

    api.reviews.mockReturnValue(createReviewsAnswer({ items: [SECOND] }))
    await act(() => router.navigate('/reviews?status=published'))
    await findCard('Trail Mid')
    await act(async () => list.resolve(createReviewsAnswer({ items: [] })))

    expect(router.state.location.search).toBe('?status=published')
  })

  test('moves the focus on when the review was deleted', async () => {
    const api = stubReviewsApi()
    api.reviews
      .mockReturnValueOnce(createReviewsAnswer({ items: [FIRST, SECOND] }))
      .mockReturnValue(createReviewsAnswer({ items: [SECOND] }))
    api.decide.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    const next = await findCard('Trail Mid')

    await waitFor(() => expect(document.activeElement).toBe(next))
  })

  test('says why nothing was done and keeps the review', async () => {
    const api = stubReviewsApi()
    api.decide.mockReturnValue(createRefusal('INTERNAL'))
    const error = jest.spyOn(toast, 'error')

    renderPanel('/reviews')

    await press('Harbor Low', 'Publish')

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith('Something went wrong. Try again.'),
    )

    expect(screen.getByRole('article', { name: 'Harbor Low' })).toBeDefined()
  })
})
