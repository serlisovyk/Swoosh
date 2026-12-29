import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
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

describe('ReviewList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows what was written, by whom and about which pair', async () => {
    stubReviewsApi()

    renderPanel('/reviews')

    const card = within(await findCard('Harbor Low'))
    const product = card.getByRole('link', { name: 'Harbor Low' })

    expect(product.getAttribute('href')).toBe(
      'http://localhost:3100/products/harbor-low',
    )
    expect(product.getAttribute('target')).toBe('_blank')
    expect(card.getByText('Rated 4 out of 5')).toBeDefined()
    expect(card.getByText('Dec 28, 2026, 10:42 AM')).toBeDefined()
    expect(card.getByText('Jane Doe')).toBeDefined()
    expect(card.getByText('jane@example.com')).toBeDefined()
    expect(card.getByText('Light and soft.')).toBeDefined()
    expect(card.queryByText('Changed')).toBeNull()
  })

  test('says when a review was changed and calls a nameless author a buyer', async () => {
    const api = stubReviewsApi()
    const review = createReview({
      authorName: null,
      updatedAt: new Date('2026-12-29T09:00:00').toISOString(),
    })
    api.reviews.mockReturnValue(createReviewsAnswer({ items: [review] }))

    renderPanel('/reviews')

    const card = within(await findCard('Harbor Low'))

    expect(card.getByText('Buyer')).toBeDefined()
    expect(card.getByText('Dec 29, 2026, 9:00 AM')).toBeDefined()
  })

  test.each([
    ['/reviews', 'Pending', ReviewStatus.PENDING],
    ['/reviews?status=published', 'Published', ReviewStatus.PUBLISHED],
    ['/reviews?status=rejected', 'Rejected', ReviewStatus.REJECTED],
  ])('opens %s on the tab %s', async (address, label, status) => {
    const api = stubReviewsApi()

    renderPanel(address)

    await findCard('Harbor Low')

    const tabs = within(screen.getByRole('navigation', { name: 'Status' }))

    expect(api.reviews).toHaveBeenCalledWith({
      input: { status, page: 1, pageSize: 10 },
    })
    expect(
      tabs.getByRole('link', { name: label }).getAttribute('aria-current'),
    ).toBe('page')
  })

  test.each([
    ['/reviews', 'Nothing to check'],
    ['/reviews?status=published', 'No published reviews'],
    ['/reviews?status=rejected', 'No rejected reviews'],
  ])('says that %s has nothing', async (address, text) => {
    const api = stubReviewsApi()
    api.reviews.mockReturnValue(createReviewsAnswer({ items: [] }))

    renderPanel(address)

    expect(await screen.findByText(text)).toBeDefined()
    expect(screen.queryByRole('article')).toBeNull()
  })

  test('shows that it is loading', async () => {
    const api = stubReviewsApi()
    api.reviews.mockReturnValue(new Promise(() => {}))

    renderPanel('/reviews')

    expect(await screen.findByRole('region', { name: 'Loading' })).toBeDefined()
  })

  test('says why the reviews did not load and reads them again', async () => {
    const api = stubReviewsApi()
    api.reviews.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/reviews')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findCard('Harbor Low')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  test('opens the last page instead of one that is past it', async () => {
    const api = stubReviewsApi()
    api.reviews.mockImplementation((variables) => {
      const isPast = JSON.stringify(variables).includes('"page":3')
      const items = isPast ? [] : [createReview()]

      return createReviewsAnswer({ items, total: 11 })
    })

    const { router } = renderPanel('/reviews?status=rejected&page=3')

    await findCard('Harbor Low')

    await waitFor(() =>
      expect(router.state.location.search).toBe('?status=rejected&page=2'),
    )
  })
})
