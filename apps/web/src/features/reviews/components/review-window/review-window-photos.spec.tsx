import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { IMAGE_MAX_BYTES } from '@swoosh/shared'
import type { OwnReviewCardFragment } from '@/shared/graphql/generated'
import { OWN_REVIEW, RUNNER_PHOTO_SIZES } from '@/tests/constants'
import {
  createApiClient,
  createApiWrapper,
  createRefusal,
  installDialogStubs,
  mockNextImage,
} from '@/tests/utils'

const sendFile =
  jest.fn<(url: string, init: RequestInit) => Promise<Pick<Response, 'ok'>>>()

const createObjectURL = jest.fn<(file: File) => string>()
const revokeObjectURL = jest.fn<(url: string) => void>()

await mockNextImage()

const { ReviewWindow } = await import('./review-window')

const REVIEW_WITH_PHOTOS: OwnReviewCardFragment = {
  ...OWN_REVIEW,
  photos: ['first', 'second'].map((fileId) => ({
    __typename: 'OwnReviewPhoto' as const,
    fileId,
    state: 'READY' as const,
    sizes: RUNNER_PHOTO_SIZES.map((size) => ({
      __typename: 'PhotoSize' as const,
      ...size,
    })),
  })),
}

function createPhoto(name: string, type = 'image/png', size = 3) {
  return new File(['a'.repeat(size)], name, { type })
}

function renderWindow(review?: OwnReviewCardFragment) {
  const api = createApiClient()
  let uploadCount = 0

  api.answer.mockImplementation((operation) => {
    if (operation === 'CreateReviewUpload') {
      uploadCount += 1

      const id = `upload-${uploadCount}`
      const url = `http://localhost:8334/${id}`

      return {
        data: { createReviewUpload: { __typename: 'Upload', id, url } },
      }
    }

    if (operation === 'FinishReviewUpload') {
      return { data: { finishReviewUpload: true } }
    }

    if (operation === 'UpdateReview') {
      return { data: { updateReview: OWN_REVIEW } }
    }

    return { data: { createReview: OWN_REVIEW } }
  })

  const view = render(
    <ReviewWindow
      productId="1"
      review={review}
      isOpen
      onClose={jest.fn()}
      onFinish={jest.fn()}
      onTaken={jest.fn<() => Promise<void>>()}
    />,
    { wrapper: createApiWrapper(api.client) },
  )

  return { api, ...view }
}

function getPicker() {
  return screen.getByLabelText<HTMLInputElement>(/^Click to upload/)
}

function choose(...files: File[]) {
  fireEvent.change(getPicker(), { target: { files } })
}

function fill() {
  fireEvent.click(screen.getByRole('radio', { name: '4 stars' }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Review' }), {
    target: { value: 'Light and soft.' },
  })
}

async function send(label = 'Leave a review') {
  await act(
    async () =>
      void fireEvent.click(screen.getByRole('button', { name: label })),
  )
  await act(() => jest.advanceTimersByTimeAsync(100))
}

function getOperations(api: ReturnType<typeof createApiClient>) {
  return api.answer.mock.calls.map(([operation]) => operation)
}

beforeAll(() => {
  installDialogStubs()
  Object.assign(globalThis, { fetch: sendFile })
  Object.assign(URL, { createObjectURL, revokeObjectURL })
})

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
  createObjectURL.mockImplementation((file) => `blob:${file.name}`)
  sendFile.mockResolvedValue({ ok: true })
})

