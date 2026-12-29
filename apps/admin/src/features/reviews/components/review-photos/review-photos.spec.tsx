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
import { PhotoState } from '@/shared/graphql/generated'
import {
  createReview,
  createReviewPhoto,
  createReviewsAnswer,
  findCard,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubReviewsApi,
} from '@/tests/utils'

const PHOTO_NAME = 'Photo 1 of the review by Jane Doe'

const PENDING_NOTE = 'A photo is still processed. Publishing waits for it.'

function answerWith(...photos: object[]) {
  return createReviewsAnswer({ items: [createReview({ photos })] })
}

function stubWith(...photos: object[]) {
  const api = stubReviewsApi()
  api.reviews.mockReturnValue(answerWith(...photos))

  return api
}

async function renderCard() {
  renderPanel('/reviews')

  return within(await findCard('Harbor Low'))
}

describe('ReviewPhotos', () => {
  beforeAll(() => {
    installPopoverStubs()
    installDialogStubs()
  })

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('opens a photo large in the best copy and closes it', async () => {
    stubWith(createReviewPhoto('side'))

    const card = await renderCard()

    fireEvent.click(card.getByRole('button', { name: PHOTO_NAME }))

    const dialog = screen.getByRole('dialog', { name: 'Review photo' })
    const large = within(dialog).getByRole('img', { name: PHOTO_NAME })

    expect(large.getAttribute('srcset')).toContain('side-1080.webp')
    expect(large.getAttribute('srcset')).toContain('1080w')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('explains why a review with a processed photo can not be published yet', async () => {
    const api = stubWith(createReviewPhoto('side', PhotoState.PENDING))

    const card = await renderCard()
    const publish = card.getByRole<HTMLButtonElement>('button', {
      name: 'Publish',
    })
    const note = card.getByText(PENDING_NOTE)

    expect(card.getByText('Processing')).toBeDefined()
    expect(publish.disabled).toBe(true)
    expect(publish.getAttribute('aria-describedby')).toBe(note.id)
    expect(
      card.getByRole<HTMLButtonElement>('button', { name: 'Reject' }).disabled,
    ).toBe(false)

    api.reviews.mockReturnValue(answerWith(createReviewPhoto('side')))
    fireEvent.click(card.getByRole('button', { name: 'Check again' }))

    expect(await card.findByRole('button', { name: PHOTO_NAME })).toBeDefined()
    expect(publish.disabled).toBe(false)
    expect(card.queryByText(PENDING_NOTE)).toBeNull()
  })

  test('says that a failed photo is not shown and lets publish', async () => {
    stubWith(createReviewPhoto('side', PhotoState.FAILED))

    const card = await renderCard()

    expect(card.getByText('Failed')).toBeDefined()
    expect(
      card.getByText('The shop does not show a photo that failed.'),
    ).toBeDefined()
    expect(
      card.getByRole<HTMLButtonElement>('button', { name: 'Publish' }).disabled,
    ).toBe(false)
  })

  test('reads a fresh link once when a picture does not load', async () => {
    const api = stubWith(createReviewPhoto('side'))

    const card = await renderCard()

    function getPicture() {
      return card.getByRole('img', { name: PHOTO_NAME })
    }

    api.reviews.mockReturnValue(
      answerWith(createReviewPhoto('side', PhotoState.READY, 'second')),
    )
    fireEvent.error(getPicture())

    await waitFor(() =>
      expect(getPicture().getAttribute('src')).toContain('second'),
    )

    fireEvent.error(getPicture())

    expect(card.getByText('Not loaded')).toBeDefined()
    expect(api.reviews).toHaveBeenCalledTimes(2)
  })

  test('tries again for a link that expires after the fresh one loaded', async () => {
    const api = stubWith(createReviewPhoto('side'))

    const card = await renderCard()
    const picture = card.getByRole('img', { name: PHOTO_NAME })

    fireEvent.error(picture)

    await waitFor(() => expect(api.reviews).toHaveBeenCalledTimes(2))

    fireEvent.load(picture)
    fireEvent.error(picture)

    await waitFor(() => expect(api.reviews).toHaveBeenCalledTimes(3))

    expect(card.queryByText('Not loaded')).toBeNull()
  })

  test('forgets the try when the photo is closed before it loads', async () => {
    const api = stubWith(createReviewPhoto('side'))

    const card = await renderCard()

    fireEvent.click(card.getByRole('button', { name: PHOTO_NAME }))

    const dialog = screen.getByRole('dialog', { name: 'Review photo' })

    function getLargePicture() {
      return within(dialog).getByRole('img', { name: PHOTO_NAME })
    }

    fireEvent.error(getLargePicture())

    await waitFor(() => expect(api.reviews).toHaveBeenCalledTimes(2))

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    fireEvent.click(card.getByRole('button', { name: PHOTO_NAME }))
    fireEvent.error(getLargePicture())

    await waitFor(() => expect(api.reviews).toHaveBeenCalledTimes(3))
  })

  test('keeps a photo open while its fresh link is read', async () => {
    const api = stubWith(createReviewPhoto('side'))

    const card = await renderCard()

    fireEvent.click(card.getByRole('button', { name: PHOTO_NAME }))

    const dialog = screen.getByRole('dialog', { name: 'Review photo' })

    api.reviews.mockReturnValue(
      answerWith(createReviewPhoto('side', PhotoState.READY, 'second')),
    )
    fireEvent.error(within(dialog).getByRole('img', { name: PHOTO_NAME }))

    await waitFor(() =>
      expect(
        within(dialog)
          .getByRole('img', { name: PHOTO_NAME })
          .getAttribute('src'),
      ).toContain('second'),
    )

    expect(screen.getByRole('dialog', { name: 'Review photo' })).toBe(dialog)
  })
})
