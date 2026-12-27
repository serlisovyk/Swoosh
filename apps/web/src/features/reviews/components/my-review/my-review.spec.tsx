import { Activity } from 'react'
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import type { OwnReviewCardFragment } from '@/shared/graphql/generated'
import type { Session } from '@/shared/session/types'
import {
  LOADING,
  LOGGED_IN,
  OWN_REVIEW,
  RUNNER_PHOTO_SIZES,
  UNAVAILABLE,
} from '@/tests/constants'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
  installDialogStubs,
  mockNextImage,
  mockPathname,
} from '@/tests/utils'

const usePathname = mockPathname()

await mockNextImage()

const { MyReview } = await import('./my-review')

function answerMyReview(
  canReview: boolean,
  review: OwnReviewCardFragment | null,
) {
  return {
    data: { myReview: { __typename: 'MyReview' as const, canReview, review } },
  }
}

function renderMyReview(session: Session | undefined, api = createApiClient()) {
  render(<MyReview productId="1" />, {
    wrapper: createSessionWrapper(session, api),
  })

  return api
}

function renderOwnReview(review: OwnReviewCardFragment = OWN_REVIEW) {
  const api = createApiClient()
  api.answer.mockImplementation((operation) => {
    if (operation === 'DeleteReview') return { data: { deleteReview: true } }

    if (operation === 'Reviews') {
      return {
        data: {
          reviews: { __typename: 'ReviewsPage', total: 0, items: [] },
        },
      }
    }

    const isDeleted = api.answer.mock.calls.some(
      ([name]) => name === 'DeleteReview',
    )

    return answerMyReview(isDeleted, isDeleted ? null : review)
  })

  return renderMyReview(LOGGED_IN, api)
}

async function openEmptyForm() {
  fireEvent.click(await screen.findByRole('button', { name: 'Leave a review' }))
}

function write(text: string) {
  const field = screen.getByRole('textbox', { name: 'Review' })

  fireEvent.change(field, { target: { value: text } })
}

function confirmDelete() {
  const dialog = screen.getByRole('dialog', { name: 'Delete the review?' })

  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
}

function getAsked(api: ReturnType<typeof createApiClient>) {
  return api.answer.mock.calls.map(([operation]) => operation)
}

beforeAll(installDialogStubs)

afterEach(() => void jest.clearAllMocks())