describe('ReviewWindow with photos', () => {
  test('names what it takes on a picker of several files', () => {
    renderWindow()

    const picker = getPicker()

    expect(picker.type).toBe('file')
    expect(picker.multiple).toBe(true)
    expect(picker.accept).toBe('image/jpeg,image/png,image/webp')
    expect(
      screen.getByText('JPEG, PNG or WebP up to 5 MB, at most 5'),
    ).toBeTruthy()
  })

  test('shows the chosen photos and frees each one that is removed', () => {
    renderWindow()

    choose(createPhoto('side.png'), createPhoto('sole.png'))

    expect(screen.getByRole('img', { name: 'side.png' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Remove sole.png' }))

    expect(screen.queryByRole('img', { name: 'sole.png' })).toBeNull()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:sole.png')
  })

  test('frees the photos when the window is gone', () => {
    const { unmount } = renderWindow()

    choose(createPhoto('side.png'))

    unmount()

    expect(revokeObjectURL.mock.calls).toHaveLength(
      createObjectURL.mock.calls.length,
    )
    expect(revokeObjectURL).toHaveBeenLastCalledWith('blob:side.png')
  })

  test.each([
    [
      'notes.pdf',
      createPhoto('notes.pdf', 'application/pdf'),
      'notes.pdf: only JPEG, PNG and WebP are taken.',
    ],
    [
      'huge.png',
      createPhoto('huge.png', 'image/png', IMAGE_MAX_BYTES + 1),
      'huge.png: the file is larger than 5 MB.',
    ],
    [
      'empty.png',
      createPhoto('empty.png', 'image/png', 0),
      'empty.png: the file is empty.',
    ],
  ])('refuses %s and keeps the others', (name, file, refusal) => {
    const { api } = renderWindow()

    choose(createPhoto('side.png'), file)

    expect(screen.getByRole('alert').textContent).toBe(refusal)
    expect(screen.getByRole('img', { name: 'side.png' })).toBeTruthy()
    expect(screen.queryByRole('img', { name })).toBeNull()
    expect(api.request).not.toHaveBeenCalled()
  })

  test('refuses a sixth photo', () => {
    renderWindow()
    const names = ['1', '2', '3', '4', '5', '6'].map((name) => `${name}.png`)

    choose(...names.map((name) => createPhoto(name)))

    expect(screen.getAllByRole('img')).toHaveLength(5)
    expect(screen.getByRole('alert').textContent).toBe(
      '6.png: a review has at most 5 photos.',
    )
  })

  test('takes photos that are dropped on the area', () => {
    renderWindow()

    fireEvent.drop(getPicker(), {
      dataTransfer: { files: [createPhoto('side.png')] },
    })

    expect(screen.getByRole('img', { name: 'side.png' })).toBeTruthy()
  })

  test('asks before it drops a chosen photo', () => {
    renderWindow()

    choose(createPhoto('side.png'))

    const [cross] = screen.getAllByRole('button', { name: 'Close' })

    if (cross) fireEvent.click(cross)

    expect(screen.getByRole('dialog', { name: /Discard/ })).toBeTruthy()
  })

  test('sends each photo in three steps and then the review', async () => {
    const { api } = renderWindow()
    const file = createPhoto('side.png')

    fill()
    choose(file)

    await send()

    expect(getOperations(api)).toEqual([
      'CreateReviewUpload',
      'FinishReviewUpload',
      'CreateReview',
    ])
    expect(api.request.mock.calls.map(([variables]) => variables)).toEqual([
      { input: { productId: '1', contentType: 'image/png', size: 3 } },
      { id: 'upload-1' },
      {
        input: {
          productId: '1',
          rating: 4,
          text: 'Light and soft.',
          photoIds: ['upload-1'],
        },
      },
    ])
    expect(sendFile).toHaveBeenCalledWith('http://localhost:8334/upload-1', {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: file,
    })
  })

  test('counts the photos under a cover while it sends them', async () => {
    renderWindow()
    sendFile.mockReturnValue(new Promise(() => {}))

    fill()
    choose(createPhoto('side.png'), createPhoto('sole.png'))

    await send()

    expect(screen.getByText('Uploading photos: 1 of 2')).toBeTruthy()
  })

  test('marks a photo that failed and sends only that one again', async () => {
    const { api } = renderWindow()

    sendFile
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false })

    fill()
    choose(createPhoto('side.png'), createPhoto('sole.png'))

    await send()

    expect(
      screen.getAllByRole('alert').map((alert) => alert.textContent),
    ).toEqual([
      'The file did not reach the storage. Try again.',
      'Some photos were not sent. Try again or remove them.',
    ])
    expect(getOperations(api)).not.toContain('CreateReview')
    expect(screen.getByDisplayValue('Light and soft.')).toBeTruthy()

    api.answer.mockClear()

    await send()

    expect(getOperations(api)).toEqual([
      'CreateReviewUpload',
      'FinishReviewUpload',
      'CreateReview',
    ])
    expect(api.request).toHaveBeenLastCalledWith(
      {
        input: expect.objectContaining({
          photoIds: ['upload-1', 'upload-3'],
        }),
      },
      undefined,
    )
  })

  test('says why the API refused a photo', async () => {
    const { api } = renderWindow()
    api.answer.mockReturnValue(createRefusal('CONFLICT'))

    fill()
    choose(createPhoto('side.png'))

    await send()

    expect(
      screen.getByText(
        'Too many photos wait unused. Try again in a day or two.',
      ),
    ).toBeTruthy()
  })

  test('keeps, removes and adds photos of a review that is edited', async () => {
    const { api } = renderWindow(REVIEW_WITH_PHOTOS)

    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }))
    choose(createPhoto('new.png'))

    await send('Save changes')

    expect(api.request).toHaveBeenLastCalledWith(
      {
        id: 'own',
        input: {
          rating: 5,
          text: 'Fits well.',
          photoIds: ['second', 'upload-1'],
        },
      },
      undefined,
    )
    expect(sendFile).toHaveBeenCalledTimes(1)
  })
})
