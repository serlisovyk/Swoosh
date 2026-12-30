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
import { PhotoState, UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  chooseFiles,
  createImageFile,
  createProductAnswer,
  createRefusal,
  createSavedPhoto,
  dropFiles,
  findInput,
  forgetGuestView,
  getPhotoLines,
  getPicture,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubPreviews,
  stubProductPageApi,
  stubStorage,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const TOO_LARGE = 5 * 1024 * 1024 + 1

async function openProduct(
  photos = [createSavedPhoto('side')],
  role: UserRole | null = UserRole.ADMIN,
) {
  const previews = stubPreviews()
  const api = stubProductPageApi(role)
  const put = stubStorage()

  api.product.mockReturnValue(createProductAnswer('adminProduct', { photos }))

  const panel = renderPanel(`/products/${PRODUCT_ID}`)

  await findInput('Name')

  return { api, put, ...previews, ...panel }
}

function getBlock() {
  return screen.getByRole('region', { name: 'Photos' })
}

function getEditor() {
  const editor = getBlock().lastElementChild

  if (!editor) throw new Error('The block of photos is empty')

  return editor
}

function getAddButton() {
  return screen.getByRole<HTMLButtonElement>('button', { name: 'Add photos' })
}

function createSavedPhotos(count: number) {
  return Array.from({ length: count }, (_value, index) =>
    createSavedPhoto(`photo-${index + 1}`),
  )
}

describe('Photos of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows the saved photos in order, the first one as main', async () => {
    await openProduct(createSavedPhotos(2))

    const [first, second] = getPhotoLines()

    expect(getBlock().textContent).toContain(
      '2 of 10. JPEG, PNG or WebP up to 5 MB.',
    )
    expect(getPicture(1)).toBe('http://storage.test/photo-1.webp')
    expect(first?.textContent).toContain('Main')
    expect(second?.textContent).not.toContain('Main')
  })

  test('sends the good files at once and names the refused ones', async () => {
    const { api, put } = await openProduct()

    await chooseFiles(
      createImageFile('boots.gif', 'image/gif'),
      createImageFile('top.png'),
      createImageFile('huge.jpg', 'image/jpeg', TOO_LARGE),
    )

    expect(
      screen.getByText('boots.gif: only JPEG, PNG and WebP are taken.'),
    ).toBeDefined()
    expect(
      screen.getByText('huge.jpg: the file is larger than 5 MB.'),
    ).toBeDefined()
    expect(
      await screen.findByText('Save to add it to the product'),
    ).toBeDefined()
    expect(api.createUpload).toHaveBeenCalledTimes(1)
    expect(api.createUpload).toHaveBeenCalledWith({
      input: { contentType: 'image/png', size: 1 },
    })
    expect(put).toHaveBeenCalledWith('http://storage.test/file-1')
    expect(api.finishUpload).toHaveBeenCalledWith({ id: 'file-1' })
    expect(getPicture(2)).toBe('blob:preview-1')
  })

  test('says that a file is being sent', async () => {
    const { put } = await openProduct()
    put.mockReturnValue(new Promise(() => {}))

    await chooseFiles(createImageFile('top.png'))

    expect(screen.getByText('Sending')).toBeDefined()
  })

  test('sends a failed file once more', async () => {
    const { put } = await openProduct()
    put.mockReturnValueOnce(new Response(null, { status: 500 }))

    await chooseFiles(createImageFile('top.png'))

    expect(
      await screen.findByText('The file did not reach the storage. Try again.'),
    ).toBeDefined()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByText('Save to add it to the product'),
    ).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  test('keeps the focus on the photo that is sent again', async () => {
    const { put } = await openProduct([])
    put.mockReturnValueOnce(new Response(null, { status: 500 }))
    await chooseFiles(createImageFile('top.png'))
    const retry = await screen.findByRole('button', { name: 'Try again' })

    retry.focus()
    await act(async () => void fireEvent.click(retry))

    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Remove photo 1',
    )
  })

  test('says one refusal once for two files of one name', async () => {
    await openProduct()
    const file = createImageFile('boots.gif', 'image/gif')

    await chooseFiles(file, file)

    expect(
      screen.getAllByText('boots.gif: only JPEG, PNG and WebP are taken.'),
    ).toHaveLength(1)
  })

  test('lets text be dropped into a description', async () => {
    await openProduct()
    const field = screen.getByRole('textbox', {
      name: 'Description of photo 1',
    })
    const dataTransfer = { files: [], types: ['text/plain'] }

    expect(fireEvent.drop(field, { dataTransfer })).toBe(true)
  })

  test('says that the API refused the file as a picture', async () => {
    const { api } = await openProduct()
    api.finishUpload.mockReturnValue(createRefusal('VALIDATION_FAILED'))

    await chooseFiles(createImageFile('text.png'))

    expect(
      await screen.findByText('This file is not a JPEG, PNG or WebP picture.'),
    ).toBeDefined()
  })

  test('takes the same file again', async () => {
    await openProduct([])
    const file = createImageFile('top.png')

    await chooseFiles(file)

    expect(screen.getByLabelText<HTMLInputElement>('Photo files').value).toBe(
      '',
    )

    await chooseFiles(file)

    expect(getPhotoLines()).toHaveLength(2)
  })

  test('takes one of two dropped files into the last place', async () => {
    await openProduct(createSavedPhotos(9))

    await dropFiles(
      getEditor(),
      createImageFile('one.png'),
      createImageFile('two.png'),
    )

    expect(getPhotoLines()).toHaveLength(10)
    expect(
      screen.getByText('two.png: a product has at most 10 photos.'),
    ).toBeDefined()
    expect(getAddButton().disabled).toBe(true)
    expect(screen.getByText('A product has at most 10 photos.')).toBeDefined()
  })

  test('keeps a file dropped past the block away from the browser', async () => {
    const { router } = await openProduct()
    const dataTransfer = { files: [], types: ['Files'] }

    expect(fireEvent.dragOver(document.body, { dataTransfer })).toBe(false)
    expect(fireEvent.drop(document.body, { dataTransfer })).toBe(false)
    expect(getPhotoLines()).toHaveLength(1)

    await act(() => router.navigate('/products'))

    expect(fireEvent.drop(document.body, { dataTransfer })).toBe(true)
  })

  test('forgets a photo removed while it was sent', async () => {
    const { put, revokeUrl } = await openProduct([])
    const answer = Promise.withResolvers<Response>()
    put.mockReturnValue(answer.promise)

    await chooseFiles(createImageFile('top.png'))
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }))
    await act(async () => answer.resolve(new Response()))

    expect(getPhotoLines()).toHaveLength(0)
    expect(revokeUrl).toHaveBeenCalledWith('blob:preview-1')
  })

  test('releases the previews when the page is left', async () => {
    const { revokeUrl } = await openProduct([])
    await chooseFiles(createImageFile('top.png'))

    cleanup()

    expect(revokeUrl).toHaveBeenCalledWith('blob:preview-1')
  })

  test('asks for the product until nothing is processed', async () => {
    const processing = createSavedPhoto('side', {
      state: PhotoState.PENDING,
      sizes: [],
    })
    jest.useFakeTimers()
    const { api } = await openProduct([processing])
    fireEvent.change(await findInput('Name'), { target: { value: 'Typed' } })

    expect(screen.getByText('Processing')).toBeDefined()
    expect(getPicture(1)).toBeUndefined()

    api.product.mockReturnValue(
      createProductAnswer('adminProduct', {
        photos: [createSavedPhoto('side')],
      }),
    )
    await act(() => jest.advanceTimersByTimeAsync(5000))

    await waitFor(() =>
      expect(getPicture(1)).toBe('http://storage.test/side.webp'),
    )

    expect(screen.queryByText('Processing')).toBeNull()
    expect((await findInput('Name')).value).toBe('Typed')

    await act(() => jest.advanceTimersByTimeAsync(30_000))

    expect(api.product).toHaveBeenCalledTimes(2)
  })

  test('stops asking after two minutes', async () => {
    const processing = createSavedPhoto('side', {
      state: PhotoState.PENDING,
      sizes: [],
    })
    jest.useFakeTimers()
    const { api } = await openProduct([processing])

    await act(() => jest.advanceTimersByTimeAsync(180_000))

    expect(api.product).toHaveBeenCalledTimes(25)
  })

  test('stops asking when the page is left', async () => {
    const processing = createSavedPhoto('side', {
      state: PhotoState.PENDING,
      sizes: [],
    })
    jest.useFakeTimers()
    const { api } = await openProduct([processing])

    cleanup()
    await act(() => jest.advanceTimersByTimeAsync(30_000))

    expect(api.product).toHaveBeenCalledTimes(1)
  })

  test('says that a picture can not be processed', async () => {
    await openProduct([
      createSavedPhoto('side', { state: PhotoState.FAILED, sizes: [] }),
    ])

    expect(
      screen.getByText(
        'This picture can not be processed. Remove it and add another file.',
      ),
    ).toBeDefined()
  })

  test('shows a guest the photos with every button off', async () => {
    enterGuestView()
    await openProduct(createSavedPhotos(2), null)

    const buttons = within(getBlock()).getAllByRole<HTMLButtonElement>('button')

    expect(buttons.every(({ disabled }) => disabled)).toBe(true)
    expect(getPicture(1)).toBe('http://storage.test/photo-1.webp')
    expect(
      screen.getByRole<HTMLInputElement>('textbox', {
        name: 'Description of photo 1',
      }).disabled,
    ).toBe(true)

    await dropFiles(getEditor(), createImageFile('top.png'))

    expect(getPhotoLines()).toHaveLength(2)
  })

  test('takes photos only once the draft exists', async () => {
    stubProductPageApi()

    renderPanel('/products/new')

    expect(
      await screen.findByText('Create the draft first, then add photos here.'),
    ).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Add photos' })).toBeNull()
  })
})