describe('MyReview', () => {
  test('keeps a blank box while the session is unknown', () => {
    const api = createApiClient()

    render(<MyReview productId="1" />, {
      wrapper: createSessionWrapper(LOADING, api),
    })

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByText(/review/i)).toBeNull()
    expect(api.answer).not.toHaveBeenCalled()
  })

  test('asks a guest to sign in and come back to the product', () => {
    usePathname.mockReturnValue('/products/runner')

    renderMyReview(undefined)

    const link = screen.getByRole('link', { name: 'Sign in' })

    expect(screen.getByText(/You need an account/)).toBeTruthy()
    expect(link.getAttribute('href')).toBe(
      '/sign-in?returnTo=%2Fproducts%2Frunner',
    )
  })

  test('shows nothing when the session could not be read', () => {
    const api = createApiClient()

    const { container } = render(<MyReview productId="1" />, {
      wrapper: createSessionWrapper(UNAVAILABLE, api),
    })

    expect(container.textContent).toBe('')
    expect(api.answer).not.toHaveBeenCalled()
  })

  test('shows nothing when the answer could not be read', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(new TypeError('fetch failed'))

    const { container } = render(<MyReview productId="1" />, {
      wrapper: createSessionWrapper(LOGGED_IN, api),
    })

    await waitFor(() => expect(container.innerHTML).toBe(''))

    expect(api.request).toHaveBeenCalledWith({ productId: '1' }, undefined)
  })

  test('tells who did not receive the product that only buyers write', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(answerMyReview(false, null))

    renderMyReview(LOGGED_IN, api)

    expect(
      await screen.findByText(
        'Only buyers who received this product write reviews.',
      ),
    ).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('lets a buyer write a review and then shows it', async () => {
    const api = createApiClient()

    api.answer.mockImplementation((operation) => {
      if (operation === 'CreateReview') {
        return { data: { createReview: OWN_REVIEW } }
      }

      return answerMyReview(true, null)
    })

    renderMyReview(LOGGED_IN, api)

    fireEvent.click(
      await screen.findByRole('button', { name: 'Leave a review' }),
    )

    const dialog = screen.getByRole('dialog', { name: 'Leave a review' })

    fireEvent.click(within(dialog).getByRole('radio', { name: '5 stars' }))

    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Review' }), {
      target: { value: 'Fits well.' },
    })

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Leave a review' }),
    )

    expect(await screen.findByText('Waits for the check')).toBeTruthy()

    const sent = screen.getByRole('dialog', { name: 'Review sent' })
    const [cross] = within(sent).getAllByRole('button', { name: 'Close' })

    if (cross) fireEvent.click(cross)

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))

    expect(
      screen.getByRole('dialog', { name: 'Edit your review' }),
    ).toBeTruthy()
  })

  test('keeps what was typed when its page is hidden and shown again', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(answerMyReview(true, null))

    const wrapper = createSessionWrapper(LOGGED_IN, api)
    const page = <MyReview productId="1" />
    const { rerender } = render(<Activity mode="visible">{page}</Activity>, {
      wrapper,
    })

    await openEmptyForm()
    write('Fits well.')

    rerender(<Activity mode="hidden">{page}</Activity>)
    rerender(<Activity mode="visible">{page}</Activity>)

    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Leave a review' }))

    expect(screen.getByDisplayValue('Fits well.')).toBeTruthy()
  })

  test('starts an empty form after the review of a draft was deleted', async () => {
    renderOwnReview()

    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }))
    write('Fits very well.')
    screen.getByRole<HTMLDialogElement>('dialog').close()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    confirmDelete()

    await openEmptyForm()

    expect(screen.getByRole('dialog', { name: 'Leave a review' })).toBeTruthy()
    expect(screen.queryByDisplayValue('Fits very well.')).toBeNull()
  })

  test('starts an empty form after the last one was discarded', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(answerMyReview(true, null))

    renderMyReview(LOGGED_IN, api)

    await openEmptyForm()
    write('Fits well.')

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }))
    fireEvent.click(screen.getByRole('button', { name: 'Leave a review' }))

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.queryByDisplayValue('Fits well.')).toBeNull()
  })

  test('shows the review that was written elsewhere meanwhile', async () => {
    const api = createApiClient()

    api.answer.mockImplementation((operation) => {
      if (operation === 'CreateReview') {
        return createRefusal('VALIDATION_FAILED', { productId: 'TAKEN' })
      }

      const isRefused = api.answer.mock.calls.some(
        ([name]) => name === 'CreateReview',
      )

      return answerMyReview(!isRefused, isRefused ? OWN_REVIEW : null)
    })

    renderMyReview(LOGGED_IN, api)

    fireEvent.click(
      await screen.findByRole('button', { name: 'Leave a review' }),
    )

    const dialog = screen.getByRole('dialog', { name: 'Leave a review' })

    fireEvent.click(within(dialog).getByRole('radio', { name: '5 stars' }))

    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Review' }), {
      target: { value: 'Fits well.' },
    })

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Leave a review' }),
    )

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(screen.getByText('Your review')).toBeTruthy()
  })

  test.each([
    ['PENDING', 'Waits for the check'],
    ['PUBLISHED', 'Published'],
    ['REJECTED', 'Not accepted'],
  ] as const)('shows the own %s review', async (status, state) => {
    renderOwnReview({ ...OWN_REVIEW, status })

    const heading = await screen.findByRole('heading', { level: 3 })

    expect(heading.textContent).toBe('Your review')
    expect(screen.getByText(state)).toBeTruthy()
    expect(screen.getByText('Fits well.')).toBeTruthy()
    expect(screen.getByText('Rated 5 out of 5')).toBeTruthy()
    expect(screen.getByText('August 20, 2026')).toBeTruthy()
  })

  test('shows the ready photos and a box for one that is not', async () => {
    renderOwnReview({
      ...OWN_REVIEW,
      photos: [
        {
          __typename: 'OwnReviewPhoto',
          fileId: 'a',
          state: 'READY',
          sizes: RUNNER_PHOTO_SIZES.map((size) => ({
            __typename: 'PhotoSize',
            ...size,
          })),
        },
        {
          __typename: 'OwnReviewPhoto',
          fileId: 'b',
          state: 'PENDING',
          sizes: [],
        },
      ],
    })

    const photo = await screen.findByRole('img')

    expect(photo.getAttribute('alt')).toBe('Photo 1 of your review')
    expect(screen.getByText('Photo 2 has no picture yet')).toBeTruthy()
  })

  test('keeps the review when the delete is not confirmed', async () => {
    const api = renderOwnReview()

    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))

    const dialog = screen.getByRole('dialog', { name: 'Delete the review?' })

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(dialog.getAttribute('open')).toBeNull()
    expect(getAsked(api)).toEqual(['MyReview'])
  })

  test('deletes the review and reads the review of this person again', async () => {
    const api = renderOwnReview()

    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))

    confirmDelete()

    await waitFor(() => expect(screen.queryByText('Your review')).toBeNull())

    expect(api.request).toHaveBeenCalledWith({ id: 'own' }, undefined)
    expect(getAsked(api)).toEqual(['MyReview', 'DeleteReview', 'MyReview'])
  })

  test('reads the open list again when a published review is deleted', async () => {
    const api = renderOwnReview({ ...OWN_REVIEW, status: 'PUBLISHED' })

    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))

    confirmDelete()

    await waitFor(() => expect(getAsked(api)).toContain('Reviews'))

    expect(api.request).toHaveBeenLastCalledWith(
      { input: { productId: '1', page: 1, sort: 'NEWEST', pageSize: 5 } },
      undefined,
    )
  })
})
