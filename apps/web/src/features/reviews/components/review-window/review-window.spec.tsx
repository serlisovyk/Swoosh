import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { OwnReviewCardFragment } from '@/shared/graphql/generated'
import { OWN_REVIEW } from '@/tests/constants'
import {
  createApiClient,
  createApiWrapper,
  createRefusal,
  installDialogStubs,
  mockNextImage,
} from '@/tests/utils'

await mockNextImage()

const { ReviewWindow } = await import('./review-window')

type Answer = ReturnType<ReturnType<typeof createApiClient>['answer']>

const CREATED: Answer = { data: { createReview: OWN_REVIEW } }

function renderWindow(
  review?: OwnReviewCardFragment,
  answer: Answer = CREATED,
) {
  const api = createApiClient()
  api.answer.mockReturnValue(answer)

  const handlers = {
    onClose: jest.fn(),
    onFinish: jest.fn(),
    onTaken: jest.fn<() => Promise<void>>(() => Promise.resolve()),
  }

  render(<ReviewWindow productId="1" review={review} isOpen {...handlers} />, {
    wrapper: createApiWrapper(api.client),
  })

  return { api, ...handlers }
}

function chooseStars(count: number) {
  fireEvent.click(screen.getByRole('radio', { name: `${count} stars` }))
}

function write(text: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Review' }), {
    target: { value: text },
  })
}

async function send(label = 'Leave a review') {
  await act(
    async () =>
      void fireEvent.click(screen.getByRole('button', { name: label })),
  )
}

function pressCross() {
  const [cross] = screen.getAllByRole('button', { name: 'Close' })

  if (cross) fireEvent.click(cross)
}

beforeAll(installDialogStubs)

describe('ReviewWindow', () => {
  test('asks for a rating and a text before it sends', async () => {
    const { api } = renderWindow()

    await send()

    expect(
      screen.getAllByRole('alert').map((alert) => alert.textContent),
    ).toEqual(['Choose a rating.', 'Write your review.'])
    expect(api.request).not.toHaveBeenCalled()
  })

  test('refuses a text that is too long', async () => {
    const { api } = renderWindow()

    chooseStars(4)
    write('a'.repeat(2001))

    await send()

    expect(screen.getByRole('alert').textContent).toBe(
      'A review has up to 2000 characters.',
    )
    expect(api.request).not.toHaveBeenCalled()
  })

  test('creates the review and says that it waits for the check', async () => {
    const { api } = renderWindow()

    chooseStars(4)
    write('Light and soft.')

    await send()

    expect(api.request).toHaveBeenCalledWith(
      {
        input: {
          productId: '1',
          rating: 4,
          text: 'Light and soft.',
          photoIds: [],
        },
      },
      undefined,
    )
    expect(screen.getByRole('dialog', { name: 'Review sent' })).toBeTruthy()
    expect(screen.getByText(/will appear after the check/)).toBeTruthy()
  })

  test('changes the review that is there', async () => {
    const { api } = renderWindow(OWN_REVIEW, {
      data: { updateReview: OWN_REVIEW },
    })

    const stars = screen.getByRole<HTMLInputElement>('radio', {
      name: '5 stars',
    })

    expect(
      screen.getByRole('dialog', { name: 'Edit your review' }),
    ).toBeTruthy()
    expect(stars.checked).toBe(true)
    expect(screen.getByDisplayValue('Fits well.')).toBeTruthy()

    chooseStars(3)
    await send('Save changes')

    expect(api.request.mock.calls).toEqual([
      [
        { id: 'own', input: { rating: 3, text: 'Fits well.', photoIds: [] } },
        undefined,
      ],
    ])
  })

  test('reads the open list again after a published review was changed', async () => {
    const review = { ...OWN_REVIEW, status: 'PUBLISHED' as const }
    const { api } = renderWindow(review, { data: { updateReview: review } })

    await send('Save changes')

    await waitFor(() => expect(api.answer).toHaveBeenCalledWith('Reviews'))
  })

  test('keeps the form and says why the review was refused', async () => {
    renderWindow(undefined, createRefusal('FORBIDDEN'))

    chooseStars(4)
    write('Light and soft.')

    await send()

    expect(screen.getByRole('alert').textContent).toBe(
      'You do not have access to this.',
    )
    expect(screen.getByDisplayValue('Light and soft.')).toBeTruthy()
  })

  test('hands over to the review that was written meanwhile', async () => {
    const refusal = createRefusal('VALIDATION_FAILED', { productId: 'TAKEN' })
    const { onTaken } = renderWindow(undefined, refusal)

    chooseStars(4)
    write('Light and soft.')

    await send()

    expect(onTaken).toHaveBeenCalledTimes(1)
  })

  test('closes at once while nothing was typed', () => {
    const { onClose } = renderWindow()

    pressCross()

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog', { name: /Discard/ })).toBeNull()
  })

  test('asks before it drops what was typed', () => {
    const { onClose } = renderWindow()

    write('Light')

    pressCross()

    fireEvent.click(screen.getByRole('button', { name: 'Keep writing' }))

    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByDisplayValue('Light')).toBeTruthy()

    pressCross()
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('does not close while it is sending', async () => {
    jest.useFakeTimers()
    const { api, onClose } = renderWindow()
    api.delay.mockReturnValue(1000)

    chooseStars(4)
    write('Light and soft.')

    await send()

    expect(screen.getByText('Sending your review')).toBeTruthy()

    pressCross()

    expect(onClose).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: /Discard/ })).toBeNull()

    await act(() => jest.advanceTimersByTimeAsync(1000))

    expect(screen.getByText(/after the check/)).toBeTruthy()

    jest.useRealTimers()
  })

  test('closes the sent review without a question', async () => {
    const { onClose } = renderWindow()

    chooseStars(4)
    write('Light and soft.')
    await send()

    pressCross()

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
